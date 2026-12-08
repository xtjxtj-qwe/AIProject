import {memo, useMemo} from 'react';
import {AdditiveBlending} from 'three';
import {
  BACKDROP_SKYLINE,
  BUILDING_BLOCKS,
  FAR_SKYLINE,
  SIGN_BOARDS,
  STREET_LIGHTS,
  TREES,
  type BuildingBlock,
  type SkylineSpec,
} from './data';
import {CINEMA} from './theme';
import {
  createFacadeTexture,
  createGlowTexture,
  createRoadTexture,
  createShadowTexture,
  createSidewalkTexture,
  createSkylineTexture,
  createSignTexture,
} from './textures';

const TREE_CANOPY = [
  {dx: 0, dy: 0.74, dz: 0, scale: 1.0},
  {dx: -0.62, dy: 0.64, dz: 0.12, scale: 0.72},
  {dx: 0.56, dy: 0.66, dz: -0.16, scale: 0.68},
  {dx: 0.06, dy: 0.92, dz: -0.06, scale: 0.62},
] as const;

const MANHOLES = [
  {x: -2.8, z: -12},
  {x: 2.2, z: -27},
  {x: -3.8, z: -40},
] as const;

const PUDDLES = [
  {x: -3.1, y: 0.024, z: 1.2, sx: 2.1, sy: 0.72},
  {x: 3.4, y: 0.024, z: -8.5, sx: 2.8, sy: 0.6},
  {x: -1.1, y: 0.024, z: -20, sx: 3.4, sy: 0.48},
] as const;

const BuildingView = memo(({block}: {block: BuildingBlock}) => {
  const facade = useMemo(() => createFacadeTexture(block), [block]);
  const normal = block.side === 'left' ? 1 : -1;
  const frontX = block.x + (block.width / 2) * normal;
  const rotationY = normal * (Math.PI / 2);
  const bodyColor = block.distant
    ? '#3f4b53'
    : block.variant % 2 === 0
      ? CINEMA.buildingWarm
      : CINEMA.buildingCool;

  return (
    <group name={`building-${block.id}`}>
      <mesh castShadow receiveShadow position={[block.x, block.height / 2, block.z]}>
        <boxGeometry args={[block.width, block.height, block.depth]} />
        <meshStandardMaterial color={bodyColor} roughness={0.88} metalness={0.02} />
      </mesh>

      {/* 正立面：窗格、底层橱窗和店招由 CanvasTexture 绘制；几何体只负责厚度。 */}
      <mesh position={[frontX + normal * 0.018, block.height / 2, block.z]} rotation={[0, rotationY, 0]}>
        <planeGeometry args={[block.depth, block.height]} />
        <meshStandardMaterial
          map={facade}
          roughness={0.86}
          metalness={0.01}
          emissive={block.distant ? '#1a2228' : '#120d08'}
          emissiveIntensity={block.distant ? 0.22 : 0.18}
        />
      </mesh>

      {/* 屋檐、女儿墙、屋顶设备给天际线一点层次。 */}
      <mesh castShadow position={[block.x, block.height + 0.12, block.z]}>
        <boxGeometry args={[block.width + 0.35, 0.24, block.depth + 0.35]} />
        <meshStandardMaterial color="#3a4145" roughness={0.9} />
      </mesh>
      {!block.distant ? (
        <>
          <mesh castShadow position={[block.x - block.width * 0.16, block.height + 0.62, block.z - block.depth * 0.14]}>
            <boxGeometry args={[1.15, 0.95, 1.1]} />
            <meshStandardMaterial color="#4c5050" roughness={0.92} />
          </mesh>
          <mesh castShadow position={[block.x + block.width * 0.2, block.height + 0.48, block.z + block.depth * 0.18]}>
            <boxGeometry args={[0.75, 0.68, 0.8]} />
            <meshStandardMaterial color="#5d5a53" roughness={0.92} />
          </mesh>
          <mesh position={[block.x + block.width * 0.31, block.height + 1.18, block.z - block.depth * 0.24]}>
            <cylinderGeometry args={[0.04, 0.05, 2.2, 6]} />
            <meshStandardMaterial color="#30383c" roughness={0.6} metalness={0.4} />
          </mesh>
        </>
      ) : null}

      {/* 底层雨棚：伸向人行道，形成近景的硬边遮挡。 */}
      {!block.distant ? (
        <group position={[frontX + normal * 0.62, 3.12, block.z + block.depth * 0.06]}>
          <mesh castShadow rotation={[0, 0, normal * 0.035]}>
            <boxGeometry args={[1.28, 0.09, block.depth * 0.52]} />
            <meshStandardMaterial color={block.awning} roughness={0.92} />
          </mesh>
          <mesh position={[normal * 0.58, -0.24, block.depth * 0.2]}>
            <boxGeometry args={[0.025, 0.46, 0.025]} />
            <meshStandardMaterial color="#2b3033" roughness={0.55} metalness={0.45} />
          </mesh>
          <mesh position={[normal * 0.58, -0.24, -block.depth * 0.2]}>
            <boxGeometry args={[0.025, 0.46, 0.025]} />
            <meshStandardMaterial color="#2b3033" roughness={0.55} metalness={0.45} />
          </mesh>
        </group>
      ) : null}
    </group>
  );
});
BuildingView.displayName = 'BuildingView';

const SkylineBlock = memo(({block, facing}: {block: SkylineSpec; facing: 'south' | 'north'}) => {
  const facade = useMemo(() => createSkylineTexture(block), [block]);
  const frontZ = block.z + (facing === 'south' ? -5.04 : 5.04);
  const rotationY = facing === 'south' ? Math.PI : 0;

  return (
    <group name={`skyline-${block.id}`}>
      <mesh position={[block.x, block.height / 2, block.z]}>
        <boxGeometry args={[block.width, block.height, 10]} />
        <meshStandardMaterial color="#26323a" roughness={0.94} />
      </mesh>
      <mesh position={[block.x, block.height / 2, frontZ]} rotation={[0, rotationY, 0]}>
        <planeGeometry args={[block.width, block.height]} />
        <meshStandardMaterial map={facade} color="#c9d0d3" roughness={0.92} emissive="#0c1114" emissiveIntensity={0.22} />
      </mesh>
      <mesh position={[block.x + block.width * 0.22, block.height + 2.2, block.z]}>
        <cylinderGeometry args={[0.05, 0.08, 4.4, 6]} />
        <meshStandardMaterial color="#2b373e" roughness={0.6} metalness={0.35} />
      </mesh>
    </group>
  );
});
SkylineBlock.displayName = 'SkylineBlock';

const StreetLamp = ({
  x,
  z,
  side,
  glow,
}: {
  x: number;
  z: number;
  side: number;
  glow: ReturnType<typeof createGlowTexture>;
}) => (
  <group position={[x, 0, z]} name="street-lamp">
    <mesh castShadow position={[0, 2.35, 0]}>
      <cylinderGeometry args={[0.055, 0.075, 4.7, 8]} />
      <meshStandardMaterial color="#283238" roughness={0.5} metalness={0.42} />
    </mesh>
    <mesh castShadow position={[side * 0.45, 4.65, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.04, 0.04, 0.9, 8]} />
      <meshStandardMaterial color="#283238" roughness={0.5} metalness={0.42} />
    </mesh>
    <mesh position={[side * 0.9, 4.58, 0]}>
      <boxGeometry args={[0.42, 0.16, 0.26]} />
      <meshStandardMaterial color="#ffd4a0" emissive="#ffbd75" emissiveIntensity={3.2} roughness={0.3} />
    </mesh>
    <sprite position={[side * 0.9, 4.6, 0]} scale={[2.4, 2.4, 1]}>
      <spriteMaterial map={glow} color="#ffd6a1" transparent opacity={0.58} blending={AdditiveBlending} depthWrite={false} />
    </sprite>
  </group>
);

const Tree = ({x, z, height}: {x: number; z: number; height: number}) => (
  <group position={[x, 0, z]} name="street-tree">
    <mesh receiveShadow position={[0, 0.16, 0]}>
      <boxGeometry args={[1.35, 0.32, 1.35]} />
      <meshStandardMaterial color="#4d4b45" roughness={0.95} />
    </mesh>
    <mesh castShadow position={[0, height * 0.36, 0]}>
      <cylinderGeometry args={[0.12, 0.18, height * 0.72, 8]} />
      <meshStandardMaterial color="#4b3d32" roughness={0.96} />
    </mesh>
    {TREE_CANOPY.map((canopy, index) => (
      <mesh
        key={`canopy-${index}`}
        castShadow
        position={[canopy.dx, height * canopy.dy, canopy.dz]}
        scale={[canopy.scale, canopy.scale * 0.82, canopy.scale]}
      >
        <icosahedronGeometry args={[1.05, 1]} />
        <meshStandardMaterial
          color={index % 2 === 0 ? '#394d3e' : '#465a45'}
          roughness={0.95}
          flatShading
        />
      </mesh>
    ))}
  </group>
);

const StreetSign = ({sign}: {sign: (typeof SIGN_BOARDS)[number]}) => {
  const texture = useMemo(() => createSignTexture(sign.label, sign.bg, sign.fg), [sign]);
  return (
    <group position={[sign.x, 0, sign.z]} name={`sign-${sign.id}`}>
      {[-0.36, 0.36].map((offset) => (
        <mesh key={`post-${offset}`} castShadow position={[offset * sign.width, sign.y / 2, 0]}>
          <cylinderGeometry args={[0.04, 0.05, sign.y, 8]} />
          <meshStandardMaterial color="#293237" roughness={0.5} metalness={0.45} />
        </mesh>
      ))}
      <mesh position={[0, sign.y, 0.02]}>
        <boxGeometry args={[sign.width + 0.12, sign.height + 0.12, 0.08]} />
        <meshStandardMaterial color="#11191d" roughness={0.55} metalness={0.25} />
      </mesh>
      <mesh position={[0, sign.y, 0.075]}>
        <planeGeometry args={[sign.width, sign.height]} />
        <meshStandardMaterial map={texture} roughness={0.55} emissive="#402b17" emissiveIntensity={0.25} />
      </mesh>
      <mesh position={[0, sign.y, -0.075]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[sign.width, sign.height]} />
        <meshStandardMaterial map={texture} roughness={0.55} />
      </mesh>
    </group>
  );
};

const BusShelter = () => (
  <group position={[7.9, 0, 11.2]} name="bus-shelter">
    <mesh castShadow position={[0, 2.35, 0]}>
      <boxGeometry args={[3.6, 0.1, 0.9]} />
      <meshStandardMaterial color="#263238" roughness={0.5} metalness={0.4} />
    </mesh>
    {[-1.55, 1.55].map((z) => (
      <mesh key={`shelter-post-${z}`} castShadow position={[0, 1.15, z]}>
        <cylinderGeometry args={[0.05, 0.06, 2.3, 8]} />
        <meshStandardMaterial color="#333d43" roughness={0.48} metalness={0.42} />
      </mesh>
    ))}
    <mesh position={[0.48, 1.45, 0]}>
      <boxGeometry args={[0.04, 1.8, 3.0]} />
      <meshStandardMaterial color="#8ba4ad" roughness={0.18} metalness={0.2} transparent opacity={0.26} />
    </mesh>
    <mesh castShadow position={[0, 0.55, 0]}>
      <boxGeometry args={[0.65, 0.1, 2.6]} />
      <meshStandardMaterial color="#6d5a43" roughness={0.9} />
    </mesh>
    <mesh position={[0, 0.32, 0]}>
      <boxGeometry args={[0.08, 0.4, 2.4]} />
      <meshStandardMaterial color="#30383c" roughness={0.7} metalness={0.25} />
    </mesh>
  </group>
);

const RoadFurniture = () => {
  const bollards = useMemo(
    () =>
      Array.from({length: 16}, (_, index) => ({
        x: index % 2 === 0 ? -6.55 : 6.55,
        z: 14 - Math.floor(index / 2) * 11,
      })),
    [],
  );
  return (
    <>
      {bollards.map((bollard, index) => (
        <mesh key={`bollard-${index}`} castShadow position={[bollard.x, 0.42, bollard.z]}>
          <cylinderGeometry args={[0.07, 0.09, 0.58, 8]} />
          <meshStandardMaterial color="#333b3f" roughness={0.55} metalness={0.32} />
        </mesh>
      ))}
      <mesh receiveShadow position={[-8.3, 0.38, 4.4]}>
        <boxGeometry args={[0.5, 0.42, 1.75]} />
        <meshStandardMaterial color="#5f4c38" roughness={0.86} />
      </mesh>
      <mesh position={[-8.3, 0.62, 4.4]}>
        <boxGeometry args={[0.62, 0.08, 1.9]} />
        <meshStandardMaterial color="#7b6249" roughness={0.84} />
      </mesh>
    </>
  );
};

const CityStaticsInner = () => {
  const road = useMemo(createRoadTexture, []);
  const sidewalk = useMemo(createSidewalkTexture, []);
  const glow = useMemo(createGlowTexture, []);
  const puddleShadow = useMemo(() => createShadowTexture(0.38), []);

  return (
    <group name="city-statics">
      {/* 车行道、路缘和人行道，宽度按真实街道尺度。 */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -20]}>
        <planeGeometry args={[14, 110]} />
        <meshStandardMaterial map={road} color="#c7ced1" roughness={0.46} metalness={0.12} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={`sidewalk-${side}`}>
          <mesh receiveShadow position={[side * 8.0, 0.07, -20]}>
            <boxGeometry args={[3.8, 0.14, 110]} />
            <meshStandardMaterial map={sidewalk} color="#c0b9ab" roughness={0.9} />
          </mesh>
          <mesh castShadow receiveShadow position={[side * 6.12, 0.1, -20]}>
            <boxGeometry args={[0.16, 0.2, 110]} />
            <meshStandardMaterial color={CINEMA.curb} roughness={0.88} />
          </mesh>
        </group>
      ))}

      {/* 中心虚线、斑马线与井盖。 */}
      {Array.from({length: 22}, (_, index) => (
        <mesh key={`lane-${index}`} position={[0, 0.018, 15 - index * 4.7]}>
          <boxGeometry args={[0.1, 0.012, 1.5]} />
          <meshStandardMaterial color={CINEMA.lane} roughness={0.55} emissive="#635c4b" emissiveIntensity={0.08} />
        </mesh>
      ))}
      {Array.from({length: 9}, (_, index) => (
        <mesh key={`zebra-${index}`} position={[-5.2 + index * 1.3, 0.019, 4.7]}>
          <boxGeometry args={[0.62, 0.012, 3.1]} />
          <meshStandardMaterial color={CINEMA.crosswalk} roughness={0.6} transparent opacity={0.66} />
        </mesh>
      ))}
      {MANHOLES.map((manhole, index) => (
        <mesh key={`manhole-${index}`} position={[manhole.x, 0.022, manhole.z]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.44, 18]} />
          <meshStandardMaterial color="#171c1f" roughness={0.6} metalness={0.35} />
        </mesh>
      ))}

      {/* 轻微积水：只给街道一点反光，不做镜面写实。 */}
      {PUDDLES.map((puddle, index) => (
        <mesh
          key={`puddle-${index}`}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[puddle.x, puddle.y, puddle.z]}
          scale={[puddle.sx, puddle.sy, 1]}
        >
          <circleGeometry args={[1, 24]} />
          <meshStandardMaterial
            map={puddleShadow}
            color="#80929e"
            transparent
            opacity={0.22}
            roughness={0.08}
            metalness={0.55}
            depthWrite={false}
          />
        </mesh>
      ))}

      {BUILDING_BLOCKS.map((block) => (
        <BuildingView key={block.id} block={block} />
      ))}
      {BACKDROP_SKYLINE.map((block) => (
        <SkylineBlock key={block.id} block={block} facing="south" />
      ))}
      {FAR_SKYLINE.map((block) => (
        <SkylineBlock key={block.id} block={block} facing="north" />
      ))}
      {STREET_LIGHTS.map((lamp) => (
        <StreetLamp key={lamp.id} x={lamp.x} z={lamp.z} side={lamp.side} glow={glow} />
      ))}
      {TREES.map((tree) => (
        <Tree key={tree.id} x={tree.x} z={tree.z} height={tree.height} />
      ))}
      {SIGN_BOARDS.map((sign) => (
        <StreetSign key={sign.id} sign={sign} />
      ))}
      <BusShelter />
      <RoadFurniture />
    </group>
  );
};

export const CityStatics = memo(CityStaticsInner);
CityStatics.displayName = 'CityStatics';
