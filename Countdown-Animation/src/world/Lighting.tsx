import {PLACEHOLDER} from '../theme/tokens';

/**
 * 灯光：刻意保持“中性棚拍”而非某种风格。
 * 风格测试阶段允许整体替换（这是可变项），但冻结前后不得改变打光逻辑。
 */
export const Lighting = () => (
  <>
    <hemisphereLight args={[PLACEHOLDER.fillLight, PLACEHOLDER.ground, 0.95]} />
    <directionalLight
      castShadow
      color={PLACEHOLDER.keyLight}
      intensity={2.8}
      position={[18, 30, 14]}
      shadow-mapSize-width={1024}
      shadow-mapSize-height={1024}
      shadow-camera-near={1}
      shadow-camera-far={90}
      shadow-camera-left={-40}
      shadow-camera-right={40}
      shadow-camera-top={40}
      shadow-camera-bottom={-40}
    />
    <ambientLight intensity={0.4} />
  </>
);
