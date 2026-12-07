import React from "react";
import { AbsoluteFill } from "remotion";
import { C, F, H, PAD, S, W } from "../theme";

type Props = {
  kicker: string;
  title: string;
  subtitle?: string;
  footnote?: string;
  headerOpacity?: number;
  footerOpacity?: number;
  accent?: string;
  children?: React.ReactNode;
};

/**
 * WP-A 统一版面骨架。
 * 页眉只承担“这是哪一段”的定位，不与画面主体争抢；
 * 页脚只放来源与免责说明，避免把解释性文字塞进画面中心。
 */
export const WpaFrame: React.FC<Props> = ({
  kicker,
  title,
  subtitle,
  footnote,
  headerOpacity = 1,
  footerOpacity = 1,
  accent = C.amber,
  children,
}) => {
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ display: "block" }}>
        <defs>
          <pattern id="wpaGrid" width="80" height="80" patternUnits="userSpaceOnUse">
            <path d="M 80 0 H 0 V 80" fill="none" stroke={C.sub} strokeWidth="0.55" opacity="0.075" />
          </pattern>
          <pattern id="wpaGridMajor" width="240" height="240" patternUnits="userSpaceOnUse">
            <path d="M 240 0 H 0 V 240" fill="none" stroke={C.sub} strokeWidth="0.7" opacity="0.11" />
          </pattern>
          <pattern id="wpaHatch" width="8" height="8" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
            <line x1="0" y1="0" x2="0" y2="8" stroke={C.sub} strokeWidth="1.1" opacity="0.55" />
          </pattern>
          <radialGradient id="wpaVignette" cx="50%" cy="46%" r="72%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0" />
            <stop offset="68%" stopColor="#000000" stopOpacity="0.10" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.62" />
          </radialGradient>
          <linearGradient id="wpaPanelFade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={C.panel} stopOpacity="0.96" />
            <stop offset="100%" stopColor={C.panel} stopOpacity="0.82" />
          </linearGradient>
        </defs>

        <rect width={W} height={H} fill={C.bg} />
        <rect width={W} height={H} fill="url(#wpaGrid)" />
        <rect width={W} height={H} fill="url(#wpaGridMajor)" />
        <rect width={W} height={H} fill="url(#wpaVignette)" />

        {/* 四角定位标记：像调查档案的裁切标记，不抢画面 */}
        <g opacity={0.55} stroke={C.ruleHi} strokeWidth={1}>
          {[
            [48, 48, 1, 1],
            [W - 48, 48, -1, 1],
            [48, H - 48, 1, -1],
            [W - 48, H - 48, -1, -1],
          ].map(([x, y, sx, sy], i) => (
            <g key={i}>
              <line x1={x} y1={y} x2={x + 22 * sx} y2={y} />
              <line x1={x} y1={y} x2={x} y2={y + 22 * sy} />
            </g>
          ))}
        </g>

        <g opacity={headerOpacity}>
          <rect x={64} y={54} width={4} height={58} fill={accent} opacity={0.9} />
          <text
            x={PAD}
            y={70}
            fontFamily={F.sans}
            fontSize={S.kicker}
            fontWeight={500}
            fill={C.sub}
            letterSpacing={2.6}
          >
            {kicker}
          </text>
          <text
            x={PAD}
            y={124}
            fontFamily={F.sans}
            fontSize={S.title}
            fontWeight={550}
            fill={C.text}
            letterSpacing={0.4}
          >
            {title}
          </text>
          {subtitle ? (
            <text x={PAD} y={166} fontFamily={F.sans} fontSize={S.body} fontWeight={400} fill={C.sub}>
              {subtitle}
            </text>
          ) : null}
          <line x1={PAD} y1={190} x2={PAD + 420} y2={190} stroke={C.rule} strokeWidth={1} opacity={0.8} />
        </g>

        <text
          x={W - PAD}
          y={70}
          textAnchor="end"
          fontFamily={F.mono}
          fontSize={S.micro}
          fill={C.dim}
          letterSpacing={1.6}
          opacity={headerOpacity * 0.9}
        >
          T131 / WPA / 1080p
        </text>

        {children}

        <g opacity={footerOpacity}>
          <line x1={PAD} y1={1004} x2={W - PAD} y2={1004} stroke={C.rule} strokeWidth={0.75} />
          {footnote ? (
            <text x={PAD} y={1034} fontFamily={F.sans} fontSize={S.micro} fill={C.sub}>
              {footnote}
            </text>
          ) : null}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
