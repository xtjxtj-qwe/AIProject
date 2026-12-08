import {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {PROPS, SIDEWALKS, STREET} from '../isometric/data';
import {mulberry32} from '../../lib/math';
import {HUD} from './theme';

type HudBuilding = {
  readonly id: string;
  readonly x: number;
  readonly z: number;
  readonly width: number;
  readonly depth: number;
  readonly height: number;
  readonly side: 'left' | 'right' | 'center';
  readonly row: 'front' | 'back' | 'far';
  readonly awning?: string;
};

/**
 * HUD 版城市不照搬等距版的 35 栋临街楼：S05 摄影机在东侧回看主角时，
 * 原有中景楼会变成一堵几乎没有信息的巨大空墙。这里保留同一条街道的
 * 空间关系，但把体块退到更远的街道两侧与街尾，保证人物、目标框和倒计时是主体。
 */
const HUD_BUILDINGS: readonly HudBuilding[] = [
  {id: 'HL-01', x: -23, z: -14, width: 9, depth: 10, height: 20, side: 'left', row: 'back'},
  {id: 'HL-02', x: -24, z: -30, width: 10, depth: 12, height: 27, side: 'left', row: 'back'},
  {id: 'HL-03', x: -23, z: -48, width: 9, depth: 10, height: 31, side: 'left', row: 'back'},
  {id: 'HL-04', x: -24, z: -66, width: 10, depth: 12, height: 23, side: 'left', row: 'back'},
  {id: 'HL-05', x: -36, z: -40, width: 12, depth: 12, height: 36, side: 'left', row: 'back'},
  {id: 'HR-01', x: 23, z: -14, width: 9, depth: 10, height: 17, side: 'right', row: 'back'},
  {id: 'HR-02', x: 24, z: -30, width: 10, depth: 12, height: 23, side: 'right', row: 'back'},
  {id: 'HR-03', x: 23, z: -48, width: 9, depth: 10, height: 29, side: 'right', row: 'back'},
  {id: 'HR-04', x: 24, z: -66, width: 10, depth: 12, height: 20, side: 'right', row: 'back'},
  {id: 'HR-05', x: 36, z: -40, width: 12, depth: 12, height: 33, side: 'right', row: 'back'},
  {id: 'HF-01', x: -46, z: -100, width: 16, depth: 10, height: 38, side: 'left', row: 'far'},
  {id: 'HF-02', x: -26, z: -108, width: 14, depth: 10, height: 30, side: 'left', row: 'far'},
  {id: 'HF-03', x: -8, z: -104, width: 12, depth: 10, height: 44, side: 'center', row: 'far'},
  {id: 'HF-04', x: 12, z: -108, width: 14, depth: 10, height: 34, side: 'right', row: 'far'},
  {id: 'HF-05', x: 32, z: -100, width: 14, depth: 10, height: 42, side: 'right', row: 'far'},
  {id: 'HF-06', x: 52, z: -105, width: 16, depth: 10, height: 31, side: 'right', row: 'far'},
];

const windowBands = (building: HudBuilding, index: number) => {
  const rand = mulberry32(7919 + index * 37);
  const bands: {x: number; y: number; z: number; w: number; h: number; amber: boolean}[] = [];
  const count = 2 + Math.floor(rand() * 4);
  for (let i = 0; i < count; i += 1) {
    bands.push({
      x: (rand() - 0.5) * building.width * 0.55,
      y: 1.4 + rand() * Math.max(1, building.height - 2.5),
      z: building.depth / 2 + 0.012,
      w: 1.2 + rand() * 3.6,
      h: 0.035 + rand() * 0.09,
      amber: rand() > 0.86,
    });
  }
  return bands;
};

const Building = ({building, index}: {building: HudBuilding; index: number}) => {
  const edges = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(building.width, building.height, building.depth)), [building]);
  const bands = useMemo(() => windowBands(building, index), [building, index]);
  const y = building.height / 2;
  const body = building.height > 25 ? '#081a25' : '#0a202b';
  return (
    <group position={[building.x, y, building.z]}>
      <mesh>
        <boxGeometry args={[building.width, building.height, building.depth]} />
        <meshStandardMaterial
          color={body}
          roughness={0.58}
          metalness={0.5}
          emissive="#0a3040"
          emissiveIntensity={building.row === 'far' ? 0.45 : 0.78}
        />
      </mesh>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color={building.row === 'far' ? HUD.cyanSoft : HUD.cyan} transparent opacity={building.row === 'far' ? 0.22 : 0.38} fog />
      </lineSegments>
      {bands.map((band, bandIndex) => (
        <mesh key={`${building.id}-band-${bandIndex}`} position={[band.x, band.y - y, band.z]}>
          <boxGeometry args={[band.w, band.h, 0.02]} />
          <meshBasicMaterial
            color={band.amber ? HUD.amber : HUD.cyan}
            transparent
            opacity={band.amber ? 0.38 : 0.3}
            toneMapped={false}
          />
        </mesh>
      ))}
      {/* 竖向玻璃光槽：补足体量，不做贴图 */}
      {[-0.32, 0, 0.32].map((offset, stripIndex) => (
        <mesh key={`strip-${stripIndex}`} position={[building.width * offset, 0, building.depth / 2 + 0.016]}>
          <boxGeometry args={[0.035, Math.max(1.2, building.height * 0.82), 0.018]} />
          <meshBasicMaterial color={stripIndex === 1 ? HUD.cyan : HUD.cyanSoft} transparent opacity={0.2} toneMapped={false} />
        </mesh>
      ))}
      {building.row === 'front' ? (
        <mesh position={[0, 1.2, building.depth / 2 + 0.02]}>
          <planeGeometry args={[building.width * 0.74, 2.3]} />
          <meshBasicMaterial color={building.awning ? HUD.amber : HUD.cyan} transparent opacity={0.055} side={2} toneMapped={false} />
        </mesh>
      ) : null}
      {building.height > 22 ? (
        <>
          <mesh position={[0, y + 1.4, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 2.8, 4]} />
            <meshBasicMaterial color={HUD.cyan} transparent opacity={0.45} />
          </mesh>
          <mesh position={[0, y + 2.82, 0]}>
            <sphereGeometry args={[0.06, 6, 6]} />
            <meshBasicMaterial color={HUD.cyan} toneMapped={false} />
          </mesh>
        </>
      ) : null}
    </group>
  );
};

const Prop = ({prop}: {prop: (typeof PROPS)[number]}) => {
  if (prop.kind === 'lamp') {
    return (
      <group position={[prop.x, 0, prop.z]}>
        <mesh position={[0, prop.height / 2, 0]}>
          <cylinderGeometry args={[0.045, 0.065, prop.height, 6]} />
          <meshStandardMaterial color="#233b46" roughness={0.55} metalness={0.7} />
        </mesh>
        <mesh position={[0, prop.height, 0]}>
          <boxGeometry args={[0.5, 0.06, 0.16]} />
          <meshBasicMaterial color={HUD.white} toneMapped={false} />
        </mesh>
        <pointLight color={HUD.cyan} intensity={0.65} distance={7} decay={2} position={[0, prop.height - 0.15, 0]} />
      </group>
    );
  }
  if (prop.kind === 'tree') {
    return (
      <group position={[prop.x, 0, prop.z]}>
        <mesh position={[0, prop.height * 0.28, 0]}>
          <cylinderGeometry args={[0.08, 0.12, prop.height * 0.56, 5]} />
          <meshStandardMaterial color="#16252a" roughness={0.95} />
        </mesh>
        <mesh position={[0, prop.height * 0.65, 0]} scale={[1, 1.25, 1]}>
          <icosahedronGeometry args={[prop.height * 0.24, 0]} />
          <meshStandardMaterial color="#153d42" roughness={0.9} metalness={0.08} emissive="#0a2b2e" emissiveIntensity={0.7} />
        </mesh>
      </group>
    );
  }
  if (prop.kind === 'kiosk') {
    return (
      <group position={[prop.x, 0, prop.z]}>
        <mesh position={[0, prop.height / 2, 0]}>
          <boxGeometry args={[1.25, prop.height, 0.8]} />
          <meshStandardMaterial color="#143440" roughness={0.42} metalness={0.6} emissive={HUD.cyanSoft} emissiveIntensity={0.12} />
        </mesh>
        <mesh position={[0, prop.height * 0.65, 0.42]}>
          <planeGeometry args={[0.9, 0.65]} />
          <meshBasicMaterial color={HUD.cyan} transparent opacity={0.22} toneMapped={false} />
        </mesh>
      </group>
    );
  }
  return (
    <group position={[prop.x, 0, prop.z]}>
      <mesh position={[0, Math.max(0.06, prop.height * 0.22), 0]}>
        <boxGeometry args={[0.38, Math.max(0.12, prop.height * 0.44), 0.38]} />
        <meshStandardMaterial color="#1b343e" roughness={0.7} metalness={0.3} />
      </mesh>
    </group>
  );
};

/** 低细节、深色体块 + 发光边缘的透视城市；地面网格负责空间尺度感。 */
export const HudCity = () => {
  const frame = useCurrentFrame();
  // S03 起摄影机进入近景，行道树/灯杆/长椅会在镜头前形成巨大暗块；
  // 锁定段之后收起街道道具，把画面让给人物、目标框和倒计时。
  const showProps = frame < 180;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.03, 0]}>
        <planeGeometry args={[420, 420]} />
        <meshStandardMaterial color="#06131a" roughness={0.92} metalness={0.18} />
      </mesh>
      <gridHelper args={[220, 110, '#0d3d4a', '#08232d']} position={[0, 0.005, 0]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <planeGeometry args={[STREET.avenueHalf * 2, 180]} />
        <meshStandardMaterial color="#071a22" roughness={0.38} metalness={0.62} />
      </mesh>
      {SIDEWALKS.slice(0, 2).map((rect) => (
        <mesh
          key={`${rect.x0}-${rect.z0}`}
          position={[(rect.x0 + rect.x1) / 2, 0.09, (rect.z0 + rect.z1) / 2]}
        >
          <boxGeometry args={[Math.abs(rect.x1 - rect.x0), 0.18, Math.abs(rect.z1 - rect.z0)]} />
          <meshStandardMaterial color="#0b2029" roughness={0.72} metalness={0.28} />
        </mesh>
      ))}
      {/* 车道发光分隔线 */}
      {[-4.4, 0, 4.4].map((x) => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.02, -25]}>
          <planeGeometry args={[0.035, 150]} />
          <meshBasicMaterial color={HUD.cyan} transparent opacity={0.18} toneMapped={false} />
        </mesh>
      ))}
      {HUD_BUILDINGS.map((building, index) => (
        <Building key={building.id} building={building} index={index} />
      ))}
      {showProps
        ? PROPS.map((prop) => <Prop key={prop.id} prop={prop} />)
        : null}
      {/* 远景数据塔：只作为 HUD 城市轮廓的纵向标尺 */}
      {[-58, -42, 46, 62].map((x, index) => (
        <group key={`tower-${x}`} position={[x, 0, -92 - index * 7]}>
          <mesh position={[0, 24, 0]}>
            <boxGeometry args={[2.2, 48, 2.2]} />
            <meshStandardMaterial color="#06131c" roughness={0.6} metalness={0.5} emissive={HUD.cyanSoft} emissiveIntensity={0.35} />
          </mesh>
          <mesh position={[0, 48, 0]}>
            <boxGeometry args={[0.08, 4, 0.08]} />
            <meshBasicMaterial color={HUD.cyan} transparent opacity={0.6} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
