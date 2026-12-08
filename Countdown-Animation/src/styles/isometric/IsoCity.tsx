import {memo, useMemo} from 'react';
import {AdditiveBlending, MeshStandardMaterial, type Texture} from 'three';
import {
  ALL_BUILDINGS,
  BOLLARDS,
  PROPS,
  SIDEWALKS,
  SIDEWALK_HEIGHT,
  STREET,
  isoGroundHeight,
  type GroundRect,
  type IsoBuilding,
  type IsoProp,
} from './data';
import {ISO} from './theme';
import {createAsphalt, createBoard, createGlowTexture, createPavement, facadeFor} from './textures';

const tiled = (base: Texture, repeatX: number, repeatY: number): Texture => {
  const texture = base.clone();
  texture.repeat.set(repeatX, repeatY);
  return texture;
};

const Slab = ({
  rect,
  height,
  color,
  map,
  y = 0,
  name,
}: {
  rect: GroundRect;
  height: number;
  color: string;
  map?: Texture;
  y?: number;
  name?: string;
}) => (
  <mesh
    receiveShadow
    position={[(rect.x0 + rect.x1) / 2, y + height / 2, (rect.z0 + rect.z1) / 2]}
    name={name}
  >
    <boxGeometry args={[rect.x1 - rect.x0, height, rect.z1 - rect.z0]} />
    <meshStandardMaterial color={color} map={map ?? null} roughness={0.92} metalness={0.02} />
  </mesh>
);

/**
 * 单栋建筑 = 一个盒体 + 6 面材质（+X / +Z 是等距相机能看到的两面，贴窗格立面）。
 * 立面纹理按建筑尺寸重复，所以高层楼的窗格不会像贴纸一样被拉伸。
 */
const Building = memo(({block}: {block: IsoBuilding}) => {
  const materials = useMemo(() => {
    const facadeWide = facadeFor(block.variant, block.width, block.height);
    const facadeDeep = facadeFor(block.variant, block.depth, block.height);
    const roofColor = block.variant % 3 === 0 ? ISO.buildingRoofWarm : ISO.buildingRoof;
    const dark = new MeshStandardMaterial({color: '#2f363c', roughness: 0.95});
    return [
      new MeshStandardMaterial({map: facadeDeep, roughness: 0.9, metalness: 0.02}),
      dark,
      new MeshStandardMaterial({color: roofColor, roughness: 0.95}),
      dark,
      new MeshStandardMaterial({map: facadeWide, roughness: 0.9, metalness: 0.02}),
      dark,
    ];
  }, [block]);

  const awningX =
    block.awning === undefined
      ? 0
      : block.side === 'left'
        ? block.x + block.width / 2 + 0.55
        : block.x - block.width / 2 - 0.55;

  return (
    <group name={`iso-building-${block.id}`}>
      <mesh
        castShadow={block.shadow}
        receiveShadow
        position={[block.x, block.height / 2, block.z]}
        material={materials}
      >
        <boxGeometry args={[block.width, block.height, block.depth]} />
      </mesh>
      {/* 女儿墙：给屋顶一条硬边，等距俯视时体块才不糊成一片。 */}
      <mesh position={[block.x, block.height + 0.14, block.z]}>
        <boxGeometry args={[block.width + 0.24, 0.28, block.depth + 0.24]} />
        <meshStandardMaterial color={ISO.buildingRoof} roughness={0.96} />
      </mesh>
      {block.row !== 'far' && block.height > 12 ? (
        <mesh position={[block.x + block.width * 0.16, block.height + 0.9, block.z - block.depth * 0.18]}>
          <boxGeometry args={[1.3, 1.5, 1.4]} />
          <meshStandardMaterial color="#454c52" roughness={0.94} />
        </mesh>
      ) : null}
      {block.awning ? (
        <mesh castShadow position={[awningX, 2.72, block.z]} rotation={[0, 0, block.side === 'left' ? -0.06 : 0.06]}>
          <boxGeometry args={[1.35, 0.1, block.depth * 0.62]} />
          <meshStandardMaterial color={block.awning} roughness={0.94} />
        </mesh>
      ) : null}
    </group>
  );
});
Building.displayName = 'Building';

const Lamp = ({x, z, glow}: {x: number; z: number; glow: Texture}) => (
  <group position={[x, isoGroundHeight(x, z), z]} name="iso-lamp">
    <mesh castShadow position={[0, 2.3, 0]}>
      <cylinderGeometry args={[0.055, 0.08, 4.6, 6]} />
      <meshStandardMaterial color="#2b3339" roughness={0.6} metalness={0.35} flatShading />
    </mesh>
    <mesh castShadow position={[x < 0 ? 0.45 : -0.45, 4.5, 0]} rotation={[0, 0, Math.PI / 2]}>
      <boxGeometry args={[0.9, 0.07, 0.07]} />
      <meshStandardMaterial color="#2b3339" roughness={0.6} metalness={0.35} />
    </mesh>
    <mesh position={[x < 0 ? 0.88 : -0.88, 4.44, 0]}>
      <boxGeometry args={[0.36, 0.14, 0.24]} />
      <meshStandardMaterial color="#ffe2b4" emissive={ISO.lamp} emissiveIntensity={2.4} roughness={0.4} />
    </mesh>
    <sprite position={[x < 0 ? 0.88 : -0.88, 4.46, 0]} scale={[2.1, 2.1, 1]}>
      <spriteMaterial map={glow} transparent opacity={0.4} blending={AdditiveBlending} depthWrite={false} />
    </sprite>
  </group>
);

const Tree = ({x, z, height}: {x: number; z: number; height: number}) => (
  <group position={[x, isoGroundHeight(x, z), z]} name="iso-tree">
    <mesh castShadow position={[0, height * 0.3, 0]}>
      <boxGeometry args={[0.16, height * 0.6, 0.16]} />
      <meshStandardMaterial color="#4a3c31" roughness={0.96} flatShading />
    </mesh>
    <mesh castShadow position={[0, height * 0.72, 0]} scale={[1, 0.86, 1]}>
      <icosahedronGeometry args={[height * 0.3, 0]} />
      <meshStandardMaterial color="#3d5142" roughness={0.96} flatShading />
    </mesh>
    <mesh castShadow position={[height * 0.11, height * 0.86, -height * 0.08]} scale={[0.8, 0.7, 0.8]}>
      <icosahedronGeometry args={[height * 0.22, 0]} />
      <meshStandardMaterial color="#4a5f4a" roughness={0.96} flatShading />
    </mesh>
  </group>
);

const Prop = ({prop}: {prop: IsoProp}) => {
  const y = isoGroundHeight(prop.x, prop.z);
  if (prop.kind === 'tree') return <Tree x={prop.x} z={prop.z} height={prop.height} />;
  if (prop.kind === 'bench') {
    return (
      <group position={[prop.x, y, prop.z]} rotation={[0, prop.yaw ?? 0, 0]} name={`iso-${prop.id}`}>
        <mesh castShadow position={[0, 0.42, 0]}>
          <boxGeometry args={[0.5, 0.08, 1.6]} />
          <meshStandardMaterial color="#6b5334" roughness={0.92} flatShading />
        </mesh>
        <mesh castShadow position={[-0.22, 0.72, 0]}>
          <boxGeometry args={[0.08, 0.5, 1.6]} />
          <meshStandardMaterial color="#6b5334" roughness={0.92} flatShading />
        </mesh>
        {[0.6, -0.6].map((offset) => (
          <mesh key={`bench-leg-${offset}`} position={[0, 0.2, offset]}>
            <boxGeometry args={[0.44, 0.4, 0.07]} />
            <meshStandardMaterial color="#31383d" roughness={0.7} metalness={0.3} />
          </mesh>
        ))}
      </group>
    );
  }
  if (prop.kind === 'planter') {
    return (
      <group position={[prop.x, y, prop.z]} name={`iso-${prop.id}`}>
        <mesh castShadow position={[0, 0.35, 0]}>
          <boxGeometry args={[1.3, 0.7, 1.3]} />
          <meshStandardMaterial color="#5a5f63" roughness={0.94} flatShading />
        </mesh>
        <mesh castShadow position={[0, 0.85, 0]}>
          <boxGeometry args={[1.1, 0.36, 1.1]} />
          <meshStandardMaterial color="#42553f" roughness={0.96} flatShading />
        </mesh>
      </group>
    );
  }
  if (prop.kind === 'bollard') {
    return (
      <mesh castShadow position={[prop.x, y + prop.height / 2, prop.z]} name={`iso-${prop.id}`}>
        <cylinderGeometry args={[0.075, 0.09, prop.height, 6]} />
        <meshStandardMaterial color="#3a4147" roughness={0.6} metalness={0.3} flatShading />
      </mesh>
    );
  }
  if (prop.kind === 'hydrant') {
    return (
      <group position={[prop.x, y, prop.z]} name={`iso-${prop.id}`}>
        <mesh castShadow position={[0, 0.32, 0]}>
          <cylinderGeometry args={[0.12, 0.14, 0.64, 6]} />
          <meshStandardMaterial color="#8d3f33" roughness={0.7} flatShading />
        </mesh>
        <mesh position={[0, 0.68, 0]}>
          <boxGeometry args={[0.26, 0.1, 0.16]} />
          <meshStandardMaterial color="#8d3f33" roughness={0.7} flatShading />
        </mesh>
      </group>
    );
  }
  if (prop.kind === 'bin') {
    return (
      <mesh castShadow position={[prop.x, y + prop.height / 2, prop.z]} name={`iso-${prop.id}`}>
        <cylinderGeometry args={[0.26, 0.22, prop.height, 8]} />
        <meshStandardMaterial color="#3f474d" roughness={0.85} flatShading />
      </mesh>
    );
  }
  return (
    <group position={[prop.x, y, prop.z]} name={`iso-${prop.id}`}>
      <mesh castShadow position={[0, prop.height / 2, 0]}>
        <boxGeometry args={[1.9, prop.height, 1.2]} />
        <meshStandardMaterial color="#3d4a52" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, prop.height + 0.09, 0]}>
        <boxGeometry args={[2.15, 0.16, 1.45]} />
        <meshStandardMaterial color="#59636b" roughness={0.9} />
      </mesh>
      <mesh position={[0, prop.height * 0.62, 0.62]}>
        <boxGeometry args={[1.5, 0.9, 0.04]} />
        <meshStandardMaterial color="#ffd9a4" emissive={ISO.shopGlow} emissiveIntensity={1.4} roughness={0.5} />
      </mesh>
    </group>
  );
};

const CityInner = () => {
  const asphalt = useMemo(createAsphalt, []);
  const pavement = useMemo(createPavement, []);
  const board = useMemo(createBoard, []);
  const glow = useMemo(createGlowTexture, []);

  const avenueRoad = useMemo<GroundRect>(
    () => ({
      x0: -STREET.avenueHalf,
      x1: STREET.avenueHalf,
      z0: STREET.avenueFrom,
      z1: STREET.avenueTo,
    }),
    [],
  );
  const crossRoad = useMemo<GroundRect>(
    () => ({
      x0: -STREET.crossSpan,
      x1: STREET.crossSpan,
      z0: STREET.crossFrom,
      z1: STREET.crossTo,
    }),
    [],
  );

  const laneDashes = useMemo(() => {
    const list: {x: number; z: number; len: number; axis: 'z' | 'x'}[] = [];
    for (let z = -112; z < 8; z += 8) list.push({x: 0, z, len: 2.6, axis: 'z'});
    for (let z = 32; z < 56; z += 8) list.push({x: 0, z, len: 2.6, axis: 'z'});
    for (let x = -56; x < -12; x += 8) list.push({x, z: 22, len: 2.6, axis: 'x'});
    for (let x = 12; x < 56; x += 8) list.push({x, z: 22, len: 2.6, axis: 'x'});
    return list;
  }, []);

  const crosswalks = useMemo(() => {
    const stripes: {x: number; z: number}[] = [];
    for (let x = -6.2; x <= 6.2; x += 1.24) {
      stripes.push({x, z: 4});
      stripes.push({x, z: 13.6});
    }
    return stripes;
  }, []);

  return (
    <group name="iso-city">
      {/* 沙盘底板：等距相机朝下，地面铺满整个画面，不出现天空。 */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -10]}>
        <planeGeometry args={[300, 300]} />
        <meshStandardMaterial map={tiled(board, 30, 30)} roughness={0.96} />
      </mesh>

      {/* 车行道（交叉路口）与人行道 */}
      <Slab rect={avenueRoad} height={0.04} color="#ffffff" map={tiled(asphalt, 3, 26)} name="iso-avenue" />
      <Slab rect={crossRoad} height={0.038} color="#ffffff" map={tiled(asphalt, 20, 2)} name="iso-cross-street" />
      {SIDEWALKS.map((rect, index) => (
        <Slab
          key={`walk-${index}`}
          rect={rect}
          height={SIDEWALK_HEIGHT}
          color="#ffffff"
          map={tiled(pavement, Math.max(1, (rect.x1 - rect.x0) / 4), Math.max(1, (rect.z1 - rect.z0) / 4))}
          name={`iso-walk-${index}`}
        />
      ))}

      {/* 路缘石：等距下这条亮边是“路面 vs 人行道”的主要读数。 */}
      {[
        {x: -STREET.avenueHalf + 0.09, z0: STREET.avenueFrom, z1: STREET.crossWalkSouth},
        {x: -STREET.avenueHalf + 0.09, z0: STREET.crossWalkNorth, z1: STREET.avenueTo},
        {x: STREET.avenueHalf - 0.09, z0: STREET.avenueFrom, z1: STREET.crossWalkSouth},
        {x: STREET.avenueHalf - 0.09, z0: STREET.crossWalkNorth, z1: STREET.avenueTo},
      ].map((curb, index) => (
        <mesh key={`curb-${index}`} position={[curb.x, SIDEWALK_HEIGHT / 2, (curb.z0 + curb.z1) / 2]}>
          <boxGeometry args={[0.18, SIDEWALK_HEIGHT + 0.03, curb.z1 - curb.z0]} />
          <meshStandardMaterial color={ISO.curb} roughness={0.9} />
        </mesh>
      ))}

      {crosswalks.map((stripe, index) => (
        <mesh key={`zebra-${index}`} position={[stripe.x, 0.045, stripe.z]}>
          <boxGeometry args={[0.62, 0.012, 3.1]} />
          <meshStandardMaterial color={ISO.crosswalk} roughness={0.7} transparent opacity={0.72} />
        </mesh>
      ))}

      {laneDashes.map((dash, index) => (
        <mesh key={`dash-${index}`} position={[dash.x, 0.045, dash.z]}>
          <boxGeometry args={dash.axis === 'z' ? [0.13, 0.012, dash.len] : [dash.len, 0.012, 0.13]} />
          <meshStandardMaterial color={ISO.lane} roughness={0.6} />
        </mesh>
      ))}

      {/* 井盖与补丁：等距俯视时路面需要一点尺度参照，否则一大片纯色读不出距离。 */}
      {[
        {x: -2.8, z: -12},
        {x: 2.4, z: -26},
        {x: -1.4, z: 6.6},
        {x: 3.6, z: 34},
        {x: -4.6, z: -38},
      ].map((hole) => (
        <group key={`manhole-${hole.x}-${hole.z}`} position={[hole.x, 0.046, hole.z]} rotation={[-Math.PI / 2, 0, 0]}>
          <mesh>
            <circleGeometry args={[0.44, 16]} />
            <meshStandardMaterial color="#262c32" roughness={0.72} metalness={0.3} />
          </mesh>
          <mesh position={[0, 0, 0.001]}>
            <ringGeometry args={[0.44, 0.5, 16]} />
            <meshStandardMaterial color="#5a6066" roughness={0.8} />
          </mesh>
        </group>
      ))}

      {ALL_BUILDINGS.map((block) => (
        <Building key={block.id} block={block} />
      ))}

      {PROPS.map((prop) =>
        prop.kind === 'lamp' ? (
          <Lamp key={prop.id} x={prop.x} z={prop.z} glow={glow} />
        ) : (
          <Prop key={prop.id} prop={prop} />
        ),
      )}

      {BOLLARDS.map((z, index) => (
        <Prop
          key={`bollard-${z}`}
          prop={{id: `bollard-${index}`, kind: 'bollard', x: 7.75, z, height: 0.62}}
        />
      ))}
    </group>
  );
};

export const IsoCity = memo(CityInner);
IsoCity.displayName = 'IsoCity';
