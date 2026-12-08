import {anchorPos, protagonistAnchor, targetAnchor} from './hudData';
import {projectHudPoint, sampleHudCamera} from './camera';
import {HUD, HUD_LAYOUT, clamp01} from './theme';
import {phaseAt} from './HudChrome';

const scanYFor = (frame: number): number => {
  const phase = phaseAt(frame);
  if (phase === 'S01') return 690 - (frame / 90) * 170;
  if (phase === 'S02') return 174 + ((frame - 90) / 90) * 720;
  if (phase === 'S03') return 782 - ((frame - 180) / 150) * 410;
  if (phase === 'S04') return 352 + ((frame - 330) % 26) * 5.4;
  return 614 - ((frame - 390) / 60) * 250;
};

const Grid = () => (
  <g opacity={0.22}>
    {Array.from({length: 19}, (_, index) => {
      const bottomX = -80 + index * 112;
      return <line key={`v-${index}`} x1={960 + (bottomX - 960) * 0.06} y1={596} x2={bottomX} y2={1080} stroke={HUD.cyan} strokeWidth={0.8} opacity={index % 3 === 0 ? 0.8 : 0.36} />;
    })}
    {[0, 1, 2, 3, 4, 5].map((index) => {
      const t = index / 6;
      const y = 596 + Math.pow(t, 1.75) * 484;
      return <line key={`h-${index}`} x1={0} y1={y} x2={1920} y2={y} stroke={HUD.cyan} strokeWidth={0.7} opacity={0.28 + t * 0.24} />;
    })}
  </g>
);

const ScanLine = ({frame}: {frame: number}) => {
  const y = scanYFor(frame);
  const phase = phaseAt(frame);
  const color = phase === 'S03' ? HUD.amber : phase === 'S04' ? HUD.red : HUD.cyan;
  return (
    <g>
      <defs>
        <linearGradient id="hud-sweep-line" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={color} stopOpacity="0" />
          <stop offset="22%" stopColor={color} stopOpacity="0.34" />
          <stop offset="50%" stopColor={color} stopOpacity="0.84" />
          <stop offset="78%" stopColor={color} stopOpacity="0.34" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x={0} y={y} width={1920} height={1.3} fill="url(#hud-sweep-line)" opacity={0.85} />
      <rect x={0} y={y + 1.3} width={1920} height={5} fill={color} opacity={0.035} />
      <text x={1566} y={y - 8} textAnchor="end" fill={color} fontFamily={HUD.fontMono} fontSize={8} letterSpacing={1.2} opacity={0.72}>
        SWEEP {Math.round(y).toString().padStart(4, '0')}
      </text>
      <text x={1566} y={y + 16} textAnchor="end" fill={HUD.dim} fontFamily={HUD.fontMono} fontSize={7} letterSpacing={0.9}>
        {phase === 'S04' ? 'WORLD FROZEN / SCAN ACTIVE' : 'FIELD SAMPLE / 04.2ms'}
      </text>
    </g>
  );
};

const FreezeMark = ({frame}: {frame: number}) => {
  if (frame < 330 || frame > 352) return null;
  const opacity = frame < 342 ? 1 : 1 - clamp01((frame - 342) / 10);
  return (
    <g opacity={opacity * 0.72}>
      <line x1={0} y1={236} x2={1920} y2={236} stroke={HUD.red} strokeWidth={1} opacity={0.42} />
      <line x1={0} y1={868} x2={1920} y2={868} stroke={HUD.red} strokeWidth={1} opacity={0.32} />
      <text x={96} y={226} fill={HUD.red} fontFamily={HUD.fontMono} fontSize={9} letterSpacing={2}>
        NON-PROTAGONIST FIELD / 0.000
      </text>
      <text x={1824} y={226} textAnchor="end" fill={HUD.red} fontFamily={HUD.fontMono} fontSize={9} letterSpacing={2}>
        WORLD CLOCK LOCKED
      </text>
    </g>
  );
};

const FocusTransfer = ({frame}: {frame: number}) => {
  if (frame < 388 || frame > 428) return null;
  const pose = sampleHudCamera(frame);
  const source = projectHudPoint(anchorPos(targetAnchor), pose, HUD_LAYOUT.width, HUD_LAYOUT.height);
  const dest = projectHudPoint(anchorPos(protagonistAnchor), pose, HUD_LAYOUT.width, HUD_LAYOUT.height);
  if (!source.visible || !dest.visible) return null;
  const progress = clamp01((frame - 390) / 24);
  const x = source.x + (dest.x - source.x) * progress;
  const y = source.y + (dest.y - source.y) * progress;
  const opacity = frame < 420 ? 0.8 : 0.8 - clamp01((frame - 420) / 8) * 0.6;
  return (
    <g opacity={opacity}>
      <path
        d={`M ${source.x} ${source.y} C ${source.x + 110} ${source.y - 100}, ${dest.x - 110} ${dest.y - 80}, ${dest.x} ${dest.y}`}
        fill="none"
        stroke={HUD.cyan}
        strokeWidth={1.2}
        strokeDasharray="5 7"
        opacity={0.42}
      />
      <circle cx={x} cy={y} r={4} fill={HUD.cyan} />
      <circle cx={x} cy={y} r={11} fill="none" stroke={HUD.cyan} strokeWidth={0.8} opacity={0.45} />
      <text x={x + 18} y={y - 14} fill={HUD.cyan} fontFamily={HUD.fontMono} fontSize={9} letterSpacing={1.2}>
        REACQUIRE 001
      </text>
      <text x={source.x - 12} y={source.y + 22} fill={HUD.red} fontFamily={HUD.fontMono} fontSize={8} letterSpacing={1} opacity={0.8}>
        SOURCE LOST
      </text>
    </g>
  );
};

/** 扫描线、透视地网与 S05 目标转移反馈；全部是界面运动，不影响已冻结的世界。 */
export const HudScan = ({frame}: {frame: number}) => {
  return (
    <svg width={HUD_LAYOUT.width} height={HUD_LAYOUT.height} viewBox={`0 0 ${HUD_LAYOUT.width} ${HUD_LAYOUT.height}`} style={{position: 'absolute', inset: 0}}>
      <Grid />
      <ScanLine frame={frame} />
      <FocusTransfer frame={frame} />
      <FreezeMark frame={frame} />
    </svg>
  );
};
