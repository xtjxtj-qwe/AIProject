import {AbsoluteFill} from 'remotion';

/** 轻后期：暖光带 + 冷暗角 + 一条极淡的斜切面，强调 Low Poly 的几何构成。 */
export const LowPolyAtmosphere = () => (
  <>
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        background:
          'linear-gradient(180deg, rgba(238,208,157,0.10) 0%, rgba(255,255,255,0) 26%, rgba(24,45,48,0.12) 100%)',
      }}
    />
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        clipPath: 'polygon(0 0, 32% 0, 13% 100%, 0 100%)',
        background: 'linear-gradient(180deg, rgba(255,232,186,0.07), rgba(255,255,255,0))',
      }}
    />
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        boxShadow: 'inset 0 0 190px rgba(17,35,37,0.34)',
      }}
    />
  </>
);
