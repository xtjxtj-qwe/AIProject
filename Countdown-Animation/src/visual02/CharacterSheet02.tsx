import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {useLayoutEffect, useRef} from 'react';
import {createSheetEngine, type SheetEngine, type SheetShot} from './chars/sheet';

export type CharacterSheet02Props = {
  readonly angle?: number;
  readonly shot?: SheetShot;
  readonly pose?: 'stand' | 'perf';
};

/**
 * 人物核对合成：只用于出图（转面 / 近中远景 / 动作演示），不参与成片。
 * 与 CountdownVisual02 共用同一套人物模型与材质，不另建资产。
 */
export const CharacterSheet02 = ({angle = 0, shot = 'mid', pose = 'stand'}: CharacterSheet02Props) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<SheetEngine | null>(null);

  useLayoutEffect(() => {
    if (!canvasRef.current) return undefined;
    const engine = createSheetEngine(canvasRef.current, width, height, {angle, shot, pose});
    engineRef.current = engine;
    engine.renderFrame(0);
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [width, height, angle, shot, pose]);

  useLayoutEffect(() => {
    engineRef.current?.renderFrame(frame);
  }, [frame]);

  return (
    <AbsoluteFill style={{backgroundColor: '#0b1014'}}>
      <canvas ref={canvasRef} width={width} height={height} style={{width: '100%', height: '100%', display: 'block'}} />
    </AbsoluteFill>
  );
};

