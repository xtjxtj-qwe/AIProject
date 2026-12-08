import {AbsoluteFill} from 'remotion';

/** 轻后期：暖边、暗角、顶部空气感；不做景深/体积光等重型处理。 */
export const CartoonAtmosphere = () => (
  <>
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        background: 'linear-gradient(180deg, rgba(255,224,174,0.12) 0%, rgba(255,255,255,0) 24%, rgba(55,87,92,0.06) 100%)',
      }}
    />
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        boxShadow: 'inset 0 0 180px rgba(39,39,44,0.28)',
      }}
    />
  </>
);
