import {useMemo} from 'react';
import {useThree} from '@react-three/fiber';
import {ACESFilmicToneMapping, BackSide, Color, SRGBColorSpace} from 'three';
import {CINEMA} from './theme';

const SKY_VERTEX = `
  varying vec3 vWorldPosition;
  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SKY_FRAGMENT = `
  uniform vec3 topColor;
  uniform vec3 bottomColor;
  uniform float offset;
  uniform float exponent;
  varying vec3 vWorldPosition;
  void main() {
    float h = normalize(vWorldPosition + vec3(0.0, offset, 0.0)).y;
    float blend = pow(max(h, 0.0), exponent);
    gl_FragColor = vec4(mix(bottomColor, topColor, blend), 1.0);
  }
`;

/** 天空穹顶：给街道尽头一个暖灰蓝的层次，而不是用纯色背景。 */
const SkyDome = () => {
  const uniforms = useMemo(
    () => ({
      topColor: {value: new Color(CINEMA.skyTop)},
      bottomColor: {value: new Color(CINEMA.skyHorizon)},
      offset: {value: 18},
      exponent: {value: 0.46},
    }),
    [],
  );

  return (
    <mesh scale={[1, 1, 1]} renderOrder={-10}>
      <sphereGeometry args={[180, 32, 18]} />
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={SKY_VERTEX}
        fragmentShader={SKY_FRAGMENT}
        side={BackSide}
        depthWrite={false}
        fog={false}
      />
    </mesh>
  );
};

/**
 * 电影感灯光：低角度暖色主光穿过街道，冷色天空补光，目标人物附近有一盏
 * 街灯/店铺暖光。330 前后灯光参数完全不变，冻结只由 worldFrame 决定。
 */
export const CinematicLighting = () => {
  const gl = useThree((state) => state.gl);
  gl.toneMapping = ACESFilmicToneMapping;
  gl.toneMappingExposure = 1.02;
  gl.outputColorSpace = SRGBColorSpace;

  return (
    <>
      <SkyDome />
      <hemisphereLight args={[CINEMA.fillLight, '#3b332c', 0.95]} />
      <ambientLight intensity={0.28} />
      <directionalLight
        castShadow
        color={CINEMA.keyLight}
        intensity={2.7}
        position={[-15, 22, 13]}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={0.5}
        shadow-camera-far={85}
        shadow-camera-left={-32}
        shadow-camera-right={32}
        shadow-camera-top={32}
        shadow-camera-bottom={-32}
        shadow-bias={-0.00035}
        shadow-normalBias={0.018}
      />
      <directionalLight color={CINEMA.rimLight} intensity={1.05} position={[16, 11, -14]} />
      <pointLight color="#ffbd7a" intensity={16} distance={10} decay={2} position={[-1.4, 4.3, 2.8]} />
      <pointLight color="#8eb9d5" intensity={10} distance={12} decay={2} position={[7.5, 4.4, 10]} />
      <pointLight color="#ffc783" intensity={9} distance={8} decay={2} position={[-7.2, 3.8, -5]} />
    </>
  );
};
