import {useMemo} from 'react';
import {DoubleSide} from 'three';
import {BIRDS} from '../../data/crowd';
import {worldFrame} from '../../lib/freeze';
import {FPS} from '../../lib/timeline';

const Rain = ({frame}: {frame: number}) => {
  const t = worldFrame(frame);
  const positions = useMemo(() => {
    const array = new Float32Array(110 * 3);
    for (let index = 0; index < 110; index += 1) {
      const seed = index + 1;
      const x = -11 + ((seed * 37) % 230) / 10;
      const z = 15 - ((seed * 53) % 700) / 10;
      const start = ((seed * 29) % 120) / 10;
      const speed = 4.8 + (seed % 5) * 0.7;
      const fall = (t / FPS) * speed;
      const y = ((((start - fall) % 13) + 13) % 13) + 0.3;
      array[index * 3] = x;
      array[index * 3 + 1] = y;
      array[index * 3 + 2] = z;
    }
    return array;
  }, [t]);

  return (
    <points name="rain">
      <bufferGeometry key={t}>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#b8ccd8" size={0.038} sizeAttenuation transparent opacity={0.46} depthWrite={false} />
    </points>
  );
};

const Dust = ({frame}: {frame: number}) => {
  const t = worldFrame(frame);
  const positions = useMemo(() => {
    const array = new Float32Array(70 * 3);
    for (let index = 0; index < 70; index += 1) {
      const seed = index + 17;
      const x = -9 + ((seed * 41) % 180) / 10;
      const z = 12 - ((seed * 23) % 520) / 10;
      const y = 0.6 + ((seed * 31) % 45) / 10;
      array[index * 3] = x + Math.sin(t * 0.018 + seed) * 0.18;
      array[index * 3 + 1] = y + Math.sin(t * 0.012 + seed * 0.7) * 0.12;
      array[index * 3 + 2] = z;
    }
    return array;
  }, [t]);

  return (
    <points name="dust">
      <bufferGeometry key={t}>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#e4cdb0" size={0.026} sizeAttenuation transparent opacity={0.4} depthWrite={false} />
    </points>
  );
};

const Leaves = ({frame}: {frame: number}) => {
  const t = worldFrame(frame);
  return (
    <group name="leaves">
      {Array.from({length: 18}, (_, index) => {
        const seed = index + 5;
        const x = -7 + ((seed * 29) % 140) / 10 + Math.sin(t * 0.02 + seed) * 0.35;
        const z = 8 - ((seed * 17) % 440) / 10;
        const y = 0.35 + ((seed * 19) % 32) / 10 + Math.sin(t * 0.014 + seed) * 0.18;
        const rotation = t * 0.03 + seed;
        return (
          <mesh key={`leaf-${index}`} position={[x, y, z]} rotation={[rotation * 0.7, rotation, rotation * 0.4]}>
            <planeGeometry args={[0.11, 0.055]} />
            <meshStandardMaterial color={index % 3 === 0 ? '#8f5d35' : '#a77b47'} side={DoubleSide} roughness={0.9} />
          </mesh>
        );
      })}
    </group>
  );
};

const Birds = ({frame}: {frame: number}) => {
  const t = worldFrame(frame);
  return (
    <group name="birds">
      {BIRDS.map((bird) => {
        const angle = bird.phase + (t / FPS) * bird.speed * Math.PI * 2 * 8;
        const x = Math.cos(angle) * bird.radius;
        const z = -18 + Math.sin(angle) * bird.radius;
        const y = bird.height + Math.sin(angle * 2) * 1.1;
        return (
          <group key={bird.id} position={[x, y, z]} rotation={[0, -angle, Math.sin(angle * 4) * 0.24]}>
            <mesh position={[-0.16, 0, 0]} rotation={[0, 0, -0.32]}>
              <boxGeometry args={[0.42, 0.035, 0.08]} />
              <meshStandardMaterial color="#303d46" roughness={0.9} />
            </mesh>
            <mesh position={[0.16, 0, 0]} rotation={[0, 0, 0.32]}>
              <boxGeometry args={[0.42, 0.035, 0.08]} />
              <meshStandardMaterial color="#303d46" roughness={0.9} />
            </mesh>
            <mesh position={[0, -0.02, -0.1]}>
              <coneGeometry args={[0.045, 0.22, 5]} />
              <meshStandardMaterial color="#26323a" roughness={0.9} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

export const AmbientLife = ({frame}: {frame: number}) => (
  <group name="ambient-life">
    <Rain frame={frame} />
    <Dust frame={frame} />
    <Leaves frame={frame} />
    <Birds frame={frame} />
  </group>
);
