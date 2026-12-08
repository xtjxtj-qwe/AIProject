import {useMemo} from 'react';
import {DoubleSide} from 'three';
import {BIRDS} from '../../data/crowd';
import {worldFrame} from '../../lib/freeze';
import {FPS} from '../../lib/timeline';

/**
 * 等距版环境细节：落叶、尘埃、飞鸟。
 * 全部只读 worldFrame → 330 帧后悬停在原地（时间暂停，不是消失）。
 */
const Leaves = ({frame}: {frame: number}) => {
  const t = worldFrame(frame);
  const leaves = useMemo(
    () =>
      Array.from({length: 16}, (_, index) => {
        const seed = index + 3;
        return {
          x: -6 + ((seed * 37) % 120) / 10,
          z: 8 - ((seed * 23) % 380) / 10,
          y: 0.4 + ((seed * 17) % 26) / 10,
          phase: seed * 1.7,
          size: 0.1 + ((seed * 7) % 5) / 100,
        };
      }),
    [],
  );

  return (
    <group name="iso-leaves">
      {leaves.map((leaf, index) => {
        const drift = t * 0.02 + leaf.phase;
        return (
          <mesh
            key={`leaf-${index}`}
            position={[
              leaf.x + Math.sin(drift) * 0.4,
              leaf.y + Math.sin(drift * 1.7) * 0.16,
              leaf.z + Math.cos(drift * 0.8) * 0.3,
            ]}
            rotation={[drift * 0.9, drift, drift * 0.5]}
          >
            <planeGeometry args={[leaf.size, leaf.size * 0.55]} />
            <meshStandardMaterial
              color={index % 3 === 0 ? '#8d5c34' : '#a4794a'}
              side={DoubleSide}
              roughness={0.9}
            />
          </mesh>
        );
      })}
    </group>
  );
};

const Dust = ({frame}: {frame: number}) => {
  const t = worldFrame(frame);
  const positions = useMemo(() => {
    const array = new Float32Array(48 * 3);
    for (let index = 0; index < 48; index += 1) {
      const seed = index + 11;
      array[index * 3] = -8 + ((seed * 41) % 180) / 10 + Math.sin(t * 0.016 + seed) * 0.2;
      array[index * 3 + 1] = 0.5 + ((seed * 29) % 36) / 10 + Math.sin(t * 0.011 + seed * 0.6) * 0.14;
      array[index * 3 + 2] = 6 - ((seed * 19) % 400) / 10;
    }
    return array;
  }, [t]);

  return (
    <points name="iso-dust">
      <bufferGeometry key={t}>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#e8d6bb" size={0.03} sizeAttenuation transparent opacity={0.4} depthWrite={false} />
    </points>
  );
};

const Birds = ({frame}: {frame: number}) => {
  const t = worldFrame(frame);
  return (
    <group name="iso-birds">
      {BIRDS.map((bird) => {
        const angle = bird.phase + (t / FPS) * bird.speed * Math.PI * 2 * 8;
        const x = Math.cos(angle) * bird.radius;
        const z = -20 + Math.sin(angle) * bird.radius;
        const y = bird.height + Math.sin(angle * 2) * 1.2;
        return (
          <group key={bird.id} position={[x, y, z]} rotation={[0, -angle, 0]}>
            <mesh position={[-0.17, 0, 0]} rotation={[0, 0, -0.3]}>
              <boxGeometry args={[0.44, 0.04, 0.09]} />
              <meshStandardMaterial color="#2c373f" roughness={0.9} />
            </mesh>
            <mesh position={[0.17, 0, 0]} rotation={[0, 0, 0.3]}>
              <boxGeometry args={[0.44, 0.04, 0.09]} />
              <meshStandardMaterial color="#2c373f" roughness={0.9} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

export const IsoAmbient = ({frame}: {frame: number}) => (
  <group name="iso-ambient">
    <Leaves frame={frame} />
    <Dust frame={frame} />
    <Birds frame={frame} />
  </group>
);
