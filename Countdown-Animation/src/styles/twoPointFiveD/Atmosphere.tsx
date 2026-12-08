import {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {createGrainDataUrl} from './textures';

/**
 * 画面后期只做“胶片级”的非常轻的一层：
 * 暖冷分离、暗角、轻雾与固定种子颗粒。
 * 不用任何视频生成/滤镜模型，也不改变音频或帧边界。
 */
export const Atmosphere = () => {
  const grain = useMemo(createGrainDataUrl, []);

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(112deg, rgba(255, 201, 142, 0.10) 0%, rgba(255, 201, 142, 0.02) 28%, rgba(9, 19, 28, 0.00) 55%, rgba(70, 116, 145, 0.08) 100%)',
          mixBlendMode: 'soft-light',
        }}
      />
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at 50% 42%, rgba(8, 14, 19, 0) 35%, rgba(5, 10, 14, 0.17) 67%, rgba(2, 6, 9, 0.62) 100%)',
        }}
      />
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(to bottom, rgba(8, 15, 21, 0.18) 0%, rgba(8, 15, 21, 0) 22%, rgba(8, 15, 21, 0) 72%, rgba(4, 8, 11, 0.26) 100%)',
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage: `url(${grain})`,
          backgroundRepeat: 'repeat',
          backgroundSize: '128px 128px',
          opacity: 0.22,
          mixBlendMode: 'overlay',
        }}
      />
    </AbsoluteFill>
  );
};
