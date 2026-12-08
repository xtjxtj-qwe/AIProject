import {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import {mulberry32} from '../../lib/math';
import {worldFrame} from '../../lib/freeze';
import {HUD} from './theme';

type Mote = {x: number; y: number; z: number; speed: number; size: number};
type Streak = {x: number; z: number; phase: number; length: number};

/** 环境中所有粒子读 worldFrame；330 后悬停在半空，HUD 扫描线继续走。 */
export const HudAmbient = () => {
  const frame = useCurrentFrame();
  const frozen = worldFrame(frame);
  const time = frozen / 30;
  const motes = useMemo<Mote[]>(() => {
    const rand = mulberry32(4071);
    return Array.from({length: 70}, () => ({
      x: (rand() - 0.5) * 42,
      y: rand() * 9,
      z: (rand() - 0.5) * 46 - 3,
      speed: 0.12 + rand() * 0.38,
      size: 0.012 + rand() * 0.028,
    }));
  }, []);
  const streaks = useMemo<Streak[]>(() => {
    const rand = mulberry32(8191);
    return Array.from({length: 55}, () => ({
      x: (rand() - 0.5) * 32,
      z: (rand() - 0.5) * 34 + 1,
      phase: rand(),
      length: 0.18 + rand() * 0.5,
    }));
  }, []);

  return (
    <group>
      {motes.map((mote, index) => (
        <mesh
          key={`mote-${index}`}
          position={[mote.x, (mote.y + time * mote.speed) % 9, mote.z]}
        >
          <sphereGeometry args={[mote.size, 5, 4]} />
          <meshBasicMaterial color={HUD.cyan} transparent opacity={0.34} toneMapped={false} depthWrite={false} />
        </mesh>
      ))}
      {streaks.map((streak, index) => (
        <mesh
          key={`rain-${index}`}
          position={[streak.x, 2.4 + ((streak.phase + time * 0.9) % 1) * 7, streak.z]}
          rotation={[0, 0, -0.13]}
        >
          <boxGeometry args={[0.009, streak.length, 0.009]} />
          <meshBasicMaterial color={HUD.cyanSoft} transparent opacity={0.18} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
};
