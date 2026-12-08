import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {HUD} from './theme';

/** CSS/渐变后期：只做暗角、冷色分层和细扫描线，不覆盖人物识别。 */
export const HudBackdrop = () => {
  const frame = useCurrentFrame();
  const drift = (frame * 0.55) % 6;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at 50% 42%, rgba(12, 75, 93, 0.20) 0%, rgba(3, 17, 26, 0.04) 42%, rgba(0, 4, 8, 0.42) 100%)',
          mixBlendMode: 'screen',
        }}
      />
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(0, 8, 14, 0.35) 0%, rgba(0, 4, 8, 0) 32%, rgba(0, 4, 8, 0.08) 68%, rgba(0, 5, 9, 0.72) 100%)',
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(97, 244, 255, 0.065) 0px, rgba(97, 244, 255, 0.065) 1px, transparent 1px, transparent 4px)',
          opacity: 0.55,
          transform: `translateY(${drift}px)`,
        }}
      />
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.16) 70%, rgba(0,0,0,0.64) 100%)',
        }}
      />
      <AbsoluteFill
        style={{
          boxShadow: `inset 0 0 160px 20px ${HUD.void}`,
          border: '1px solid rgba(97, 244, 255, 0.06)',
        }}
      />
    </AbsoluteFill>
  );
};
