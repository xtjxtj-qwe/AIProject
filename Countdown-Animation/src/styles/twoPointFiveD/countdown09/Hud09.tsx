import {AbsoluteFill, useVideoConfig} from 'remotion';
import {projectPoint} from '../../../lib/projection';
import {sampleCamera09} from './camera09';
import {actorAt09, targetLean09} from './blocking09';
import {CROWD09} from './crowd09';
import {shotForFrame09} from './shots09';
import {ZERO09} from './shots09';

type HudMode = 'none' | 'target' | 'protagonist' | 'both' | 'crowd' | 'clerk' | 'all';

type Anchor = {
  readonly id: string;
  readonly x: number;
  readonly z: number;
  readonly y: number;
  readonly from: number;
  readonly to: number;
  readonly value: string;
  readonly emphasis: boolean;
};

const format = (seconds: number): string => `00:${String(Math.max(0, Math.min(99, seconds))).padStart(2, '0')}`;

const modeFor = (frame: number, shotId: string, sceneMode: string): HudMode => {
  if (frame >= 5370) return 'all';
  if (sceneMode === 'store') {
    const n = Number(shotId.slice(4));
    return n >= 5 && n <= 8 ? 'clerk' : 'none';
  }
  const n = Number(shotId.slice(4));
  if ([9, 10, 11, 12, 18].includes(n)) return 'crowd';
  if ((n >= 13 && n <= 17) || (n >= 19 && n <= 31) || n === 36) return 'target';
  if (n >= 37 && n <= 40) return 'protagonist';
  if (n >= 41 && n <= 48) return 'both';
  return 'none';
};

const targetY = (frame: number): number => {
  if (frame >= 5100) return 0.62;
  if (frame >= 3240) return 1.52;
  return 1.95;
};

const buildAnchors = (frame: number, mode: HudMode): Anchor[] => {
  const anchors: Anchor[] = [];
  const forceAll = frame >= 5370;

  if (mode === 'target' || mode === 'both' || mode === 'crowd' || mode === 'all') {
    const pose = actorAt09('target', frame);
    anchors.push({
      id: 'target',
      x: pose.x,
      z: pose.z,
      y: targetY(frame),
      from: 1500,
      to: 5400,
      value: forceAll ? '00:09' : format(58 - Math.floor(Math.max(0, frame - 1500) / 30)),
      emphasis: true,
    });
  }

  if (mode === 'protagonist' || mode === 'both' || mode === 'all') {
    const pose = actorAt09('protagonist', frame);
    anchors.push({
      id: 'protagonist',
      x: pose.x,
      z: pose.z,
      y: frame >= 5100 ? 1.72 : 2.02,
      from: 4200,
      to: 5400,
      value: forceAll ? '00:09' : format(9 - Math.floor(Math.max(0, frame - 4200) / 120)),
      emphasis: true,
    });
  }

  if (mode === 'crowd' || mode === 'all') {
    for (const agent of CROWD09) {
      anchors.push({
        id: agent.id,
        x: agent.x,
        z: agent.z,
        y: agent.height + 0.22,
        from: 1050,
        to: 5400,
        value: forceAll ? '00:09' : format(agent.hud),
        emphasis: false,
      });
    }
  }

  if (mode === 'clerk') {
    anchors.push({
      id: 'clerk',
      x: 13.5,
      z: -0.4,
      y: 1.86,
      from: 870,
      to: 5400,
      value: forceAll ? '00:09' : '00:52',
      emphasis: false,
    });
  }

  return anchors;
};

export const Hud09 = ({frame}: {frame: number}) => {
  const {width, height} = useVideoConfig();
  const shot = shotForFrame09(frame);
  const mode = modeFor(frame, shot.id, shot.sceneMode);
  const pose = sampleCamera09(frame);
  const anchors = buildAnchors(frame, mode);
  const targetAnchor = anchors.find((anchor) => anchor.id === 'target');
  const lean = targetLean09(frame);

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        {anchors.map((anchor) => {
          const projected = projectPoint([anchor.x, anchor.y, anchor.z], pose, width, height);
          if (!projected.visible) return null;
          const enter = Math.max(0, Math.min(1, (frame - anchor.from + 1) / 8));
          const exit = anchor.to < 5399 ? Math.max(0, Math.min(1, (anchor.to - frame) / 8)) : 1;
          const opacity = Math.min(enter, exit);
          if (opacity <= 0) return null;

          const fontSize = Math.max(13, Math.min(anchor.emphasis ? 68 : 38, projected.scale * (anchor.emphasis ? 0.1 : 0.062)));
          const plateW = fontSize * 3.15;
          const plateH = fontSize * 1.2;
          const isTick = anchor.emphasis && (frame - anchor.from) >= 0 && (frame - anchor.from) % (anchor.id === 'target' ? 30 : 120) === 0;
          const scale = isTick ? 1.055 : 1;
          const rise = (1 - enter) * fontSize * 0.3;
          const isTargetLying = anchor.id === 'target' && lean < -0.8;

          return (
            <g
              key={anchor.id}
              transform={`translate(${projected.x} ${projected.y - rise}) scale(${scale})`}
              opacity={opacity}
            >
              <rect
                x={-plateW / 2}
                y={-plateH / 2}
                width={plateW}
                height={plateH}
                rx={fontSize * 0.08}
                fill="rgba(5, 9, 12, 0.62)"
                stroke={anchor.emphasis ? 'rgba(255, 210, 138, 0.52)' : 'rgba(219, 226, 226, 0.26)'}
                strokeWidth={Math.max(1, fontSize * 0.02)}
              />
              <text
                x={0}
                y={fontSize * 0.03}
                textAnchor="middle"
                dominantBaseline="middle"
                fontFamily="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
                fontWeight={700}
                fontSize={fontSize}
                fill={anchor.emphasis ? '#ffd28a' : '#e8e3d5'}
                opacity={anchor.emphasis ? 1 : 0.88}
              >
                {anchor.value}
              </text>
              <line
                x1={0}
                y1={plateH * 0.44}
                x2={0}
                y2={isTargetLying ? plateH * 0.58 : plateH * 0.86}
                stroke={anchor.emphasis ? 'rgba(255, 210, 138, 0.55)' : 'rgba(219, 226, 226, 0.2)'}
                strokeWidth={Math.max(1, fontSize * 0.018)}
              />
              <circle cx={0} cy={isTargetLying ? plateH * 0.62 : plateH * 0.9} r={Math.max(1.2, fontSize * 0.028)} fill="#ffd28a" opacity={0.55} />
            </g>
          );
        })}
        {targetAnchor ? null : null}
      </svg>
    </AbsoluteFill>
  );
};

export const hudCount = (frame: number): number => buildAnchors(frame, modeFor(frame, shotForFrame09(frame).id, shotForFrame09(frame).sceneMode)).length;

export {ZERO09};
