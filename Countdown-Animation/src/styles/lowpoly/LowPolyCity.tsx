import {memo} from 'react';
import {
  LP_BUILDINGS,
  LP_GROUND_HEIGHT,
  LP_PROPS,
  LP_STREET,
  type LPBuilding,
  type LPProp,
} from './layout';
import {LOWPOLY} from './theme';

const material = (color: string, options?: {emissive?: string; emissiveIntensity?: number; transparent?: boolean; opacity?: number}) => (
  <meshStandardMaterial
    color={color}
    flatShading
    roughness={0.94}
    metalness={0.02}
    emissive={options?.emissive ?? '#000000'}
    emissiveIntensity={options?.emissiveIntensity ?? 0}
    transparent={options?.transparent}
    opacity={options?.opacity}
  />
);

const radiusFor = (block: LPBuilding) => Math.max(block.width, block.depth) / (block.sides === 4 ? Math.SQRT2 : 1.55);

const Windows = memo(({block}: {block: LPBuilding}) => {
  if (!block.windows) return null;
  const frontX =
    block.facing === 'left'
      ? block.x + Math.min(block.width, block.depth) * 0.43
      : block.x - Math.min(block.width, block.depth) * 0.43;
  const columns = Math.max(2, Math.floor(block.depth / 2.7));
  const rows = Math.min(4, Math.max(2, Math.floor(block.height / 3.6)));
  const rowColor = block.facing === 'left' ? '#d9b56f' : '#a8c6bc';
  return (
    <group>
      {Array.from({length: columns}, (_, column) =>
        Array.from({length: rows}, (_, row) => {
          const z = block.z - block.depth * 0.3 + (column / Math.max(1, columns - 1)) * block.depth * 0.6;
          const y = 2.25 + row * 2.55;
          if (y > block.height - 1.05) return null;
          return (
            <mesh key={`win-${block.id}-${column}-${row}`} position={[frontX, y, z]}>
              <boxGeometry args={[0.06, 0.64, 0.42]} />
              {material(row % 3 === 0 ? '#e3b86e' : rowColor, {
                emissive: row % 3 === 0 ? '#7c5221' : '#2a4b49',
                emissiveIntensity: 0.5,
                transparent: true,
                opacity: 0.82,
              })}
            </mesh>
          );
        }),
      )}
    </group>
  );
});
Windows.displayName = 'LowPolyWindows';

/**
 * 建筑不是“盒子改低面数”：
 * 每一栋都由收分棱柱、切角基座和独立屋顶构成；4/5 边剖面在侧光下产生清楚的面。
 */
const FacetedBuilding = memo(({block}: {block: LPBuilding}) => {
  const radius = radiusFor(block);
  const topRadius = radius * block.topScale;
  const roofHeight = block.roofHeight;
  return (
    <group name={`lowpoly-building-${block.id}`} position={[block.x, 0, block.z]}>
      <mesh receiveShadow position={[0, 0.4, 0]}>
        <cylinderGeometry args={[radius * 1.06, radius * 1.11, 0.8, block.sides, 1]} />
        {material(LOWPOLY.groundDark)}
      </mesh>
      <mesh castShadow receiveShadow position={[0, 0.8 + block.height / 2, 0]} rotation={[0, Math.PI / block.sides, 0]}>
        <cylinderGeometry args={[topRadius, radius, block.height, block.sides, 1]} />
        {material(block.color)}
      </mesh>

      {/* 两道切面楼层线：不是贴图窗带，而是实际的多边棱环，转动时能看出体积。 */}
      {[0.38, 0.68].map((portion) => {
        const y = 0.8 + block.height * portion;
        const ringRadius = radius + (topRadius - radius) * portion + 0.035;
        return (
          <mesh key={`band-${block.id}-${portion}`} position={[0, y, 0]} rotation={[0, Math.PI / block.sides, 0]}>
            <cylinderGeometry args={[ringRadius * 0.995, ringRadius, 0.13, block.sides, 1, true]} />
            {material(block.band)}
          </mesh>
        );
      })}

      <mesh castShadow position={[0, 0.8 + block.height + roofHeight / 2, 0]} rotation={[0, Math.PI / block.sides, 0]}>
        {block.form === 'wedge' ? (
          <cylinderGeometry args={[topRadius * 0.08, topRadius * 1.1, roofHeight, block.sides, 1]} />
        ) : (
          <coneGeometry args={[topRadius * (block.form === 'spire' ? 0.92 : 1.06), roofHeight, block.sides, 1]} />
        )}
        {material(block.roof)}
      </mesh>

      {/* 少数檐口楔块，给轮廓增加不规则性。 */}
      {block.form !== 'spire' ? (
        <mesh position={[topRadius * 0.56, 0.8 + block.height - 0.2, 0]} rotation={[0, 0, 0.35]}>
          <boxGeometry args={[topRadius * 0.5, 0.42, topRadius * 0.38]} />
          {material(block.roof)}
        </mesh>
      ) : null}

      <Windows block={block} />
    </group>
  );
});
FacetedBuilding.displayName = 'FacetedBuilding';

const Tree = ({prop}: {prop: LPProp}) => {
  const ground = LP_GROUND_HEIGHT(prop.x, prop.z);
  const h = prop.height ?? 4.5;
  return (
    <group position={[prop.x, ground, prop.z]} name={prop.id}>
      <mesh castShadow position={[0, h * 0.25, 0]}>
        <cylinderGeometry args={[0.13, 0.22, h * 0.52, 4, 1]} />
        {material('#6d5946')}
      </mesh>
      <mesh castShadow position={[0, h * 0.66, 0]} scale={[1, 0.9, 1]}>
        <icosahedronGeometry args={[h * 0.37, 0]} />
        {material('#5e7863')}
      </mesh>
      <mesh castShadow position={[-0.42, h * 0.77, 0.12]}>
        <icosahedronGeometry args={[h * 0.23, 0]} />
        {material('#708772')}
      </mesh>
      <mesh castShadow position={[0.38, h * 0.56, -0.1]}>
        <icosahedronGeometry args={[h * 0.2, 0]} />
        {material('#4f6b5b')}
      </mesh>
    </group>
  );
};

const Lamp = ({prop}: {prop: LPProp}) => {
  const ground = LP_GROUND_HEIGHT(prop.x, prop.z);
  return (
    <group position={[prop.x, ground, prop.z]} name={prop.id}>
      <mesh castShadow position={[0, 2.25, 0]}>
        <cylinderGeometry args={[0.055, 0.1, 4.5, 4, 1]} />
        {material(LOWPOLY.steel)}
      </mesh>
      <mesh position={[0, 4.55, 0]}>
        <octahedronGeometry args={[0.25, 0]} />
        {material('#f5d9a1', {emissive: '#c78b3e', emissiveIntensity: 1.8})}
      </mesh>
      <mesh position={[0, 4.55, 0]} rotation={[0.35, 0.4, 0]}>
        <boxGeometry args={[0.78, 0.08, 0.16]} />
        {material(LOWPOLY.inkSoft)}
      </mesh>
    </group>
  );
};

const Planter = ({prop}: {prop: LPProp}) => {
  const ground = LP_GROUND_HEIGHT(prop.x, prop.z);
  return (
    <group position={[prop.x, ground, prop.z]} name={prop.id}>
      <mesh castShadow position={[0, 0.34, 0]}>
        <cylinderGeometry args={[0.58, 0.72, 0.68, 5, 1]} />
        {material('#9f8061')}
      </mesh>
      <mesh castShadow position={[0, 0.9, 0]}>
        <icosahedronGeometry args={[0.62, 0]} />
        {material('#617963')}
      </mesh>
    </group>
  );
};

const Kiosk = ({prop}: {prop: LPProp}) => {
  const ground = LP_GROUND_HEIGHT(prop.x, prop.z);
  return (
    <group position={[prop.x, ground, prop.z]} name={prop.id}>
      <mesh castShadow position={[0, 1.15, 0]}>
        <boxGeometry args={[2.3, 2.3, 1.8]} />
        {material('#8b6f57')}
      </mesh>
      <mesh castShadow position={[0, 2.5, 0]} rotation={[0, 0.1, 0]}>
        <coneGeometry args={[1.7, 0.9, 4, 1]} />
        {material('#4d625e')}
      </mesh>
      <mesh position={[0, 1.35, 0.93]}>
        <boxGeometry args={[1.5, 0.7, 0.05]} />
        {material('#e4c07d', {emissive: '#8d5a22', emissiveIntensity: 0.55})}
      </mesh>
    </group>
  );
};

const Prop = ({prop}: {prop: LPProp}) => {
  if (prop.kind === 'tree') return <Tree prop={prop} />;
  if (prop.kind === 'lamp') return <Lamp prop={prop} />;
  if (prop.kind === 'planter') return <Planter prop={prop} />;
  if (prop.kind === 'kiosk') return <Kiosk prop={prop} />;
  const ground = LP_GROUND_HEIGHT(prop.x, prop.z);
  return (
    <mesh castShadow position={[prop.x, ground + 0.34, prop.z]} name={prop.id}>
      <octahedronGeometry args={[0.18, 0]} />
      {material('#c5b291')}
    </mesh>
  );
};

const Ground = () => (
  <group name="lowpoly-ground">
    <mesh receiveShadow position={[0, -0.2, -22]}>
      <boxGeometry args={[300, 0.4, 360]} />
      {material(LOWPOLY.ground)}
    </mesh>

    <mesh receiveShadow position={[0, 0.02, -31]}>
      <boxGeometry args={[LP_STREET.avenueHalf * 2, 0.12, 174]} />
      {material(LOWPOLY.road)}
    </mesh>

    {[-1, 1].map((side) => (
      <mesh key={`walk-${side}`} receiveShadow position={[side * 11.5, 0.11, -31]}>
        <boxGeometry args={[9, 0.18, 174]} />
        {material(LOWPOLY.sidewalk)}
      </mesh>
    ))}

    {/* 人行道缘石：低多边形坡面，不是一条平线。 */}
    {[-1, 1].map((side) => (
      <mesh key={`curb-${side}`} receiveShadow position={[side * 7.05, 0.16, -31]} rotation={[0, 0, side * 0.16]}>
        <boxGeometry args={[0.26, 0.22, 174]} />
        {material(LOWPOLY.curb)}
      </mesh>
    ))}

    {/* 车道中央虚线：三角/矩形块，沿街产生透视节奏。 */}
    {Array.from({length: 24}, (_, index) => (
      <mesh key={`dash-${index}`} position={[0, 0.095, 48 - index * 6.4]} rotation={[0, 0, 0.08]}>
        <boxGeometry args={[0.13, 0.025, 3.0]} />
        {material(LOWPOLY.lane)}
      </mesh>
    ))}

    {/* 斑马线与折线地面贴块，明确街面的多边形构成。 */}
    {Array.from({length: 8}, (_, index) => (
      <mesh key={`zebra-${index}`} position={[-5.6 + index * 1.6, 0.09, 12]} rotation={[0, 0.02, 0]}>
        <boxGeometry args={[0.8, 0.025, 4.1]} />
        {material('#d4c9a9')}
      </mesh>
    ))}
    {[
      [-10.2, 3.5, 1.6, '#7d8a74'],
      [-9.2, 1.2, 0.9, '#929980'],
      [9.8, 3.9, 1.4, '#7b8773'],
      [11.1, 0.6, 1.1, '#9b9d83'],
      [12.7, -11, 1.8, '#7f8b74'],
      [-12.8, -18, 1.4, '#8c957b'],
    ].map(([x, z, radius, color], index) => (
      <mesh key={`plaza-${index}`} position={[x as number, 0.215, z as number]} rotation={[-Math.PI / 2, 0, index * 0.7]}>
        <circleGeometry args={[radius as number, 3 + (index % 3)]} />
        {material(color as string)}
      </mesh>
    ))}

    {/* 广场铺装的三角色带。 */}
    {Array.from({length: 5}, (_, index) => (
      <mesh key={`plaza-slash-${index}`} position={[-10.8 + index * 1.25, 0.22, 4.2]} rotation={[-Math.PI / 2, 0, 0.35]}>
        <planeGeometry args={[0.55, 2.6]} />
        {material(index % 2 === 0 ? '#a7a58a' : '#8c947b')}
      </mesh>
    ))}
  </group>
);

export const LowPolyCity = () => (
  <group name="lowpoly-city">
    <Ground />
    {LP_BUILDINGS.map((block) => (
      <FacetedBuilding key={block.id} block={block} />
    ))}
    {LP_PROPS.map((prop) => (
      <Prop key={prop.id} prop={prop} />
    ))}
  </group>
);
