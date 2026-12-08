import {anchorValue, targetAnchor} from './hudData';
import {HUD, HUD_LAYOUT, clamp01} from './theme';
import {phaseAt, phaseColor, phaseLabel} from './HudChrome';

const chamfer = (x: number, y: number, w: number, h: number, c: number): string =>
  `M ${x + c} ${y} L ${x + w - c} ${y} L ${x + w} ${y + c} L ${x + w} ${y + h - c} L ${x + w - c} ${y + h} L ${x + c} ${y + h} L ${x} ${y + h - c} L ${x} ${y + c} Z`;

const DataRow = ({
  x,
  y,
  label,
  value,
  color = HUD.white,
  width = 186,
  opacity = 1,
}: {
  x: number;
  y: number;
  label: string;
  value: string;
  color?: string;
  width?: number;
  opacity?: number;
}) => (
  <g opacity={opacity}>
    <text x={x} y={y} fill={HUD.muted} fontFamily={HUD.fontMono} fontSize={9} letterSpacing={1.3}>
      {label}
    </text>
    <text x={x + width} y={y} textAnchor="end" fill={color} fontFamily={HUD.fontMono} fontSize={11} letterSpacing={0.8}>
      {value}
    </text>
  </g>
);

const Bar = ({x, y, width, value, color}: {x: number; y: number; width: number; value: number; color: string}) => (
  <g>
    <rect x={x} y={y} width={width} height={3} fill="rgba(97,244,255,0.12)" />
    <rect x={x} y={y} width={width * clamp01(value)} height={3} fill={color} opacity={0.9} />
    {Array.from({length: 10}, (_, index) => (
      <line key={index} x1={x + (width / 10) * index} y1={y} x2={x + (width / 10) * index} y2={y + 3} stroke={HUD.void} strokeWidth={1.5} opacity={0.65} />
    ))}
  </g>
);

const Radar = ({frame, x, y, color}: {frame: number; x: number; y: number; color: string}) => {
  const angle = (frame * 2.1) % 360;
  const r = 72;
  return (
    <g transform={`translate(${x} ${y})`} opacity={0.9}>
      <circle r={r} fill="none" stroke={color} strokeWidth={1} opacity={0.34} />
      <circle r={r * 0.66} fill="none" stroke={color} strokeWidth={0.8} opacity={0.22} strokeDasharray="2 5" />
      <circle r={r * 0.33} fill="none" stroke={color} strokeWidth={0.8} opacity={0.18} />
      <line x1={-r} y1={0} x2={r} y2={0} stroke={color} strokeWidth={0.7} opacity={0.22} />
      <line x1={0} y1={-r} x2={0} y2={r} stroke={color} strokeWidth={0.7} opacity={0.22} />
      <g transform={`rotate(${angle})`}>
        <path d={`M 0 0 L ${r} 0`} stroke={color} strokeWidth={1.3} opacity={0.7} />
        <path d={`M 0 0 L ${r * 0.42} 0`} stroke={color} strokeWidth={5} opacity={0.08} />
      </g>
      {[0, 72, 144, 216, 288].map((tick) => (
        <circle
          key={tick}
          cx={Math.cos(((tick + 24) * Math.PI) / 180) * r * 0.74}
          cy={Math.sin(((tick + 24) * Math.PI) / 180) * r * 0.74}
          r={1.5}
          fill={color}
          opacity={0.65}
        />
      ))}
    </g>
  );
};

const LeftPanel = ({frame}: {frame: number}) => {
  const phase = phaseAt(frame);
  const x = HUD_LAYOUT.leftPanelX;
  const y = 154;
  const w = HUD_LAYOUT.panelW;
  const h = phase === 'S01' ? 188 : 332;
  const color = phaseColor(phase);
  const dim = phase === 'S01' ? 0.62 : 1;
  const targetValue = anchorValue(targetAnchor, frame);
  return (
    <g opacity={dim}>
      <path d={chamfer(x, y, w, h, 12)} fill={HUD.panel} stroke={HUD.line} strokeWidth={1} />
      <path d={`M ${x + 14} ${y + 1} L ${x + w - 44} ${y + 1}`} stroke={color} strokeWidth={2.2} opacity={0.85} />
      <text x={x + 16} y={y + 28} fill={color} fontFamily={HUD.fontMono} fontSize={11} letterSpacing={2}>
        {phase === 'S01' ? 'SYSTEM IDLE' : phase === 'S02' ? 'ANOMALY CLUSTER' : phase === 'S03' ? 'SUBJECT DOSSIER' : phase === 'S04' ? 'TEMPORAL HALT' : 'FOCUS TRANSFER'}
      </text>
      <text x={x + 16} y={y + 46} fill={HUD.muted} fontFamily={HUD.fontMono} fontSize={8} letterSpacing={1.1}>
        {phase === 'S01' ? 'PASSIVE / NO TARGETS' : phase === 'S02' ? '3 UNRESOLVED SIGNATURES' : phase === 'S03' ? 'LOCK / BIOMETRIC MATCH' : phase === 'S04' ? 'WORLD FIELD / FROZEN' : 'SOURCE LOST / REACQUIRE'}
      </text>
      <line x1={x + 16} y1={y + 58} x2={x + w - 16} y2={y + 58} stroke={HUD.lineDim} strokeWidth={1} />

      {phase === 'S01' ? (
        <>
          <DataRow x={x + 16} y={y + 84} label="CITY GRID" value="NOMINAL" color={HUD.cyan} width={w - 32} />
          <DataRow x={x + 16} y={y + 106} label="LIFETIME FIELD" value="DORMANT" color={HUD.muted} width={w - 32} />
          <Bar x={x + 16} y={y + 124} width={w - 32} value={0.18} color={HUD.cyanSoft} />
          <text x={x + 16} y={y + 158} fill={HUD.dim} fontFamily={HUD.fontMono} fontSize={8} letterSpacing={0.8}>
            NO ANOMALY IN SECTOR 07
          </text>
        </>
      ) : null}

      {phase === 'S02' ? (
        <>
          <DataRow x={x + 16} y={y + 84} label="SIGNATURES" value="03" color={HUD.cyan} width={w - 32} />
          <DataRow x={x + 16} y={y + 108} label="CONFIDENCE" value="87.1%" color={HUD.cyan} width={w - 32} />
          <DataRow x={x + 16} y={y + 132} label="FIELD DRIFT" value="+0.042" color={HUD.muted} width={w - 32} />
          <Bar x={x + 16} y={y + 150} width={w - 32} value={0.71} color={HUD.cyanSoft} />
          {['A / -6.20, 01.20', 'B / +3.40, -1.60', 'C / +8.10, +0.60'].map((row, index) => (
            <text key={row} x={x + 16} y={y + 186 + index * 22} fill={index === 0 ? HUD.cyan : HUD.muted} fontFamily={HUD.fontMono} fontSize={9} letterSpacing={0.8}>
              {row}
            </text>
          ))}
          <text x={x + 16} y={y + 268} fill={HUD.dim} fontFamily={HUD.fontMono} fontSize={8} letterSpacing={0.9}>
            TRIANGULATING LIFETIME FIELD
          </text>
        </>
      ) : null}

      {phase === 'S03' ? (
        <>
          <text x={x + 16} y={y + 84} fill={HUD.white} fontFamily={HUD.fontMono} fontSize={19} letterSpacing={1}>
            SUBJECT <tspan fill={HUD.amber}>018</tspan>
          </text>
          <text x={x + 16} y={y + 102} fill={HUD.muted} fontFamily={HUD.fontMono} fontSize={9} letterSpacing={1}>
            FEMALE / ADULT / UNREGISTERED
          </text>
          <DataRow x={x + 16} y={y + 128} label="WORLD POS" value="-1.76 / 0.00" width={w - 32} />
          <DataRow x={x + 16} y={y + 150} label="BIO SIGNAL" value="98.4%" color={HUD.amber} width={w - 32} />
          <DataRow x={x + 16} y={y + 172} label="LIFETIME" value={targetValue} color={frame >= 330 ? HUD.red : HUD.amber} width={w - 32} />
          <Bar x={x + 16} y={y + 190} width={w - 32} value={Math.max(0, 1 - (frame - 180) / 150)} color={HUD.amber} />
          <text x={x + 16} y={y + 218} fill={HUD.muted} fontFamily={HUD.fontMono} fontSize={8} letterSpacing={1}>
            TRACK VECTOR / LOCKED
          </text>
          <text x={x + 16} y={y + 238} fill={HUD.dim} fontFamily={HUD.fontMono} fontSize={8} letterSpacing={0.7}>
            BEARING 341.2° · RANGE 5.1m
          </text>
          <text x={x + 16} y={y + 258} fill={HUD.dim} fontFamily={HUD.fontMono} fontSize={8} letterSpacing={0.7}>
            GAIT 1.40Hz · FACE 0.87
          </text>
        </>
      ) : null}

      {phase === 'S04' ? (
        <>
          <text x={x + 16} y={y + 84} fill={HUD.red} fontFamily={HUD.fontMono} fontSize={19} letterSpacing={1.2}>
            FIELD HALT
          </text>
          <text x={x + 16} y={y + 102} fill={HUD.muted} fontFamily={HUD.fontMono} fontSize={9} letterSpacing={1}>
            NON-PROTAGONIST MOTION = 0
          </text>
          <DataRow x={x + 16} y={y + 130} label="WORLD CLOCK" value="LOCKED" color={HUD.red} width={w - 32} />
          <DataRow x={x + 16} y={y + 152} label="SUBJECT 018" value="EXPIRED" color={HUD.red} width={w - 32} />
          <DataRow x={x + 16} y={y + 174} label="HUD ENGINE" value="ACTIVE" color={HUD.cyan} width={w - 32} />
          <Bar x={x + 16} y={y + 192} width={w - 32} value={0.04} color={HUD.red} />
          <text x={x + 16} y={y + 222} fill={HUD.dim} fontFamily={HUD.fontMono} fontSize={8} letterSpacing={0.8}>
            SCAN / TRACK / UI CLOCK REMAIN
          </text>
        </>
      ) : null}

      {phase === 'S05' ? (
        <>
          <text x={x + 16} y={y + 84} fill={HUD.cyan} fontFamily={HUD.fontMono} fontSize={19} letterSpacing={1.2}>
            FOCUS SHIFT
          </text>
          <text x={x + 16} y={y + 102} fill={HUD.muted} fontFamily={HUD.fontMono} fontSize={9} letterSpacing={1}>
            SOURCE LOST / REACQUIRE
          </text>
          <DataRow x={x + 16} y={y + 130} label="SOURCE 018" value="00:00" color={HUD.red} width={w - 32} />
          <DataRow x={x + 16} y={y + 152} label="NEW SUBJECT" value="001" color={HUD.cyan} width={w - 32} />
          <DataRow x={x + 16} y={y + 174} label="LIFETIME" value={frame >= 420 ? '00:09' : '----'} color={HUD.cyan} width={w - 32} />
          <Bar x={x + 16} y={y + 192} width={w - 32} value={frame >= 420 ? 0.92 : 0.42} color={HUD.cyan} />
          <text x={x + 16} y={y + 222} fill={HUD.dim} fontFamily={HUD.fontMono} fontSize={8} letterSpacing={0.8}>
            SUBJECT 001 / UNREGISTERED
          </text>
        </>
      ) : null}

      <text x={x + w - 16} y={y + h - 12} textAnchor="end" fill={HUD.dim} fontFamily={HUD.fontMono} fontSize={7} letterSpacing={0.8}>
        {phaseLabel(phase)}
      </text>
    </g>
  );
};

const RightPanel = ({frame}: {frame: number}) => {
  const phase = phaseAt(frame);
  const x = HUD_LAYOUT.rightPanelX;
  const y = 154;
  const w = HUD_LAYOUT.panelW;
  const h = 332;
  const color = phaseColor(phase);
  const values = [0.54, 0.72, 0.38, 0.66, 0.48, 0.81, 0.44, 0.69, 0.57, 0.76];
  return (
    <g opacity={phase === 'S01' ? 0.5 : 0.94}>
      <path d={chamfer(x, y, w, h, 12)} fill={HUD.panel} stroke={HUD.line} strokeWidth={1} />
      <path d={`M ${x + 40} ${y + 1} L ${x + w - 14} ${y + 1}`} stroke={color} strokeWidth={2.2} opacity={0.8} />
      <text x={x + 16} y={y + 28} fill={color} fontFamily={HUD.fontMono} fontSize={11} letterSpacing={2}>
        SENSOR ARRAY
      </text>
      <text x={x + 16} y={y + 46} fill={HUD.muted} fontFamily={HUD.fontMono} fontSize={8} letterSpacing={1.1}>
        NODE 07 / 360° / LIVE
      </text>
      <Radar frame={frame} x={x + w / 2} y={y + 118} color={color} />
      <line x1={x + 16} y1={y + 206} x2={x + w - 16} y2={y + 206} stroke={HUD.lineDim} strokeWidth={1} />
      <text x={x + 16} y={y + 226} fill={HUD.muted} fontFamily={HUD.fontMono} fontSize={8} letterSpacing={1}>
        SIGNAL DENSITY
      </text>
      {values.map((value, index) => {
        const jitter = 0.04 * Math.sin(frame * 0.08 + index * 1.7);
        return (
          <rect
            key={index}
            x={x + 16 + index * 19}
            y={y + 270 - (value + jitter) * 34}
            width={6}
            height={(value + jitter) * 34}
            fill={index === 3 ? HUD.amber : color}
            opacity={0.55}
          />
        );
      })}
      <text x={x + 16} y={y + 292} fill={HUD.dim} fontFamily={HUD.fontMono} fontSize={8} letterSpacing={0.8}>
        {phase === 'S04' ? 'SCAN CARRIER / STILL ACTIVE' : 'CARRIER LOCK / 2.4 GHz'}
      </text>
      <text x={x + w - 16} y={y + 292} textAnchor="end" fill={color} fontFamily={HUD.fontMono} fontSize={9} letterSpacing={0.8}>
        {phase === 'S04' ? 'HALT' : 'OK'}
      </text>
      <text x={x + 16} y={y + 314} fill={HUD.dim} fontFamily={HUD.fontMono} fontSize={7} letterSpacing={0.7}>
        AZ 041.20 / EL 12.80 / GAIN 0.71
      </text>
    </g>
  );
};

/** 左右系统面板：不承载剧情，只解释“谁被识别、系统处于什么状态”。 */
export const HudPanels = ({frame}: {frame: number}) => {
  return (
    <svg width={HUD_LAYOUT.width} height={HUD_LAYOUT.height} viewBox={`0 0 ${HUD_LAYOUT.width} ${HUD_LAYOUT.height}`} style={{position: 'absolute', inset: 0}}>
      <LeftPanel frame={frame} />
      <RightPanel frame={frame} />
    </svg>
  );
};
