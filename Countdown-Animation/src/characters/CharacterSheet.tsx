import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {AbsoluteFill} from 'remotion';
import type {PerspectiveCamera} from 'three';
import {CharacterFigure} from '../characters/CharacterFigure';
import {sampleCharacterMotion} from '../characters/performance';
import {getCharacterAsset, type CharacterId} from '../characters/types';
import {PLACEHOLDER} from '../theme/tokens';

const SHEET: readonly {id: CharacterId; x: number; label: string; gait?: {stepPhase: number; cadence: number}}[] = [
  {id: 'protagonist', x: -2.8, label: '主角 / 男 / 1.78m'},
  {id: 'target', x: -1.4, label: '目标女性 / 1.68m', gait: {stepPhase: 0.3, cadence: 1.4}},
  {id: 'extra-a', x: 0, label: '群演 A / 短夹克', gait: {stepPhase: 0.12, cadence: 1.9}},
  {id: 'extra-b', x: 1.4, label: '群演 B / 长大衣', gait: {stepPhase: 0.48, cadence: 1.72}},
  {id: 'extra-c', x: 2.8, label: '群演 C / 连帽卫衣', gait: {stepPhase: 0.83, cadence: 2.05}},
];

/** 检查表专用固定机位：看向角色胸口高度，避免默认 lookAt(0,0,0) 把人物顶到画面上半。 */
const SheetCamera = () => {
  const camera = useThree((state) => state.camera) as PerspectiveCamera;
  camera.position.set(0, 1.35, 6.4);
  camera.lookAt(0, 1.0, 0);
  camera.updateProjectionMatrix();
  return null;
};

/**
 * 角色可视化检查图：不是风格版本，只是资产核对表。
 * 同一套 CharacterAsset / CharacterMotion 渲染五个角色，验证身份、轮廓与接口。
 */
export const CharacterSheet = () => {
  return (
    <AbsoluteFill style={{backgroundColor: PLACEHOLDER.sky}}>
      <ThreeCanvas
        width={1600}
        height={900}
        shadows
        camera={{fov: 32, near: 0.1, far: 100, position: [0, 1.35, 6.4]}}
        style={{position: 'absolute', inset: 0}}
      >
        <color attach="background" args={[PLACEHOLDER.sky]} />
        <fog attach="fog" args={[PLACEHOLDER.sky, 8, 20]} />
        <SheetCamera />
        <ambientLight intensity={0.55} />
        <directionalLight position={[4, 8, 6]} intensity={2.2} castShadow />
        <directionalLight position={[-5, 3, -4]} intensity={0.5} color="#7d90ab" />
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
          <planeGeometry args={[40, 20]} />
          <meshStandardMaterial color={PLACEHOLDER.ground} roughness={0.95} />
        </mesh>
        {SHEET.map((entry) => {
          const asset = getCharacterAsset(entry.id);
          const motion = sampleCharacterMotion(asset, 0, entry.gait);
          return (
            <CharacterFigure
              key={entry.id}
              asset={asset}
              motion={motion}
              position={[entry.x, 0, 0]}
              yaw={0}
              scale={asset.height / 1.75}
              name={`sheet-${entry.id}`}
            />
          );
        })}
      </ThreeCanvas>

      <AbsoluteFill style={{pointerEvents: 'none'}}>
        <div
          style={{
            position: 'absolute',
            top: 36,
            width: '100%',
            textAlign: 'center',
            color: '#e8f3ff',
            fontFamily: 'system-ui, "Microsoft YaHei", sans-serif',
            fontSize: 30,
            letterSpacing: '0.08em',
          }}
        >
          ASSET-01 角色资产检查表 · 同一套表演接口
        </div>
        <div
          style={{
            position: 'absolute',
            bottom: 42,
            left: 0,
            width: '100%',
            display: 'flex',
            justifyContent: 'space-around',
            color: '#c9d9e8',
            fontFamily: 'system-ui, "Microsoft YaHei", sans-serif',
            fontSize: 20,
          }}
        >
          {SHEET.map((entry) => (
            <div key={entry.id} style={{width: '18%', textAlign: 'center'}}>
              {entry.label}
            </div>
          ))}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
