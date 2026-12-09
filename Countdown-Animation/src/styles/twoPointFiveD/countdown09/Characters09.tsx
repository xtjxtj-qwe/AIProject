import {DoubleSide} from 'three';
import {CinematicFigure} from '../CinematicFigure';
import {getCharacterAsset} from '../../../characters/types';
import {actorAt09, targetLean09} from './blocking09';
import {CROWD09, type CrowdAgent09} from './crowd09';
import {clerkMotion09, crowdMotion09, protagonistMotion09, targetFrozenMotion09, targetMotion09} from './motion09';
import {CINEMA} from '../theme';

const PALETTE: Record<CrowdAgent09['palette'], {top: string; bottom: string}> = {
  warm: {top: '#7c5847', bottom: '#3a302b'},
  cool: {top: '#445967', bottom: '#283138'},
  dark: {top: '#30363c', bottom: '#20262b'},
  light: {top: '#747b7e', bottom: '#3e4448'},
};

const PROTAGONIST_ASSET = getCharacterAsset('protagonist');
const TARGET_ASSET = getCharacterAsset('target');
const CLERK_ASSET = getCharacterAsset('extra-a');

export const Protagonist09 = ({frame}: {frame: number}) => {
  const pose = actorAt09('protagonist', frame);
  return (
    <CinematicFigure
      asset={PROTAGONIST_ASSET}
      motion={protagonistMotion09(frame)}
      position={[pose.x, 0, pose.z]}
      yaw={pose.yaw}
      scale={PROTAGONIST_ASSET.height / 1.75}
      colors={{top: CINEMA.protagonistCoat, bottom: '#20262c'}}
      name="protagonist-09"
    />
  );
};

export const Target09 = ({frame}: {frame: number}) => {
  if (frame < 1500) return null;
  const pose = actorAt09('target', frame);
  const lean = targetLean09(frame);
  const motion = frame >= 3240 ? targetFrozenMotion09() : targetMotion09(frame);
  return (
    <group position={[pose.x, 0, pose.z]} rotation={[0, pose.yaw, 0]} name="target-rig-09">
      <group rotation={[lean, 0, 0]} name="target-lean-09">
        <CinematicFigure
          asset={TARGET_ASSET}
          motion={motion}
          position={[0, 0, 0]}
          yaw={0}
          scale={TARGET_ASSET.height / 1.75}
          colors={{top: CINEMA.targetCoat, bottom: '#3d302b'}}
          name="target-09"
        />
        {frame < 3060 ? (
          <mesh position={[0.24, 1.0, 0.2]} rotation={[0, 0.4, -0.08]} name="target-phone">
            <boxGeometry args={[0.075, 0.015, 0.145]} />
            <meshStandardMaterial color="#151c20" metalness={0.4} roughness={0.32} />
            <mesh position={[0, 0.009, 0]}>
              <planeGeometry args={[0.062, 0.128]} />
              <meshStandardMaterial color="#b9e6d2" emissive="#72c9a8" emissiveIntensity={1.3} />
            </mesh>
          </mesh>
        ) : null}
      </group>
    </group>
  );
};

const Silhouette09 = ({agent}: {agent: CrowdAgent09}) => {
  const palette = PALETTE[agent.palette];
  const scale = agent.height / 1.75;
  return (
    <group position={[agent.x, 0, agent.z]} rotation={[0, agent.yaw, 0]} scale={scale} name={`silhouette-${agent.id}`}>
      <mesh position={[0, 0.9, 0]} castShadow>
        <capsuleGeometry args={[0.2 * agent.build, 0.9, 4, 8]} />
        <meshStandardMaterial color={palette.top} roughness={0.95} />
      </mesh>
      <mesh position={[0, 1.55, 0]} castShadow>
        <sphereGeometry args={[0.16, 12, 10]} />
        <meshStandardMaterial color="#8b7060" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.7, 0]} rotation={[0, 0, 0]} scale={[1.02, 0.6, 1.02]}>
        <sphereGeometry args={[0.165, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
        <meshStandardMaterial color="#2a2522" roughness={0.98} side={DoubleSide} />
      </mesh>
      <mesh position={[0, 0.4, 0.02]} castShadow>
        <boxGeometry args={[0.16, 0.62, 0.16]} />
        <meshStandardMaterial color={palette.bottom} roughness={0.95} />
      </mesh>
    </group>
  );
};

export const Crowd09 = ({frame, mode = 'full'}: {frame: number; mode?: 'full' | 'sparse' | 'none'}) => {
  if (mode === 'none') return null;
  const agents = mode === 'sparse' ? CROWD09.filter((agent) => agent.z < 3.4) : CROWD09;
  return (
    <group name="crowd-09">
      {agents.map((agent, index) =>
        index < 9 ? (
          <CinematicFigure
            key={agent.id}
            asset={getCharacterAsset(agent.archetype)}
            motion={crowdMotion09(agent, frame)}
            position={[agent.x, 0, agent.z]}
            yaw={agent.yaw}
            scale={agent.height / 1.75}
            colors={PALETTE[agent.palette]}
            name={`crowd-${agent.id}`}
          />
        ) : (
          <Silhouette09 key={agent.id} agent={agent} />
        ),
      )}
    </group>
  );
};

export const Clerk09 = ({frame}: {frame: number}) => (
  <CinematicFigure
    asset={CLERK_ASSET}
    motion={clerkMotion09(frame)}
    position={[13.5, 0, -0.4]}
    yaw={-Math.PI / 2}
    scale={1.62 / 1.75}
    colors={{top: '#5f6f58', bottom: '#2c312c'}}
    name="clerk-09"
  />
);
