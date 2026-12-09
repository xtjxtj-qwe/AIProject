/**
 * CHARACTER-03 角色验证样本（Remotion 合成入口）。
 *
 *  - Character03Sheet：静帧核对，props angle(0/45/90/180) × shot(near/mid/far/close)；
 *  - Character03Action：动作验证视频，0–179 帧，走路 → 转身 → 停步微笑。
 *
 * 与 CHARACTER-02 工程完全隔离：不引用 visual02 任何模块，不修改其成果。
 */

import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {useLayoutEffect, useRef} from 'react';
import {createCharacter03Engine, type C3Shot, type Character03Engine} from './engine';

export interface Character03Props {
  angle?: number;
  shot?: C3Shot;
}

export const Character03 = ({angle = 0, shot = 'mid'}: Character03Props) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<Character03Engine | null>(null);

  useLayoutEffect(() => {
    if (!canvasRef.current) return undefined;
    const engine = createCharacter03Engine(canvasRef.current, width, height, {angle, shot});
    engineRef.current = engine;
    engine.renderFrame(0);
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [width, height, angle, shot]);

  useLayoutEffect(() => {
    engineRef.current?.renderFrame(frame);
  }, [frame]);

  return (
    <AbsoluteFill style={{backgroundColor: '#101418'}}>
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        style={{width: '100%', height: '100%', display: 'block'}}
      />
    </AbsoluteFill>
  );
};

/** 动作验证合成：侧视，180 帧。 */
export const Character03Action = () => <Character03 angle={90} shot="mid" />;
