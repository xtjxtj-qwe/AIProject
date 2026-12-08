import {useThree} from '@react-three/fiber';
import {ACESFilmicToneMapping, SRGBColorSpace} from 'three';
import {ISO} from './theme';

/**
 * 等距版灯光：一盏偏右上（即相机一侧）的暖色主光 + 冷色天空补光，
 * 参数在 330 前后完全不变。冻结只由 worldFrame 决定，不靠“打光变化”假装时间停了。
 *
 * 主光必须放在 +X/+Z 一侧：等距相机看到的就是这两个朝向的面，
 * 光放在 -X 会让所有可见立面落进阴影，整幅画面发黑。
 */
export const IsoLighting = () => {
  const gl = useThree((state) => state.gl);
  gl.toneMapping = ACESFilmicToneMapping;
  gl.toneMappingExposure = 1.16;
  gl.outputColorSpace = SRGBColorSpace;

  return (
    <>
      <hemisphereLight args={[ISO.skyFill, ISO.groundBounce, 1.55]} />
      <ambientLight intensity={0.4} />
      <directionalLight
        castShadow
        color={ISO.keyLight}
        intensity={3.1}
        position={[26, 34, 22]}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={1}
        shadow-camera-far={130}
        shadow-camera-left={-34}
        shadow-camera-right={34}
        shadow-camera-top={34}
        shadow-camera-bottom={-34}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />
      <directionalLight color={ISO.rimLight} intensity={0.7} position={[-26, 18, -24]} />
    </>
  );
};
