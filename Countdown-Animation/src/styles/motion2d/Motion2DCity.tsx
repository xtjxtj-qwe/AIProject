import {interpolate} from 'remotion';
import {
  M2_S01_CAST,
  M2_S02_CAST,
  M2_TABLEAU_CAST,
} from './layout';
import {M2} from './theme';
import {cameraTransform, type Motion2DCameraPose} from './camera';
import {Motion2DCharacter} from './Motion2DCharacter';

type SceneProps = {
  readonly frame: number;
  readonly pose: Motion2DCameraPose;
};

const WindowGrid = ({
  x,
  y,
  width,
  height,
  columns,
  rows,
  color,
  opacity = 0.7,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  columns: number;
  rows: number;
  color: string;
  opacity?: number;
}) => {
  const cellW = width / columns;
  const cellH = height / rows;
  return (
    <g opacity={opacity}>
      {Array.from({length: rows}, (_, row) =>
        Array.from({length: columns}, (_, column) => (
          <rect
            key={`${row}-${column}`}
            x={x + column * cellW + cellW * 0.28}
            y={y + row * cellH + cellH * 0.25}
            width={cellW * 0.44}
            height={cellH * 0.38}
            fill={color}
          />
        )),
      )}
    </g>
  );
};

const CityBlock = ({
  x,
  y,
  width,
  height,
  fill,
  windowColor = M2.paper,
  windows = true,
  roof = false,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  fill: string;
  windowColor?: string;
  windows?: boolean;
  roof?: boolean;
}) => (
  <g>
    <rect x={x} y={y} width={width} height={height} fill={fill} />
    {roof ? <path d={`M ${x} ${y} L ${x + width * 0.12} ${y - 24} L ${x + width} ${y - 24} L ${x + width} ${y}`} fill={M2.ink} opacity={0.2} /> : null}
    {windows ? (
      <WindowGrid
        x={x + 14}
        y={y + 22}
        width={width - 28}
        height={height - 44}
        columns={Math.max(3, Math.floor(width / 54))}
        rows={Math.max(4, Math.floor(height / 58))}
        color={windowColor}
        opacity={0.65}
      />
    ) : null}
  </g>
);

const MovingCar = ({
  x,
  y,
  scale,
  color,
  frame,
  speed,
}: {
  x: number;
  y: number;
  scale: number;
  color: string;
  frame: number;
  speed: number;
}) => {
  const travel = (x + frame * speed + 2200) % 2400 - 220;
  return (
    <g transform={`translate(${travel} ${y}) scale(${scale})`}>
      <path d="M -58 0 L -45 -26 L 20 -29 L 56 -7 L 58 0 Z" fill={color} stroke={M2.ink} strokeWidth={2} />
      <rect x={-35} y={-22} width={36} height={13} fill={M2.paper} opacity={0.85} />
      <circle cx={-31} cy={2} r={9} fill={M2.ink} />
      <circle cx={34} cy={2} r={9} fill={M2.ink} />
      <path d="M -58 0 L 58 0" stroke={M2.coral} strokeWidth={3} />
    </g>
  );
};

const AerialSkyline = () => (
  <>
    <rect x={-180} y={-140} width={2280} height={1360} fill={M2.paper} />
    <path d="M -180 680 L 500 520 L 1040 540 L 1520 460 L 2100 620 L 2100 1360 L -180 1360 Z" fill={M2.paperDeep} opacity={0.6} />
    <CityBlock x={-150} y={170} width={500} height={450} fill={M2.blue} roof />
    <CityBlock x={-20} y={80} width={250} height={300} fill={M2.ink} windowColor={M2.blue} roof />
    <CityBlock x={300} y={255} width={260} height={330} fill={M2.sage} windowColor={M2.ink} roof />
    <CityBlock x={1430} y={120} width={570} height={500} fill={M2.navy} windowColor={M2.sage} roof />
    <CityBlock x={1290} y={300} width={240} height={300} fill={M2.coral} windowColor={M2.paper} roof />
    <CityBlock x={600} y={270} width={170} height={215} fill={M2.inkSoft} windowColor={M2.paper} roof />
    <CityBlock x={1100} y={290} width={160} height={180} fill={M2.sage} windowColor={M2.ink} roof />
    <path d="M 470 600 L 1380 570 L 1290 700 L 540 715 Z" fill={M2.ink} opacity={0.08} />
  </>
);

const AerialStreet = ({frame}: {frame: number}) => (
  <>
    <path d="M 510 575 L 1390 555 L 1920 1080 L 0 1080 Z" fill={M2.ink} opacity={0.92} />
    <path d="M 710 590 L 1220 580 L 1480 1080 L 370 1080 Z" fill={M2.paperDeep} opacity={0.95} />
    <path d="M 710 590 L 1220 580 L 1240 620 L 690 632 Z" fill={M2.coral} />
    {Array.from({length: 7}, (_, index) => {
      const t = index / 6;
      const x = 620 + t * 430;
      return (
        <path
          key={`parking-${index}`}
          d={`M ${x} ${700 + t * 12} L ${x + 84} ${700 + t * 12}`}
          stroke={M2.cream}
          strokeWidth={5}
          strokeDasharray="18 16"
          opacity={0.75}
        />
      );
    })}
    <path d="M 860 690 L 1110 684 L 1550 1080 L 980 1080 Z" fill={M2.coral} opacity={0.18} />
    <path d="M 940 680 L 1010 680 L 1210 1080 L 1090 1080 Z" fill={M2.paper} opacity={0.2} />
    <g transform="translate(880 780)">
      {Array.from({length: 5}, (_, index) => (
        <rect key={`cross-${index}`} x={index * 58} y={-index * 8} width={38} height={112} fill={M2.cream} opacity={0.72} />
      ))}
    </g>
    <MovingCar x={-400} y={700} scale={0.95} color={M2.coral} frame={frame} speed={8} />
    <MovingCar x={1200} y={665} scale={0.75} color={M2.sage} frame={frame} speed={-6} />
    <MovingCar x={200} y={905} scale={1.35} color={M2.blue} frame={frame} speed={3.5} />
  </>
);

export const Shot01City = ({frame, pose}: SceneProps) => {
  const intro = interpolate(frame, [0, 18], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
  <g>
    <g transform={cameraTransform(pose, 0.18)}>
      <AerialSkyline />
      <g fontFamily={M2.fontMono} fill={M2.ink} opacity={0.9 * intro} transform={`translate(${(1 - intro) * -36} 0)`}>
        <text x={570} y={108} fontSize={18} letterSpacing={4}>URBAN FIELD / 07:42:16</text>
        <text x={570} y={136} fontSize={12} letterSpacing={2} opacity={0.55}>45 PEDESTRIANS · 03 VEHICLES · 01 ORDINARY DAY</text>
      </g>
      <text x={80} y={640} transform="rotate(-90 80 640)" fontFamily={M2.fontDisplay} fontSize={116} fontWeight={900} fill={M2.paper} opacity={0.16} letterSpacing={-5}>
        CITY
      </text>
      <g transform="translate(1470 250)" fill={M2.coral}>
        <circle cx={0} cy={0} r={7} />
        <text x={20} y={6} fontFamily={M2.fontMono} fontSize={16} letterSpacing={2}>LIVE / 07:42</text>
      </g>
      <g opacity={0.65} stroke={M2.ink} strokeWidth={2} fill="none">
        <path d="M 104 196 Q 130 182 156 196 Q 182 182 208 196" />
        <path d="M 1320 180 Q 1346 166 1372 180 Q 1398 166 1424 180" />
      </g>
    </g>

    <g transform={cameraTransform(pose, 1)}>
      <AerialStreet frame={frame} />
      {M2_S01_CAST.map((figure) => (
        <Motion2DCharacter key={`s01-${figure.id}`} figure={figure} frame={frame} />
      ))}
      <path d="M 720 988 L 1220 988" stroke={M2.coral} strokeWidth={5} />
      <text x={720} y={1018} fontFamily={M2.fontMono} fontSize={15} letterSpacing={3} fill={M2.cream} opacity={0.7}>
        EVERYONE IS WALKING / NOBODY IS LOOKING UP
      </text>
    </g>
  </g>
  );
};

const S02Skyline = () => (
  <>
    <rect x={-180} y={-140} width={2280} height={1360} fill={M2.paper} />
    <rect x={-180} y={-140} width={2280} height={310} fill={M2.coral} />
    <rect x={-180} y={190} width={2280} height={70} fill={M2.ink} />
    <CityBlock x={-80} y={210} width={420} height={400} fill={M2.navy} windowColor={M2.blue} />
    <CityBlock x={390} y={300} width={340} height={320} fill={M2.inkSoft} windowColor={M2.sage} />
    <CityBlock x={840} y={260} width={430} height={370} fill={M2.blue} windowColor={M2.paper} />
    <CityBlock x={1370} y={200} width={540} height={420} fill={M2.navy} windowColor={M2.coral} />
    <path d="M -180 800 L 2100 760 L 2100 1200 L -180 1200 Z" fill={M2.paperDeep} />
    {Array.from({length: 15}, (_, index) => (
      <path key={`grid-${index}`} d={`M ${-160 + index * 165} 800 L ${-300 + index * 165} 1200`} stroke={M2.ink} strokeWidth={1.2} opacity={0.22} />
    ))}
    <path d="M -180 800 L 2100 760" stroke={M2.ink} strokeWidth={5} />
    <path d="M -180 912 L 2100 872" stroke={M2.ink} strokeWidth={1.5} opacity={0.35} />
    <text x={1460} y={650} fontFamily={M2.fontDisplay} fontSize={420} fontWeight={900} fill="none" stroke={M2.coral} strokeWidth={4} opacity={0.2}>
      01
    </text>
  </>
);

export const Shot02Street = ({frame, pose}: SceneProps) => {
  const titleIn = interpolate(frame, [90, 108], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
  <g>
    <g transform={cameraTransform(pose, 0.16)}>
      <S02Skyline />
      <g transform={`translate(${(1 - titleIn) * -70} 0)`} opacity={titleIn}>
      <text x={390} y={118} fontFamily={M2.fontDisplay} fontSize={26} fontWeight={900} fill={M2.ink} letterSpacing={-0.5}>
        A FIELD OF NUMBERS
      </text>
      <text x={392} y={146} fontFamily={M2.fontMono} fontSize={11} letterSpacing={2} fill={M2.ink} opacity={0.5}>
        03 ANOMALIES / ONE CONTINUOUS TAKE
      </text>
      </g>
      <g fontFamily={M2.fontMono} fill={M2.ink} opacity={0.62}>
        <text x={1370} y={120} fontSize={17} letterSpacing={4}>SCAN / 02</text>
        <text x={1370} y={147} fontSize={12} letterSpacing={2}>LATERAL TRACK · FOCUS SHIFT</text>
      </g>
    </g>
    <g transform={cameraTransform(pose, 1)}>
      {/* 主角到目标女性的视线，是 2D 版“注意到她”的主要空间线索。 */}
      <path
        d="M 1555 470 Q 1460 430 1380 465"
        fill="none"
        stroke={M2.coral}
        strokeWidth={3}
        strokeDasharray="5 12"
        opacity={frame >= 140 ? 0.5 : 0}
      />
      {M2_S02_CAST.map((figure) => (
        <Motion2DCharacter key={`s02-${figure.id}`} figure={figure} frame={frame} />
      ))}
      <g transform="translate(590 900)" fontFamily={M2.fontMono} fill={M2.ink} opacity={0.75}>
        <text fontSize={15} letterSpacing={3}>WALK / 04.2s</text>
        <path d="M 0 12 L 160 12" stroke={M2.coral} strokeWidth={3} />
      </g>
    </g>
  </g>
  );
};

const TableauBackdrop = ({pose}: {readonly pose: Motion2DCameraPose}) => (
  <g>
    <rect x={-200} y={-160} width={2320} height={1400} fill={M2.paper} />
    <g transform={cameraTransform(pose, 0.2)}>
      <rect x={-120} y={180} width={640} height={900} fill={M2.sage} opacity={0.55} />
      <rect x={1080} y={180} width={980} height={900} fill={M2.coral} opacity={0.86} />
      <WindowGrid x={1180} y={260} width={680} height={510} columns={8} rows={7} color={M2.paper} opacity={0.16} />
      <WindowGrid x={-40} y={300} width={420} height={440} columns={5} rows={6} color={M2.cream} opacity={0.17} />
      <text x={70} y={780} fontFamily={M2.fontDisplay} fontSize={178} fontWeight={900} fill={M2.paper} opacity={0.16}>
        FINAL
      </text>
      <text x={1140} y={820} fontFamily={M2.fontDisplay} fontSize={220} fontWeight={900} fill={M2.ink} opacity={0.1}>
        STILL
      </text>
    </g>

    <g transform={cameraTransform(pose, 0.6)}>
      <path d="M -180 720 L 2100 690 L 2100 780 L -180 810 Z" fill={M2.paperDeep} />
      {Array.from({length: 18}, (_, index) => {
        const x = -150 + index * 140;
        return <path key={`tile-${index}`} d={`M ${x} 760 L ${x + 48} 760 L ${x + 18} 810 L ${x - 30} 810 Z`} fill={M2.ink} opacity={0.1} />;
      })}
      <path d="M -180 820 L 2100 790" stroke={M2.ink} strokeWidth={6} />
      <g stroke={M2.ink} strokeWidth={2} opacity={0.3}>
        <path d="M 80 690 L 80 620" />
        <path d="M 1740 675 L 1740 600" />
        <path d="M 80 620 L 1740 600" />
      </g>
    </g>
  </g>
);

const TableauMotionLines = ({frame}: {frame: number}) => {
  const t = frame >= 330 ? 329 : frame;
  const shift = (t * 2.8) % 220;
  return (
    <g opacity={0.28} stroke={M2.ink} strokeWidth={2}>
      {Array.from({length: 7}, (_, index) => {
        const x = 150 + index * 260 - shift;
        return <path key={`line-${index}`} d={`M ${x} 865 L ${x + 150} 865`} strokeDasharray="28 15" />;
      })}
    </g>
  );
};

export const ShotTableau = ({frame, pose}: SceneProps) => (
  <g>
    <TableauBackdrop pose={pose} />
    <g transform={cameraTransform(pose, 1)}>
      <path d="M 380 820 L 1680 820" stroke={M2.ink} strokeWidth={5} />
      <TableauMotionLines frame={frame} />
      {M2_TABLEAU_CAST.filter((figure) => !(figure.role === 'protagonist' && frame < 318)).map((figure) => (
        <Motion2DCharacter key={`tableau-${figure.id}`} figure={figure} frame={frame} />
      ))}
      <g fontFamily={M2.fontMono} fill={M2.ink} opacity={0.6}>
        <text x={80} y={870} fontSize={15} letterSpacing={3}>GROUND / STREET LEVEL</text>
        <text x={1730} y={870} fontSize={15} letterSpacing={3} textAnchor="end">FRAME / {String(frame).padStart(3, '0')}</text>
      </g>
    </g>
  </g>
);
