/**
 * 自建后期管线（不使用任何第三方 postprocessing 库）。
 *
 *  场景(HDR, MSAA) → 运动模糊 → 景深 → 泛光(3 级) → ACES → 分离调色
 *  → 色散 → 冲击波 → 闪白 → 暗角 → 胶片颗粒 → sRGB
 *
 * 全部是手写 GLSL，参数逐帧由摄影机与事件驱动。
 */

import {
  Camera,
  DepthTexture,
  HalfFloatType,
  LinearFilter,
  Mesh,
  NoColorSpace,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  UnsignedIntType,
  Vector2,
  WebGLRenderer,
  WebGLRenderTarget,
  DepthFormat,
} from 'three';

export type PostParams = {
  readonly focus: number;
  readonly aperture: number;
  readonly blur: readonly [number, number];
  readonly exposure: number;
  readonly energy: number;
  readonly shockPos: readonly [number, number];
  readonly shockRadius: number;
  readonly shockAmp: number;
  readonly time: number;
  readonly flash: number;
  readonly saturation: number;
  readonly grain: number;
  readonly aberration: number;
  readonly vignette: number;
};

const fullscreenVertex = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const brightFragment = `
  uniform sampler2D tScene;
  uniform float uThreshold;
  uniform float uExposure;
  varying vec2 vUv;
  void main() {
    vec3 c = texture2D(tScene, vUv).rgb * uExposure;
    float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
    float k = smoothstep(uThreshold, uThreshold + 0.85, l);
    gl_FragColor = vec4(c * k, 1.0);
  }
`;

const blurFragment = `
  uniform sampler2D tInput;
  uniform vec2 uDir;
  varying vec2 vUv;
  void main() {
    vec3 sum = texture2D(tInput, vUv).rgb * 0.2270270270;
    sum += texture2D(tInput, vUv + uDir * 1.3846153846).rgb * 0.3162162162;
    sum += texture2D(tInput, vUv - uDir * 1.3846153846).rgb * 0.3162162162;
    sum += texture2D(tInput, vUv + uDir * 3.2307692308).rgb * 0.0702702703;
    sum += texture2D(tInput, vUv - uDir * 3.2307692308).rgb * 0.0702702703;
    gl_FragColor = vec4(sum, 1.0);
  }
`;

const compositeFragment = `
  uniform sampler2D tScene;
  uniform sampler2D tDepth;
  uniform sampler2D tBloom0;
  uniform sampler2D tBloom1;
  uniform sampler2D tBloom2;
  uniform vec2 uRes;
  uniform float uNear;
  uniform float uFar;
  uniform float uFocus;
  uniform float uAperture;
  uniform float uExposure;
  uniform float uTime;
  uniform vec2 uBlur;
  uniform float uEnergy;
  uniform float uFlash;
  uniform vec2 uShockPos;
  uniform float uShockRadius;
  uniform float uShockAmp;
  uniform float uSaturation;
  uniform float uGrain;
  uniform float uAberration;
  uniform float uVignette;
  varying vec2 vUv;

  float linearDepth(float d) {
    float z = d * 2.0 - 1.0;
    return (2.0 * uNear * uFar) / (uFar + uNear - z * (uFar - uNear));
  }

  vec3 aces(vec3 x) {
    const float a = 2.51;
    const float b = 0.03;
    const float c = 2.43;
    const float d = 0.59;
    const float e = 0.14;
    return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
  }

  float hash(vec2 p) {
    p = fract(p * vec2(443.897, 441.423));
    p += dot(p, p + 19.19);
    return fract(p.x * p.y);
  }

  vec3 toSRGB(vec3 c) {
    return mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
  }

  void main() {
    vec2 uv = vUv;
    vec2 toCenter = uv - 0.5;
    float r2 = dot(toCenter, toCenter);

    // 冲击波：数字位置为中心的一圈空间扭曲
    vec2 shockDir = uv - uShockPos;
    float shockDist = length(shockDir);
    float ring = exp(-pow((shockDist - uShockRadius) * 22.0, 2.0));
    uv += normalize(shockDir + 1e-5) * ring * 0.035 * uShockAmp;

    // 色散（径向）
    float ca = uAberration * (0.4 + r2 * 2.2);
    vec3 base;
    float depth;

    // 运动模糊：沿屏幕速度方向 7 抽样
    float blurLen = length(uBlur);
    vec3 accum = vec3(0.0);
    if (blurLen > 0.00035) {
      for (int i = 0; i < 7; i++) {
        float t = (float(i) / 6.0 - 0.5);
        vec2 o = uBlur * t;
        accum.r += texture2D(tScene, uv + o + vec2(ca, 0.0)).r;
        accum.g += texture2D(tScene, uv + o).g;
        accum.b += texture2D(tScene, uv + o - vec2(ca, 0.0)).b;
      }
      base = accum / 7.0;
      depth = linearDepth(texture2D(tDepth, uv).x);
    } else {
      base.r = texture2D(tScene, uv + vec2(ca, 0.0)).r;
      base.g = texture2D(tScene, uv).g;
      base.b = texture2D(tScene, uv - vec2(ca, 0.0)).b;
      depth = linearDepth(texture2D(tDepth, uv).x);
    }

    // 景深：按 CoC 做黄金角螺旋采样
    float coc = clamp(abs(depth - uFocus) / max(uFocus, 0.35) * uAperture * 1.15, 0.0, 1.0);
    coc = pow(coc, 0.9);
    float radius = coc * 15.0 / uRes.y;
    vec3 dof = base;
    if (radius > 0.0006) {
      vec3 sum = base;
      float weight = 1.0;
      for (int i = 0; i < 20; i++) {
        float fi = float(i);
        float a = fi * 2.39996323;
        float r = sqrt((fi + 0.5) / 20.0) * radius;
        vec2 o = vec2(cos(a), sin(a)) * r;
        vec3 s = texture2D(tScene, uv + o).rgb;
        float sd = linearDepth(texture2D(tDepth, uv + o).x);
        float behind = step(sd, depth);
        float w = mix(1.35, 0.55, behind);
        sum += s * w;
        weight += w;
      }
      dof = sum / weight;
    }

    // 泛光
    vec3 bloom = texture2D(tBloom0, uv).rgb * 0.52
               + texture2D(tBloom1, uv).rgb * 0.32
               + texture2D(tBloom2, uv).rgb * 0.16;
    // 轻微 halation：高光偏红
    vec3 halation = bloom * vec3(1.08, 0.62, 0.55) * 0.18;

    vec3 color = dof * uExposure + (bloom + halation) * 0.62;

    // 冲击波白光边缘
    color += vec3(0.85, 0.92, 1.0) * ring * uShockAmp * 0.55;

    // ACES
    color = aces(color);

    // 分离调色：暗部偏青蓝，高光偏暖
    float luma = dot(color, vec3(0.2126, 0.7152, 0.0722));
    vec3 shadowTint = vec3(0.86, 0.98, 1.08);
    vec3 highTint = vec3(1.07, 1.0, 0.92);
    color *= mix(shadowTint, highTint, smoothstep(0.05, 0.75, luma));
    color = mix(vec3(luma), color, uSaturation);

    // 对比与肩部滚降
    color = clamp(color, 0.0, 1.0);
    color = pow(color, vec3(0.98));

    // 闪白
    color += uFlash * vec3(1.0, 0.99, 0.96);

    // 暗角
    float vig = 1.0 - uVignette * pow(r2 * 2.0, 1.35);
    color *= clamp(vig, 0.0, 1.0);

    // 胶片颗粒（逐帧变化，避免静态噪点）
    float g = hash(uv * uRes + vec2(uTime * 931.7, uTime * 457.3));
    float g2 = hash(uv * uRes * 0.5 + vec2(uTime * 233.1, 91.7));
    color += (g - 0.5) * uGrain + (g2 - 0.5) * uGrain * 0.6;

    gl_FragColor = vec4(toSRGB(max(color, vec3(0.0))), 1.0);
  }
`;

const makeTarget = (w: number, h: number): WebGLRenderTarget => {
  const target = new WebGLRenderTarget(w, h, {
    type: HalfFloatType,
    minFilter: LinearFilter,
    magFilter: LinearFilter,
    depthBuffer: false,
    stencilBuffer: false,
  });
  target.texture.colorSpace = NoColorSpace;
  return target;
};

export class PostPipeline {
  private readonly renderer: WebGLRenderer;
  private readonly sceneRT: WebGLRenderTarget;
  private readonly depthTexture: DepthTexture;
  private readonly half: WebGLRenderTarget;
  private readonly halfTmp: WebGLRenderTarget;
  private readonly quarter: WebGLRenderTarget;
  private readonly quarterTmp: WebGLRenderTarget;
  private readonly eighth: WebGLRenderTarget;
  private readonly eighthTmp: WebGLRenderTarget;

  private readonly quadScene: Scene;
  private readonly quadCamera: OrthographicCamera;
  private readonly quad: Mesh;

  private readonly brightMat: ShaderMaterial;
  private readonly blurMat: ShaderMaterial;
  private readonly compositeMat: ShaderMaterial;

  constructor(renderer: WebGLRenderer, width: number, height: number) {
    this.renderer = renderer;
    this.sceneRT = new WebGLRenderTarget(width, height, {
      type: HalfFloatType,
      minFilter: LinearFilter,
      magFilter: LinearFilter,
      samples: 4,
    });
    this.sceneRT.texture.colorSpace = NoColorSpace;
    this.depthTexture = new DepthTexture(width, height, UnsignedIntType);
    this.depthTexture.format = DepthFormat;
    this.sceneRT.depthTexture = this.depthTexture;

    const halfW = Math.max(1, Math.floor(width / 2));
    const halfH = Math.max(1, Math.floor(height / 2));
    const quarterW = Math.max(1, Math.floor(width / 4));
    const quarterH = Math.max(1, Math.floor(height / 4));
    const eighthW = Math.max(1, Math.floor(width / 8));
    const eighthH = Math.max(1, Math.floor(height / 8));

    this.half = makeTarget(halfW, halfH);
    this.halfTmp = makeTarget(halfW, halfH);
    this.quarter = makeTarget(quarterW, quarterH);
    this.quarterTmp = makeTarget(quarterW, quarterH);
    this.eighth = makeTarget(eighthW, eighthH);
    this.eighthTmp = makeTarget(eighthW, eighthH);

    this.quadScene = new Scene();
    this.quadCamera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.quad = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial());
    this.quad.frustumCulled = false;
    this.quadScene.add(this.quad);

    this.brightMat = new ShaderMaterial({
      uniforms: {
        tScene: {value: this.sceneRT.texture},
        uThreshold: {value: 0.78},
        uExposure: {value: 1.0},
      },
      vertexShader: fullscreenVertex,
      fragmentShader: brightFragment,
      depthTest: false,
      depthWrite: false,
    });

    this.blurMat = new ShaderMaterial({
      uniforms: {
        tInput: {value: null},
        uDir: {value: new Vector2(1 / halfW, 0)},
      },
      vertexShader: fullscreenVertex,
      fragmentShader: blurFragment,
      depthTest: false,
      depthWrite: false,
    });

    this.compositeMat = new ShaderMaterial({
      uniforms: {
        tScene: {value: this.sceneRT.texture},
        tDepth: {value: this.depthTexture},
        tBloom0: {value: this.half.texture},
        tBloom1: {value: this.quarter.texture},
        tBloom2: {value: this.eighth.texture},
        uRes: {value: new Vector2(width, height)},
        uNear: {value: 0.08},
        uFar: {value: 220},
        uFocus: {value: 4},
        uAperture: {value: 0.6},
        uExposure: {value: 1.05},
        uTime: {value: 0},
        uBlur: {value: new Vector2()},
        uEnergy: {value: 0},
        uFlash: {value: 0},
        uShockPos: {value: new Vector2(0.5, 0.5)},
        uShockRadius: {value: 0},
        uShockAmp: {value: 0},
        uSaturation: {value: 1.05},
        uGrain: {value: 0.035},
        uAberration: {value: 0.0},
        uVignette: {value: 0.42},
      },
      vertexShader: fullscreenVertex,
      fragmentShader: compositeFragment,
      depthTest: false,
      depthWrite: false,
    });
  }

  private renderPass(material: ShaderMaterial, target: WebGLRenderTarget | null): void {
    this.quad.material = material;
    this.renderer.setRenderTarget(target);
    this.renderer.clear();
    this.renderer.render(this.quadScene, this.quadCamera);
  }

  private blur(
    input: WebGLRenderTarget,
    temp: WebGLRenderTarget,
    output: WebGLRenderTarget,
    width: number,
    height: number,
  ): void {
    this.blurMat.uniforms.tInput!.value = input.texture;
    this.blurMat.uniforms.uDir!.value.set(1 / width, 0);
    this.renderPass(this.blurMat, temp);

    this.blurMat.uniforms.tInput!.value = temp.texture;
    this.blurMat.uniforms.uDir!.value.set(0, 1 / height);
    this.renderPass(this.blurMat, output);
  }

  render(scene: Scene, camera: Camera, params: PostParams, width: number, height: number): void {
    this.renderer.setRenderTarget(this.sceneRT);
    this.renderer.clear();
    this.renderer.render(scene, camera);

    // 泛光链
    this.brightMat.uniforms.uExposure!.value = params.exposure;
    this.renderPass(this.brightMat, this.half);
    this.blur(this.half, this.halfTmp, this.half, width / 2, height / 2);

    // 半分辨率 → 四分之一
    this.blurMat.uniforms.tInput!.value = this.half.texture;
    this.blurMat.uniforms.uDir!.value.set(1 / (width / 4), 0);
    this.renderPass(this.blurMat, this.quarter);
    this.blur(this.quarter, this.quarterTmp, this.quarter, width / 4, height / 4);

    this.blurMat.uniforms.tInput!.value = this.quarter.texture;
    this.blurMat.uniforms.uDir!.value.set(1 / (width / 8), 0);
    this.renderPass(this.blurMat, this.eighth);
    this.blur(this.eighth, this.eighthTmp, this.eighth, width / 8, height / 8);

    const u = this.compositeMat.uniforms;
    u.uFocus!.value = params.focus;
    u.uAperture!.value = params.aperture;
    u.uExposure!.value = params.exposure;
    u.uTime!.value = params.time;
    (u.uBlur!.value as Vector2).set(params.blur[0], params.blur[1]);
    u.uEnergy!.value = params.energy;
    u.uFlash!.value = params.flash;
    (u.uShockPos!.value as Vector2).set(params.shockPos[0], params.shockPos[1]);
    u.uShockRadius!.value = params.shockRadius;
    u.uShockAmp!.value = params.shockAmp;
    u.uSaturation!.value = params.saturation;
    u.uGrain!.value = params.grain;
    u.uAberration!.value = params.aberration;
    u.uVignette!.value = params.vignette;

    this.renderPass(this.compositeMat, null);
  }

  dispose(): void {
    this.sceneRT.dispose();
    this.depthTexture.dispose();
    this.half.dispose();
    this.halfTmp.dispose();
    this.quarter.dispose();
    this.quarterTmp.dispose();
    this.eighth.dispose();
    this.eighthTmp.dispose();
    (this.quad.material as ShaderMaterial).dispose();
    this.brightMat.dispose();
    this.blurMat.dispose();
    this.compositeMat.dispose();
  }
}
