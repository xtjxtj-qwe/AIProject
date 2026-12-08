import {HUD, HUD_LAYOUT} from './theme';

type Phase = 'S01' | 'S02' | 'S03' | 'S04' | 'S05';

export const phaseAt = (frame: number): Phase => {
  if (frame < 90) return 'S01';
  if (frame < 180) return 'S02';
  if (frame < 330) return 'S03';
  if (frame < 390) return 'S04';
  return 'S05';
};

export const phaseLabel = (phase: Phase): string => {
  switch (phase) {
    case 'S01':
      return 'STANDBY / CITY NOMINAL';
    case 'S02':
      return 'ANOMALY DETECTED';
    case 'S03':
      return 'TARGET LOCKED';
    case 'S04':
      return 'TEMPORAL HALT';
    case 'S05':
      return 'FOCUS TRANSFER';
  }
};

export const phaseColor = (phase: Phase): string => {
  if (phase === 'S03') return HUD.amber;
  if (phase === 'S04') return HUD.red;
  if (phase === 'S05') return HUD.cyan;
  return HUD.cyanSoft;
};

const Corner = ({x, y, sx, sy, size = 30, color = HUD.cyan}: {x: number; y: number; sx: number; sy: number; size?: number; color?: string}) => (
  <path
    d={`M ${x} ${y + sy * size} L ${x} ${y} L ${x + sx * size} ${y}`}
    fill="none"
    stroke={color}
    strokeWidth={1.4}
    opacity={0.68}
  />
);

const Waveform = ({frame, x, y, width, height}: {frame: number; x: number; y: number; width: number; height: number}) => {
  const bars = 26;
  return (
    <g opacity={0.55}>
      {Array.from({length: bars}, (_, index) => {
        const phase = index * 0.74 + frame * 0.09;
        const level = 0.12 + Math.abs(Math.sin(phase) * 0.5 + Math.sin(phase * 1.9) * 0.24);
        const barH = Math.max(2, level * height);
        return (
          <rect
            key={index}
            x={x + index * (width / bars)}
            y={y + height - barH}
            width={2}
            height={barH}
            fill={index % 7 === 0 ? HUD.amber : HUD.cyan}
            opacity={0.75}
          />
        );
      })}
    </g>
  );
};

export const HudChrome = ({frame}: {frame: number}) => {
  const phase = phaseAt(frame);
  const color = phaseColor(phase);
  const clock = `T+ ${(frame / 30).toFixed(3).padStart(6, '0')}`;
  const s01Dim = phase === 'S01' ? 0.54 : 1;
  return (
    <svg width={HUD_LAYOUT.width} height={HUD_LAYOUT.height} viewBox={`0 0 ${HUD_LAYOUT.width} ${HUD_LAYOUT.height}`} style={{position: 'absolute', inset: 0}}>
      <g opacity={s01Dim}>
        <Corner x={30} y={26} sx={1} sy={1} />
        <Corner x={1890} y={26} sx={-1} sy={1} />
        <Corner x={30} y={1054} sx={1} sy={-1} />
        <Corner x={1890} y={1054} sx={-1} sy={-1} />

        <line x1={30} y1={88} x2={1890} y2={88} stroke={HUD.cyan} strokeWidth={1} opacity={0.22} />
        <line x1={30} y1={992} x2={1890} y2={992} stroke={HUD.cyan} strokeWidth={1} opacity={0.14} />

        <text x={54} y={56} fill={HUD.white} fontFamily={HUD.fontMono} fontSize={22} letterSpacing={4} opacity={0.94}>
          ORBIS <tspan fill={HUD.cyan}>//</tspan> CITY SENSE
        </text>
        <text x={54} y={76} fill={HUD.muted} fontFamily={HUD.fontMono} fontSize={11} letterSpacing={2}>
          PERCEPTION GRID 07 · PUBLIC NODE / 192.168.07.31
        </text>

        <g transform="translate(800 34)">
          <rect x={0} y={0} width={320} height={36} fill="rgba(2,16,24,0.72)" stroke={color} strokeWidth={1} opacity={0.92} />
          <path d="M 0 0 L 12 0 L 0 12 Z" fill={color} opacity={0.8} />
          <circle cx={22} cy={18} r={3.2} fill={color} opacity={0.95} />
          <text x={36} y={23} fill={color} fontFamily={HUD.fontMono} fontSize={13} letterSpacing={2.4}>
            {phaseLabel(phase)}
          </text>
        </g>

        <text x={1724} y={52} textAnchor="end" fill={HUD.white} fontFamily={HUD.fontMono} fontSize={18} letterSpacing={1.5}>
          {clock}
        </text>
        <text x={1724} y={74} textAnchor="end" fill={HUD.muted} fontFamily={HUD.fontMono} fontSize={11} letterSpacing={1.4}>
          FRAME {String(frame).padStart(3, '0')} / 449 · 30.000 FPS
        </text>

        <text x={54} y={1026} fill={HUD.muted} fontFamily={HUD.fontMono} fontSize={10} letterSpacing={1.2}>
          AUDIO // MASTER 48K · SYNC LOCK
        </text>
        <Waveform frame={frame} x={250} y={1008} width={260} height={20} />
        <text x={1866} y={1026} textAnchor="end" fill={HUD.muted} fontFamily={HUD.fontMono} fontSize={10} letterSpacing={1.2}>
          VISUAL-04 · HUD / FUTURE INTERFACE · 450F
        </text>

        {/* 两侧刻度：只做空间定位，不抢主体 */}
        {Array.from({length: 15}, (_, index) => (
          <g key={`left-tick-${index}`}>
            <line x1={34} y1={150 + index * 48} x2={42 + (index % 4) * 6} y2={150 + index * 48} stroke={HUD.cyan} strokeWidth={1} opacity={0.2} />
            <line x1={1886} y1={150 + index * 48} x2={1878 - (index % 4) * 6} y2={150 + index * 48} stroke={HUD.cyan} strokeWidth={1} opacity={0.2} />
          </g>
        ))}
      </g>
    </svg>
  );
};
