import {memo} from 'react';
import {
  ALL_BUILDINGS,
  BOLLARDS,
  PROPS,
  SIDEWALKS,
  STREET,
  isoGroundHeight,
  type GroundRect,
  type IsoBuilding,
  type IsoProp,
} from '../isometric/data';
import {CARTOON} from './theme';

const BUILDING_COLORS = ['#e7a06f', '#e3c07c', '#8ec3b1', '#d88e87', '#a9b9df', '#e7d6b0', '#c7a7d4'];

const Slab = ({rect, y, height, color}: {rect: GroundRect; y: number; height: number; color: string}) => (
  <mesh receiveShadow position={[(rect.x0 + rect.x1) / 2, y + height / 2, (rect.z0 + rect.z1) / 2]}>
    <boxGeometry args={[rect.x1 - rect.x0, height, rect.z1 - rect.z0]} />
    <meshToonMaterial color={color} />
  </mesh>
);

const Windows = ({block, color}: {block: IsoBuilding; color: string}) => {
  if (block.row === 'far') return null;
  const columns = Math.max(2, Math.floor(block.depth / 2.2));
  const rows = Math.min(6, Math.max(2, Math.floor(block.height / 3)));
  const faceX = block.side === 'left' ? block.x + block.width / 2 + 0.012 : block.x - block.width / 2 - 0.012;
  return (
    <group>
      {Array.from({length: columns}, (_, column) =>
        Array.from({length: rows}, (_, row) => {
          const z = block.z - block.depth * 0.36 + (column / Math.max(1, columns - 1)) * block.depth * 0.72;
          const y = 1.9 + row * 2.55;
          if (y > block.height - 1.2) return null;
          return (
            <mesh key={`w-${block.id}-${column}-${row}`} position={[faceX, y, z]}>
              <boxGeometry args={[0.05, 1.05, 0.78]} />
              <meshToonMaterial color={row % 3 === 0 ? color : CARTOON.window} />
            </mesh>
          );
        }),
      )}
    </group>
  );
};

const Building = memo(({block}: {block: IsoBuilding}) => {
  const body = BUILDING_COLORS[block.variant % BUILDING_COLORS.length]!;
  const awningX =
    block.awning === undefined
      ? 0
      : block.side === 'left'
        ? block.x + block.width / 2 + 0.42
        : block.x - block.width / 2 - 0.42;
  return (
    <group name={`cartoon-building-${block.id}`}>
      <mesh castShadow={block.shadow} receiveShadow position={[block.x, block.height / 2, block.z]}>
        <boxGeometry args={[block.width, block.height, block.depth]} />
        <meshToonMaterial color={body} />
      </mesh>
      <mesh receiveShadow position={[block.x, block.height + 0.18, block.z]}>
        <boxGeometry args={[block.width + 0.32, 0.36, block.depth + 0.32]} />
        <meshToonMaterial color={CARTOON.buildingRoof} />
      </mesh>
      <Windows block={block} color={CARTOON.windowFrame} />
      {block.awning ? (
        <mesh castShadow position={[awningX, 2.5, block.z]}>
          <boxGeometry args={[0.62, 0.12, block.depth * 0.62]} />
          <meshToonMaterial color={block.awning} />
        </mesh>
      ) : null}
    </group>
  );
});
Building.displayName = 'Building';

const Tree = ({prop}: {prop: IsoProp}) => (
  <group position={[prop.x, isoGroundHeight(prop.x, prop.z), prop.z]} name={prop.id}>
    <mesh castShadow position={[0, prop.height * 0.28, 0]}>
      <cylinderGeometry args={[0.16, 0.24, prop.height * 0.56, 6]} />
      <meshToonMaterial color="#8a5d3b" />
    </mesh>
    <mesh castShadow position={[0, prop.height * 0.7, 0]}>
      <sphereGeometry args={[prop.height * 0.34, 10, 8]} />
      <meshToonMaterial color={CARTOON.treeDeep} />
    </mesh>
    <mesh castShadow position={[-0.38, prop.height * 0.82, 0.1]}>
      <sphereGeometry args={[prop.height * 0.24, 9, 7]} />
      <meshToonMaterial color={CARTOON.tree} />
    </mesh>
    <mesh castShadow position={[0.4, prop.height * 0.62, -0.1]}>
      <sphereGeometry args={[prop.height * 0.22, 9, 7]} />
      <meshToonMaterial color={CARTOON.treeLight} />
    </mesh>
  </group>
);

const Lamp = ({prop}: {prop: IsoProp}) => (
  <group position={[prop.x, isoGroundHeight(prop.x, prop.z), prop.z]} name={prop.id}>
    <mesh castShadow position={[0, 2.3, 0]}>
      <cylinderGeometry args={[0.055, 0.08, 4.6, 6]} />
      <meshToonMaterial color={CARTOON.metal} />
    </mesh>
    <mesh position={[prop.x < 0 ? 0.35 : -0.35, 4.5, 0]}>
      <boxGeometry args={[0.8, 0.12, 0.24]} />
      <meshToonMaterial color={CARTOON.lamp} emissive="#ffd98a" emissiveIntensity={1.4} />
    </mesh>
  </group>
);

const Bench = ({prop}: {prop: IsoProp}) => (
  <group position={[prop.x, isoGroundHeight(prop.x, prop.z), prop.z]} rotation={[0, prop.yaw ?? 0, 0]}>
    <mesh castShadow position={[0, 0.42, 0]}>
      <boxGeometry args={[1.6, 0.12, 0.5]} />
      <meshToonMaterial color="#b9774f" />
    </mesh>
    {[0.55, -0.55].map((x) => (
      <mesh key={x} castShadow position={[x, 0.2, 0]}>
        <boxGeometry args={[0.12, 0.4, 0.42]} />
        <meshToonMaterial color={CARTOON.metal} />
      </mesh>
    ))}
  </group>
);

const Planter = ({prop}: {prop: IsoProp}) => (
  <group position={[prop.x, isoGroundHeight(prop.x, prop.z), prop.z]}>
    <mesh castShadow position={[0, 0.32, 0]}>
      <boxGeometry args={[0.9, 0.64, 0.9]} />
      <meshToonMaterial color="#cf9266" />
    </mesh>
    <mesh castShadow position={[0, 0.85, 0]}>
      <sphereGeometry args={[0.45, 8, 6]} />
      <meshToonMaterial color={CARTOON.tree} />
    </mesh>
  </group>
);

/** 透视 3D 街区：复用等距版的世界布局数据，但全部改为卡通材质、彩色体块和窗格。 */
export const CartoonCity = () => (
  <group name="cartoon-city">
    <mesh receiveShadow position={[0, -0.06, -20]}>
      <boxGeometry args={[420, 0.12, 420]} />
      <meshToonMaterial color={CARTOON.ground} />
    </mesh>

    {/* 车行道 + 人行道 */}
    <mesh receiveShadow position={[0, 0.02, (STREET.avenueFrom + STREET.avenueTo) / 2]}>
      <boxGeometry args={[STREET.avenueHalf * 2, 0.08, STREET.avenueTo - STREET.avenueFrom]} />
      <meshToonMaterial color={CARTOON.road} />
    </mesh>
    {SIDEWALKS.map((rect, index) => (
      <Slab key={`walk-${index}`} rect={rect} y={0.04} height={0.16} color={CARTOON.sidewalk} />
    ))}

    {/* 车道虚线 */}
    {Array.from({length: 22}, (_, index) => (
      <mesh key={`lane-${index}`} position={[0, 0.075, 48 - index * 7.2]}>
        <boxGeometry args={[0.16, 0.02, 3.2]} />
        <meshBasicMaterial color={CARTOON.roadLine} />
      </mesh>
    ))}
    {/* 斑马线 */}
    {Array.from({length: 7}, (_, index) => (
      <mesh key={`zebra-${index}`} position={[-6 + index * 2, 0.08, 12]}>
        <boxGeometry args={[1.0, 0.02, 4.4]} />
        <meshBasicMaterial color={CARTOON.roadLine} />
      </mesh>
    ))}

    {ALL_BUILDINGS.map((block) => (
      <Building key={block.id} block={block} />
    ))}

    {PROPS.map((prop) => {
      if (prop.kind === 'tree') return <Tree key={prop.id} prop={prop} />;
      if (prop.kind === 'lamp') return <Lamp key={prop.id} prop={prop} />;
      if (prop.kind === 'bench') return <Bench key={prop.id} prop={prop} />;
      if (prop.kind === 'planter') return <Planter key={prop.id} prop={prop} />;
      return null;
    })}

    {/* 广场护栏：低矮圆柱，给前景一条街道尺度 */}
    {BOLLARDS.map((z) => (
      <group key={`bollard-${z}`}>
        <mesh castShadow position={[-7.7, 0.38, z]}>
          <cylinderGeometry args={[0.1, 0.13, 0.62, 8]} />
          <meshToonMaterial color="#d7b98e" />
        </mesh>
        <mesh castShadow position={[7.7, 0.38, z]}>
          <cylinderGeometry args={[0.1, 0.13, 0.62, 8]} />
          <meshToonMaterial color="#d7b98e" />
        </mesh>
      </group>
    ))}

    {/* 主角身后（+Z）的街区：S05 推近时封住街道尽头，避免天空空洞 */}
    {([
      [-31, 84, 18, 12, 26],
      [-12, 90, 16, 12, 33],
      [7, 92, 18, 12, 24],
      [26, 86, 16, 12, 30],
      [42, 90, 18, 12, 22],
    ] as const).map(([x, z, width, depth, height], index) => (
      <group key={`back-skyline-${index}`}>
        <mesh position={[x, height / 2, z]}>
          <boxGeometry args={[width, height, depth]} />
          <meshToonMaterial color={BUILDING_COLORS[(index + 1) % BUILDING_COLORS.length]!} />
        </mesh>
        <mesh position={[x, height + 0.2, z]}>
          <boxGeometry args={[width + 0.3, 0.4, depth + 0.3]} />
          <meshToonMaterial color={CARTOON.buildingRoof} />
        </mesh>
      </group>
    ))}

    {/* 街尾天际线补齐，避免 S01 远端断在空白 */}
    {([
      [-28, -86, 22, 12, 34],
      [-6, -90, 18, 12, 42],
      [16, -88, 20, 12, 30],
      [34, -84, 18, 12, 38],
    ] as const).map(([x, z, width, depth, height], index) => (
      <group key={`skyline-${index}`}>
        <mesh position={[x, height / 2, z]}>
          <boxGeometry args={[width, height, depth]} />
          <meshToonMaterial color={BUILDING_COLORS[(index + 2) % BUILDING_COLORS.length]!} />
        </mesh>
        <mesh position={[x, height + 0.2, z]}>
          <boxGeometry args={[width + 0.3, 0.4, depth + 0.3]} />
          <meshToonMaterial color={CARTOON.buildingRoof} />
        </mesh>
      </group>
    ))}
  </group>
);
