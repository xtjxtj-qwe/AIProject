import {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {createGrainDataUrl} from './textures';

/**
 * 等距版后期只做两件事：压边（暗角）与固定种子颗粒。
 * 不做调色 LUT、不做景深、不做体积光——风格差异必须来自投影与空间组织，而不是滤镜。
 */
export const IsoAtmosphere = () => {
  const grain = useMemo(createGrainDataUrl, []);

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at 50% 46%, rgba(6, 10, 13, 0) 42%, rgba(4, 8, 11, 0.24) 74%, rgba(2, 5, 7, 0.62) 100%)',
        }}
      />
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(to bottom, rgba(9, 14, 18, 0.22) 0%, rgba(9, 14, 18, 0) 18%, rgba(9, 14, 18, 0) 78%, rgba(4, 7, 10, 0.3) 100%)',
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage: `url(${grain})`,
          backgroundRepeat: 'repeat',
          backgroundSize: '128px 128px',
          opacity: 0.2,
          mixBlendMode: 'overlay',
        }}
      />
    </AbsoluteFill>
  );
};
