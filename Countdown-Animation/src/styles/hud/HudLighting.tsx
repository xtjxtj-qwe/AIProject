import {CROWD, PROTAGONIST} from '../../data/crowd';
import {HUD} from './theme';

/** 冷色主光 + 背后轮廓光；目标与主角各有一盏局部补光，保证人物可辨认。 */
export const HudLighting = () => {
  const target = CROWD.find((person) => person.isTarget);
  return (
    <>
      <ambientLight color="#2b5268" intensity={1.45} />
      <hemisphereLight color="#8be8ff" groundColor="#031019" intensity={0.85} />
      <directionalLight color="#c6f8ff" intensity={2.1} position={[-8, 12, 10]} />
      <directionalLight color="#7ee9ff" intensity={1.35} position={[8, 20, 9]} />
      <directionalLight color="#1d74c9" intensity={0.95} position={[-14, 8, -12]} />
      <pointLight color={HUD.cyan} intensity={3.4} distance={7} decay={2} position={[PROTAGONIST.x - 1.8, 2.3, PROTAGONIST.z - 1.5]} />
      <pointLight color={HUD.white} intensity={2.1} distance={5.5} decay={2} position={[PROTAGONIST.x - 0.7, 2.0, PROTAGONIST.z - 1.2]} />
      {/* 极轻的暖色面部补光：只把皮肤从冷灰里拉回来，不改变 HUD 的冷调主色。 */}
      <pointLight color="#ffb27a" intensity={1.15} distance={3.2} decay={2} position={[PROTAGONIST.x - 0.5, 1.78, PROTAGONIST.z - 0.9]} />
      {target ? (
        <>
          <pointLight color={HUD.amber} intensity={2.8} distance={6.5} decay={2} position={[target.x - 1.1, 2.1, target.z + 1.4]} />
          <pointLight color={HUD.white} intensity={1.7} distance={5} decay={2} position={[target.x - 0.5, 1.9, target.z + 1.0]} />
        </>
      ) : null}
    </>
  );
};
