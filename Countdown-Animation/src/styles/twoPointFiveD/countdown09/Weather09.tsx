import {useMemo} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

const RAIN_COUNT = 150;

const Rain09 = ({frame}: {frame: number}) => {
  const t = Math.min(frame, 3240);
  const positions = useMemo(() => {
    const array = new Float32Array(RAIN_COUNT * 3);
    for (let index = 0; index < RAIN_COUNT; index += 1) {
      const seed = index + 1;
      const x = -12 + ((seed * 37) % 250) / 10;
      const z = 16 - ((seed * 53) % 720) / 10;
      const start = ((seed * 29) % 120) / 10;
      const speed = 4.8 + (seed % 5) * 0.7;
      const fall = (t / 30) * speed;
      const y = ((((start - fall) % 13) + 13) % 13) + 0.25;
      array[index * 3] = x;
      array[index * 3 + 1] = y;
      array[index * 3 + 2] = z;
    }
    return array;
  }, [t]);

  return (
    <points name="rain-09">
      <bufferGeometry key={t}>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#c4d7e2" size={0.042} sizeAttenuation transparent opacity={0.5} depthWrite={false} />
    </points>
  );
};

const Mist09 = ({frame}: {frame: number}) => {
  const t = Math.min(frame, 3240);
  return (
    <group name="mist-09">
      {Array.from({length: 9}, (_, index) => {
        const z = 10 - index * 7.5;
        const x = Math.sin(index * 1.7 + t * 0.004) * 2.2;
        return (
          <mesh key={`mist-${index}`} position={[x, 1.2 + (index % 3) * 0.5, z]} rotation={[0, 0, 0]}>
            <planeGeometry args={[13, 2.6]} />
            <meshBasicMaterial color="#9fb1ba" transparent opacity={0.035} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

export const Weather09 = ({frame}: {frame: number}) => (
  <group name="weather-09">
    <Rain09 frame={frame} />
    <Mist09 frame={frame} />
  </group>
);

export const FreezeVignette = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const impact = interpolate(frame, [3240, 3241, 3246], [0, 0.72, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const ending = interpolate(frame, [5370, 5394, 5400], [0, 0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill
        style={{
          opacity: impact,
          background: `radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 18%, rgba(0,0,0,0.55) 72%, rgba(0,0,0,0.9) 100%)`,
        }}
      />
      <AbsoluteFill style={{opacity: ending, backgroundColor: '#000'}} />
      {/* 轻微暗角；不做白闪、不做色差，归零的视觉是“安静”。 */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 42%, rgba(2,5,8,0.20) 78%, rgba(1,3,5,0.52) 100%)`,
          width,
          height,
        }}
      />
    </AbsoluteFill>
  );
};
