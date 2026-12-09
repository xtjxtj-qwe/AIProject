import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';

const Figure = ({x, y, scale = 1, lean = 0}: {x: number; y: number; scale?: number; lean?: number}) => (
  <g transform={`translate(${x} ${y}) scale(${scale}) rotate(${lean})`}>
    <ellipse cx={0} cy={2} rx={18} ry={5} fill="#050807" opacity={0.55} />
    <path d="M -9 -62 L 9 -62 L 12 -18 L 6 -2 L 0 -2 L -4 -18 L -9 -2 L -14 -2 L -11 -34 Z" fill="#1b2421" />
    <circle cx={0} cy={-70} r={10} fill="#1b2421" />
  </g>
);

export const Cctv09 = () => {
  const frame = useCurrentFrame();
  const late = frame >= 4020;
  const walk = late ? interpolate(frame, [4020, 4140], [410, 690], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 360;
  const blink = Math.floor(frame / 12) % 2 === 0;
  const scan = (frame * 3) % 900;

  return (
    <AbsoluteFill style={{backgroundColor: '#050a09', justifyContent: 'center', alignItems: 'center'}}>
      <div
        style={{
          width: '88%',
          aspectRatio: '16 / 9',
          position: 'relative',
          borderRadius: 18,
          padding: 14,
          background: 'linear-gradient(180deg, #2a302e, #111614)',
          boxShadow: '0 30px 100px rgba(0,0,0,0.8), inset 0 0 0 1px rgba(190,210,200,0.18)',
        }}
      >
        <svg width="100%" height="100%" viewBox="0 0 1600 900" style={{display: 'block', borderRadius: 8}}>
          <defs>
            <linearGradient id="cctv-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#1a2b26" />
              <stop offset="1" stopColor="#0b1412" />
            </linearGradient>
            <pattern id="scanlines" width="4" height="4" patternUnits="userSpaceOnUse">
              <rect width="4" height="2" fill="rgba(140,210,180,0.05)" />
            </pattern>
            <radialGradient id="cctv-vignette" cx="50%" cy="48%" r="72%">
              <stop offset="0.55" stopColor="rgba(0,0,0,0)" />
              <stop offset="1" stopColor="rgba(0,0,0,0.75)" />
            </radialGradient>
          </defs>
          <rect width="1600" height="900" fill="url(#cctv-sky)" />
          {/* 街面与斑马线 */}
          <path d="M 0 610 L 1600 520 L 1600 900 L 0 900 Z" fill="#18211e" />
          <path d="M 180 680 L 1420 600 L 1460 840 L 140 880 Z" fill="#202b27" opacity={0.9} />
          {Array.from({length: 9}, (_, index) => (
            <path
              key={`stripe-${index}`}
              d={`M ${300 + index * 125} 690 L ${352 + index * 125} 686 L ${390 + index * 125} 812 L ${330 + index * 125} 816 Z`}
              fill="#59635b"
              opacity={0.55}
            />
          ))}
          {/* 路灯 */}
          <rect x={230} y={250} width={12} height={380} fill="#101815" />
          <rect x={214} y={246} width={44} height={10} fill="#101815" />
          <circle cx={236} cy={250} r={28} fill="rgba(197,224,205,0.12)" />
          <rect x={1290} y={280} width={10} height={330} fill="#101815" />
          <rect x={1278} y={276} width={34} height={9} fill="#101815" />
          <circle cx={1295} cy={280} r={22} fill="rgba(197,224,205,0.1)" />

          {/* 冻结的街景人物；中间留出苏晚的位置 */}
          <Figure x={520} y={690} scale={1.05} lean={-4} />
          <Figure x={620} y={710} scale={0.95} lean={2} />
          <Figure x={900} y={680} scale={1.1} lean={-2} />
          <Figure x={1010} y={700} scale={0.92} lean={5} />
          <Figure x={1120} y={720} scale={1.0} lean={-3} />
          <Figure x={1320} y={700} scale={1.05} lean={1} />

          {/* 空的落点：地面雨水反光，不加解释性文字 */}
          <ellipse cx={790} cy={742} rx={54} ry={13} fill="rgba(192,218,208,0.13)" />
          <path d="M 752 742 L 828 742" stroke="rgba(204,228,216,0.32)" strokeWidth={2} strokeDasharray="6 8" />

          {/* S09-35：迟到的黑影从左侧进入 */}
          {late ? (
            <g opacity={0.92}>
              <Figure x={walk} y={748} scale={1.1} lean={-8} />
            </g>
          ) : null}

          <rect width="1600" height="900" fill="url(#scanlines)" />
          <rect width="1600" height="900" fill="url(#cctv-vignette)" />
          <rect y={scan} width="1600" height={3} fill="rgba(170,230,200,0.045)" />

          {/* 監視器 UI */}
          <g fontFamily="ui-monospace, Consolas, monospace" fill="#b9d8c6">
            <text x={54} y={62} fontSize={26} letterSpacing={4}>CAM 02 / STORE FRONT</text>
            <text x={54} y={104} fontSize={40} fontWeight={700}>23:59:56</text>
            <text x={54} y={142} fontSize={20} opacity={0.62}>ISO 3200 · 1/50 · F2.8</text>
            <circle cx={1480} cy={58} r={9} fill={blink ? '#d9544d' : '#5b2320'} />
            <text x={1504} y={66} fontSize={22} fill={blink ? '#e07a70' : '#6d3a35'}>REC</text>
            <text x={1330} y={850} fontSize={20} opacity={0.55}>CH 02 · 1080P · 30FPS</text>
          </g>
        </svg>

        {/* 屏幕玻璃反光 */}
        <div
          style={{
            position: 'absolute',
            inset: 14,
            borderRadius: 8,
            background: 'linear-gradient(115deg, rgba(255,255,255,0.055), rgba(255,255,255,0) 38%, rgba(255,255,255,0.02) 72%, rgba(255,255,255,0))',
            pointerEvents: 'none',
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
