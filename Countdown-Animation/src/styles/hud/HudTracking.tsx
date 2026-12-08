import {HUD_ANCHORS, activeAnchors, anchorPos, anchorValue, type HudAnchor} from './hudData';
import {projectHudPoint, sampleHudCamera, type HudCameraPose, type HudProjectedPoint} from './camera';
import {HUD, HUD_LAYOUT, clamp01} from './theme';
import {phaseAt} from './HudChrome';

type BoxGeom = {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
  readonly width: number;
  readonly height: number;
};

const alphaFor = (anchor: HudAnchor, frame: number): number => {
  const fadeIn = clamp01((frame - anchor.from + 1) / 9);
  const fadeOut = clamp01((anchor.to - frame + 1) / 7);
  return Math.min(fadeIn, fadeOut);
};

const boxFor = (anchor: HudAnchor, head: HudProjectedPoint, foot: HudProjectedPoint): BoxGeom => {
  const large = anchor.id === 'HUD-TARGET' || anchor.id === 'HUD-PROTAGONIST';
  const rawHeight = large
    ? Math.max(190, Math.min(660, foot.y - head.y + 22))
    : Math.max(56, Math.min(132, head.scale * 0.92));
  const width = large ? Math.max(110, Math.min(318, rawHeight * 0.46)) : rawHeight * 0.86;
  const centerX = large ? (head.x + foot.x) / 2 : head.x;
  const top = large ? head.y - 12 : head.y - rawHeight * 0.62;
  const height = large ? Math.min(rawHeight, HUD_LAYOUT.height - 48 - top) : rawHeight;
  return {left: centerX - width / 2, right: centerX + width / 2, top, bottom: top + height, width, height};
};

const chamfer = (x: number, y: number, w: number, h: number, c: number): string =>
  `M ${x + c} ${y} L ${x + w - c} ${y} L ${x + w} ${y + c} L ${x + w} ${y + h - c} L ${x + w - c} ${y + h} L ${x + c} ${y + h} L ${x} ${y + h - c} L ${x} ${y + c} Z`;

const Corners = ({box, color, opacity}: {box: BoxGeom; color: string; opacity: number}) => {
  const c = Math.min(24, box.width * 0.18);
  return (
    <g fill="none" stroke={color} strokeWidth={2.2} opacity={opacity}>
      <path d={`M ${box.left} ${box.top + c} L ${box.left} ${box.top} L ${box.left + c} ${box.top}`} />
      <path d={`M ${box.right - c} ${box.top} L ${box.right} ${box.top} L ${box.right} ${box.top + c}`} />
      <path d={`M ${box.left} ${box.bottom - c} L ${box.left} ${box.bottom} L ${box.left + c} ${box.bottom}`} />
      <path d={`M ${box.right - c} ${box.bottom} L ${box.right} ${box.bottom} L ${box.right} ${box.bottom - c}`} />
    </g>
  );
};

const HeadReticle = ({point, color, frame, radius}: {point: HudProjectedPoint; color: string; frame: number; radius: number}) => {
  const r = Math.max(18, Math.min(76, radius));
  const rotation = (frame * 0.9) % 360;
  return (
    <g opacity={0.9}>
      <circle cx={point.x} cy={point.y} r={r} fill="none" stroke={color} strokeWidth={1} strokeDasharray="2 8" opacity={0.52} />
      <g transform={`rotate(${rotation} ${point.x} ${point.y})`}>
        <path
          d={`M ${point.x - r - 8} ${point.y} L ${point.x - r + 3} ${point.y} M ${point.x + r - 3} ${point.y} L ${point.x + r + 8} ${point.y}`}
          stroke={color}
          strokeWidth={1.2}
          opacity={0.75}
        />
        <path d={`M ${point.x} ${point.y - r - 8} L ${point.x} ${point.y - r + 3}`} stroke={color} strokeWidth={1.2} opacity={0.6} />
      </g>
      <circle cx={point.x} cy={point.y} r={2.5} fill={color} />
    </g>
  );
};

const NumberPanel = ({
  anchor,
  frame,
  box,
  head,
  color,
}: {
  anchor: HudAnchor;
  frame: number;
  box: BoxGeom;
  head: HudProjectedPoint;
  color: string;
}) => {
  const large = anchor.id === 'HUD-TARGET' || anchor.id === 'HUD-PROTAGONIST';
  const value = anchorValue(anchor, frame);
  const w = large ? 286 : 182;
  const h = large ? 102 : 66;
  const desiredX = head.x - w / 2;
  const x = Math.max(42 + w / 2, Math.min(HUD_LAYOUT.width - 42 - w / 2, desiredX + w / 2)) - w / 2;
  let y = box.top - h - (large ? 4 : 24);
  if (y < 96) y = box.bottom + 24;
  if (y + h > 970) y = 970 - h;
  const fontSize = large ? 70 : 38;
  const label = anchor.id === 'HUD-TARGET' ? 'LIFETIME' : anchor.id === 'HUD-PROTAGONIST' ? 'UNREGISTERED' : 'LIFETIME';
  const sub = anchor.id === 'HUD-TARGET' ? 'SUBJECT 018 / FEMALE' : anchor.id === 'HUD-PROTAGONIST' ? 'SUBJECT 001 / MALE' : anchor.id;
  const urgent = anchor.id === 'HUD-TARGET' && frame >= 300;
  const warning = urgent && frame >= 330;
  const panelColor = warning ? HUD.red : urgent ? HUD.amber : color;
  const lineY = y < box.top ? y + h : y;
  const elbowX = Math.max(x + 28, Math.min(x + w - 28, head.x));
  return (
    <g opacity={0.97}>
      <path d={chamfer(x, y, w, h, 12)} fill={HUD.panel} stroke={panelColor} strokeWidth={1.3} opacity={0.92} />
      <path d={`M ${x + 12} ${y + 1} L ${x + w - 40} ${y + 1}`} stroke={panelColor} strokeWidth={3} opacity={0.7} />
      <rect x={x + 12} y={y + 11} width={large ? 40 : 26} height={4} fill={panelColor} opacity={0.8} />
      <text x={x + 18} y={y + 32} fill={HUD.muted} fontFamily={HUD.fontMono} fontSize={large ? 12 : 10} letterSpacing={1.7}>
        {label}
      </text>
      <text x={x + w - 16} y={y + 32} textAnchor="end" fill={panelColor} fontFamily={HUD.fontMono} fontSize={large ? 11 : 9} letterSpacing={1.2}>
        {warning ? 'EXPIRED' : urgent ? 'CRITICAL' : 'SYNCED'}
      </text>
      <text
        x={x + w / 2}
        y={y + (large ? 84 : 57)}
        textAnchor="middle"
        fill={panelColor}
        fontFamily={HUD.fontMono}
        fontSize={fontSize}
        fontWeight={700}
        letterSpacing={1}
        style={{fontVariantNumeric: 'tabular-nums'}}
      >
        {value}
      </text>
      {large ? (
        <text x={x + 18} y={y + h - 10} fill={HUD.muted} fontFamily={HUD.fontMono} fontSize={9} letterSpacing={1}>
          {sub} · CONF {warning ? '00.0' : '98.4'}%
        </text>
      ) : null}
      {/* 面板到目标框的引线 */}
      <path
        d={`M ${elbowX} ${lineY} L ${elbowX} ${lineY < box.top ? box.top - 10 : box.bottom + 10}`}
        stroke={panelColor}
        strokeWidth={1}
        opacity={0.55}
        strokeDasharray="3 5"
      />
      <circle cx={elbowX} cy={lineY < box.top ? box.top - 10 : box.bottom + 10} r={2.3} fill={panelColor} />
    </g>
  );
};

const ScanBar = ({box, frame, color}: {box: BoxGeom; frame: number; color: string}) => {
  const sweep = box.top + 10 + ((frame * 2.4) % Math.max(18, box.height - 20));
  return (
    <g clipPath={`url(#hud-box-clip-${Math.round(box.left)}-${Math.round(box.top)})`} opacity={0.75}>
      <defs>
        <clipPath id={`hud-box-clip-${Math.round(box.left)}-${Math.round(box.top)}`}>
          <rect x={box.left} y={box.top} width={box.width} height={box.height} />
        </clipPath>
      </defs>
      <rect x={box.left} y={sweep} width={box.width} height={1.3} fill={color} opacity={0.55} />
      <rect x={box.left} y={sweep - 7} width={box.width} height={15} fill={`url(#hud-scan-fade)`} opacity={0.1} />
    </g>
  );
};

/** 锚定在人物头/身体上的识别框、倒计时与状态；与 3D 使用同一个摄影机投影。 */
export const HudTracking = ({frame}: {frame: number}) => {
  const pose: HudCameraPose = sampleHudCamera(frame);
  const phase = phaseAt(frame);
  const active = activeAnchors(frame);
  return (
    <svg width={HUD_LAYOUT.width} height={HUD_LAYOUT.height} viewBox={`0 0 ${HUD_LAYOUT.width} ${HUD_LAYOUT.height}`} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="hud-scan-fade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={HUD.cyan} stopOpacity="0" />
          <stop offset="40%" stopColor={HUD.cyan} stopOpacity="0.7" />
          <stop offset="100%" stopColor={HUD.cyan} stopOpacity="0" />
        </linearGradient>
        <filter id="hud-soft-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3.2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {active.map((anchor) => {
        const world = anchorPos(anchor);
        const large = anchor.id === 'HUD-TARGET' || anchor.id === 'HUD-PROTAGONIST';
        // 角色资产的实际头顶低于 hud.json 的识别锚点约 0.17m；近景大框按真实头顶收口，
        // 否则面板离头顶过远，会看起来像悬在画面上方。
        const headWorld: [number, number, number] = [world[0], large ? world[1] - 0.17 : world[1], world[2]];
        const head = projectHudPoint(headWorld, pose, HUD_LAYOUT.width, HUD_LAYOUT.height);
        const foot = projectHudPoint([world[0], 0.04, world[2]], pose, HUD_LAYOUT.width, HUD_LAYOUT.height);
        if (!head.visible || head.x < -80 || head.x > 2000 || head.y < -80 || head.y > 1160) return null;
        const box = boxFor(anchor, head, foot.visible ? foot : {...head, y: head.y + head.scale * 1.65});
        const color = anchor.id === 'HUD-TARGET' ? (frame >= 330 ? HUD.red : HUD.amber) : anchor.id === 'HUD-PROTAGONIST' ? HUD.cyan : HUD.cyanSoft;
        const alpha = alphaFor(anchor, frame);
        return (
          <g key={anchor.id} opacity={alpha}>
            {large ? <HeadReticle point={head} color={color} frame={frame} radius={Math.min(76, Math.max(26, head.scale * 0.24))} /> : null}
            <Corners box={box} color={color} opacity={0.9} />
            <rect x={box.left} y={box.top} width={box.width} height={box.height} fill="none" stroke={color} strokeWidth={0.55} strokeDasharray="2 8" opacity={0.28} />
            <ScanBar box={box} frame={frame} color={color} />
            <text x={box.left} y={box.top - 8} fill={color} fontFamily={HUD.fontMono} fontSize={large ? 12 : 10} letterSpacing={1.3} opacity={0.9}>
              {anchor.id === 'HUD-TARGET' ? 'SUBJECT 018' : anchor.id === 'HUD-PROTAGONIST' ? 'SUBJECT 001' : anchor.id.replace('HUD-', '')}
            </text>
            <text x={box.right} y={box.bottom + 17} textAnchor="end" fill={HUD.muted} fontFamily={HUD.fontMono} fontSize={9} letterSpacing={1}>
              {large ? 'BIO-SIGN 98.4% · TRACK' : 'MATCH ' + (78 + Math.round(head.scale)) + '%'}
            </text>
            <NumberPanel anchor={anchor} frame={frame} box={box} head={head} color={color} />
          </g>
        );
      })}
      {phase === 'S01' && active.length === 0 ? (
        <g opacity={0.5}>
          <text x={294} y={174} fill={HUD.cyanSoft} fontFamily={HUD.fontMono} fontSize={11} letterSpacing={1.4}>
            PASSIVE SCAN · NO ANOMALY
          </text>
          <text x={294} y={194} fill={HUD.muted} fontFamily={HUD.fontMono} fontSize={9} letterSpacing={1}>
            SENSOR ARRAY 07 / URBAN LIFETIME FIELD
          </text>
        </g>
      ) : null}
    </svg>
  );
};

export const HUD_TRACKING_ANCHOR_COUNT = HUD_ANCHORS.length;
