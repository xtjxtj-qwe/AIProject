import React from "react";
import { AbsoluteFill, Composition, Sequence, interpolate, useCurrentFrame } from "remotion";
import { H, W } from "./theme";
import { BridgeOverview } from "./scenes/BridgeOverview";
import { NodeLayers } from "./scenes/NodeLayers";
import { RefLine, Perspective, Deflection } from "./scenes/MeasureSteps";
import { ScaleCalibration } from "./scenes/ScaleCalibration";
import { RangeResult } from "./scenes/RangeResult";
import { EndGrid } from "./scenes/EndGrid";
import { PhotoArchive } from "./scenes/PhotoArchive";
import { PhotoStructure } from "./scenes/PhotoStructure";
import { GussetTestCard } from "./t01/GussetTestCard";

const FPS = 30;

/** 单镜头通用包装 */
const Shot: React.FC<{ children: React.ReactNode; frames: number }> = ({ children, frames }) => (
  <Sequence durationInFrames={frames}>{children}</Sequence>
);

const PhotoA: React.FC = () => <PhotoArchive />;

const PhotoB: React.FC = () => <PhotoStructure />;

/**
 * T13：整条时间线里的交叉淡出包装。
 *
 * 连续性设计 V1.2 §5 规定 S02→S03 是"全片唯一允许的 6 帧交叉淡出"，
 * 用来完成"板端 → 整桥"的尺度跃迁；而 Root 里十段 Sequence 原本首尾相接、无重叠，
 * 成片时间线上实际是硬切。这里只给这一处加 6 帧重叠：
 *   S02 的 Sequence 延长 6 帧（150→156），末 6 帧保持最后一帧画面淡出；
 *   S03 仍从 240 起手，前 6 帧淡入。
 * 其余八处仍是 0 帧硬接，总长仍为 1200 帧，不改任何单镜 Composition。
 */
const CrossFade: React.FC<{ mode: "in" | "out"; frames: number; children: React.ReactNode }> = ({
  mode,
  frames,
  children,
}) => {
  const frame = useCurrentFrame();
  const at = mode === "in" ? [0, frames] : [frames, frames * 2];
  const opacity = interpolate(frame, at, mode === "in" ? [0, 1] : [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
};

/** 批次 A 结构版整条时间线（1200 帧） */
const BatchA: React.FC = () => (
  <>
    <Sequence from={0} durationInFrames={90}>
      <PhotoA />
    </Sequence>
    <Sequence from={90} durationInFrames={156}>
      <CrossFade mode="out" frames={150}>
        <PhotoB />
      </CrossFade>
    </Sequence>
    <Sequence from={240} durationInFrames={120}>
      <CrossFade mode="in" frames={6}>
        <BridgeOverview />
      </CrossFade>
    </Sequence>
    <Sequence from={360} durationInFrames={150}>
      <NodeLayers />
    </Sequence>
    <Sequence from={510} durationInFrames={90}>
      <RefLine />
    </Sequence>
    <Sequence from={600} durationInFrames={90}>
      <Perspective />
    </Sequence>
    <Sequence from={690} durationInFrames={90}>
      <ScaleCalibration />
    </Sequence>
    <Sequence from={780} durationInFrames={90}>
      <Deflection />
    </Sequence>
    <Sequence from={870} durationInFrames={150}>
      <RangeResult />
    </Sequence>
    <Sequence from={1020} durationInFrames={180}>
      <EndGrid />
    </Sequence>
  </>
);

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="01-photo-a" component={PhotoA} durationInFrames={90} fps={FPS} width={W} height={H} />
      <Composition id="02-photo-b" component={PhotoB} durationInFrames={150} fps={FPS} width={W} height={H} />
      <Composition id="03-bridge" component={BridgeOverview} durationInFrames={120} fps={FPS} width={W} height={H} />
      <Composition id="04-node" component={NodeLayers} durationInFrames={150} fps={FPS} width={W} height={H} />
      <Composition id="05-refline" component={RefLine} durationInFrames={90} fps={FPS} width={W} height={H} />
      <Composition id="06-perspective" component={Perspective} durationInFrames={90} fps={FPS} width={W} height={H} />
      <Composition id="07-scale" component={ScaleCalibration} durationInFrames={90} fps={FPS} width={W} height={H} />
      <Composition id="08-deflection" component={Deflection} durationInFrames={90} fps={FPS} width={W} height={H} />
      <Composition id="09-range" component={RangeResult} durationInFrames={150} fps={FPS} width={W} height={H} />
      <Composition id="10-grid" component={EndGrid} durationInFrames={180} fps={FPS} width={W} height={H} />
      <Composition id="batch-a" component={BatchA} durationInFrames={1200} fps={FPS} width={W} height={H} />
      {/* T01 组件测试卡：只在开发/验收时使用，不进入 batch-a 时间线 */}
      <Composition
        id="t01-gusset"
        component={GussetTestCard}
        durationInFrames={60}
        fps={FPS}
        width={W}
        height={H}
        defaultProps={{ scale: 1, bow: 0, markers: true }}
      />
    </>
  );
};
