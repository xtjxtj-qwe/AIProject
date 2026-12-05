import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, EASE, F, H, PAD, T, W } from "../theme";

type Props = {
  kicker: string;
  title?: string;
  subtitle?: string;
  footnote?: string;
  /** 标题淡入的起始帧（相对本镜头） */
  delay?: number;
  children?: React.ReactNode;
};

/**
 * 统一的版式骨架：底色、页眉（栏目名/主标题/副标题）、页脚说明、四边安全区。
 * 只负责版式，不承载镜头内容。
 */
export const Sheet: React.FC<Props> = ({
  kicker,
  title,
  subtitle,
  footnote,
  delay = 0,
  children,
}) => {
  const frame = useCurrentFrame();

  const head = interpolate(frame, [delay, delay + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });

  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ display: "block" }}>
        <text
          x={PAD}
          y={74}
          fontFamily={F.sans}
          fontSize={14}
          fontWeight={500}
          fill={C.sub}
          letterSpacing={2.4}
          opacity={head}
        >
          {kicker}
        </text>

        {title ? (
          <text
            x={PAD}
            y={124}
            fontFamily={F.sans}
            fontSize={38}
            fontWeight={500}
            fill={C.text}
            letterSpacing={0.5}
            opacity={head}
          >
            {title}
          </text>
        ) : null}

        {subtitle ? (
          <text
            x={PAD}
            y={162}
            fontFamily={F.sans}
            fontSize={18}
            fontWeight={400}
            fill={C.sub}
            opacity={head}
          >
            {subtitle}
          </text>
        ) : null}

        {children}

        {footnote ? (
          <>
            <line
              x1={PAD}
              y1={1004}
              x2={W - PAD}
              y2={1004}
              stroke={C.rule}
              strokeWidth={0.75}
            />
            <text
              x={PAD}
              y={1032}
              fontFamily={F.sans}
              fontSize={T.minFact}
              fontWeight={400}
              fill={C.sub}
            >
              {footnote}
            </text>
          </>
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};
