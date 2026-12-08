import {AbsoluteFill} from 'remotion';
import {isFrozen} from '../lib/freeze';
import {shotIdAt, timecode} from '../lib/timeline';

/** 调试叠层：默认关闭，静帧验收时用 --props={"debug":true} 打开。 */
export const DebugOverlay = ({frame}: {frame: number}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <div
      style={{
        position: 'absolute',
        top: 24,
        left: 28,
        fontFamily: 'ui-monospace, Menlo, Consolas, monospace',
        fontSize: 20,
        lineHeight: 1.5,
        color: '#69f0ae',
        background: 'rgba(0,0,0,0.55)',
        padding: '6px 10px',
        borderRadius: 4,
      }}
    >
      {`${shotIdAt(frame)}  f${String(frame).padStart(3, '0')}  ${timecode(frame)}  ${
        isFrozen(frame) ? 'FROZEN' : 'LIVE'
      }`}
    </div>
  </AbsoluteFill>
);
