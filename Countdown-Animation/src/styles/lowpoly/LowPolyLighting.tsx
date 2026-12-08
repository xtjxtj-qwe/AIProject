/**
 * 低多边形硬光：
 * - 主光从左上打下，固定不闪，靠建筑和人物的平面明暗差体现切面；
 * - 冷色补光只抬暗部，不制造“科幻霓虹”；
 * - 330 前后灯光逻辑完全一致，时间暂停由运动冻结表达，不靠灯光变化。
 */
export const LowPolyLighting = () => (
  <>
    <hemisphereLight args={['#9fb7ad', '#6c6b56', 1.05]} />
    <ambientLight intensity={0.42} />
    <directionalLight
      castShadow
      color="#f6e0b7"
      intensity={2.35}
      position={[-18, 30, 18]}
      shadow-mapSize-width={2048}
      shadow-mapSize-height={2048}
      shadow-camera-left={-36}
      shadow-camera-right={36}
      shadow-camera-top={36}
      shadow-camera-bottom={-36}
      shadow-camera-near={1}
      shadow-camera-far={110}
      shadow-bias={-0.0007}
    />
    <directionalLight color="#8cb7b4" intensity={0.62} position={[22, 14, -28]} />
  </>
);
