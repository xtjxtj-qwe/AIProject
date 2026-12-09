import {Audio} from '@remotion/media';
import {AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {useLayoutEffect, useRef} from 'react';
import {createFilmEngine, type FilmEngine} from './engine/scene';
import {DURATION, shotAt} from './spec';

export type CountdownVisual02Props = {
  readonly audio?: boolean;
  readonly debug?: boolean;
  /** 调试：逗号分隔的层名，用于逐层排查。 */
  readonly hide?: string;
};

/**
 * COUNTDOWN-VISUAL-02：20 秒电影级视觉验证片。
 *
 * 画面全部由 Remotion 逐帧驱动 Three.js 实时渲染（自建 HDR 后期管线），
 * 不加载任何视频素材、不使用任何视频生成模型。
 */
export const CountdownVisual02 = ({audio = true, debug = false, hide = ''}: CountdownVisual02Props) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<FilmEngine | null>(null);

  useLayoutEffect(() => {
    if (!canvasRef.current) return undefined;
    const engine = createFilmEngine(canvasRef.current, width, height, {
      hide: hide ? hide.split(',').map((item) => item.trim()).filter(Boolean) : [],
    });
    engineRef.current = engine;
    engine.renderFrame(0);
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [width, height, hide]);

  useLayoutEffect(() => {
    engineRef.current?.renderFrame(frame);
  }, [frame]);

  const shot = shotAt(frame);

  return (
    <AbsoluteFill style={{backgroundColor: '#05080b'}}>
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        style={{width: '100%', height: '100%', display: 'block'}}
      />
      {debug ? (
        <div
          style={{
            position: 'absolute',
            left: 24,
            bottom: 20,
            color: '#dbe7f2',
            fontFamily: 'monospace',
            fontSize: 18,
            background: 'rgba(0,0,0,0.45)',
            padding: '6px 10px',
          }}
        >
          {`F${frame} ${(frame / 30).toFixed(2)}s ${shot.id} ${shot.title}`}
        </div>
      ) : null}
      {audio ? (
        <Audio
          name="COUNTDOWN-V2-MASTER"
          src={staticFile('audio/v2/countdown-v2-master.wav')}
          from={0}
          durationInFrames={DURATION}
          volume={1}
        />
      ) : null}
    </AbsoluteFill>
  );
};
