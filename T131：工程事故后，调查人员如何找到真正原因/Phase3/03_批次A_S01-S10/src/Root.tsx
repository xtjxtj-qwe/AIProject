import React from "react";
import { AbsoluteFill, Composition, Sequence, interpolate, useCurrentFrame } from "remotion";
import { H, W } from "./theme";
import { BridgeOverview } from "./scenes/BridgeOverview";
import { NodeLayers } from "./scenes/NodeLayers";
import { RefLine, Perspective, Deflection } from "./scenes/MeasureSteps";
import { ScaleCalibration } from "./scenes/ScaleCalibration";
import { RangeResult } from "./scenes/RangeResult";
import { EndGrid } from "./scenes/EndGrid";
import { BowInput } from "./scenes/BowInput";
import { MeasuredVsSet } from "./scenes/MeasuredVsSet";
import { FlatModel } from "./scenes/FlatModel";
import { BowedModel } from "./scenes/BowedModel";
import { DirectionCompare } from "./scenes/DirectionCompare";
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
 * T13 / T13-CORR-01：S02→S03 的 6 帧交叉淡出。
 *
 * 连续性设计 V1.2 §5 规定这是全片唯一允许的交叉淡出（"板端 → 整桥"的尺度跃迁）；
 * Root 里十段 Sequence 原本首尾相接、无重叠，成片时间线上实际是硬切。这里只给这一处开 6 帧重叠：
 *   S02 的 Sequence 由 150 帧延长到 156 帧（局部 150–155 继续显示最后一帧，该段画面已静止）；
 *   S03 仍从 240 起手，局部 0→6 由 FadeIn 走完 0→1。
 * 两条曲线互补：重叠帧 t=0,1/6,…,5/6，全局帧 246 只剩 S03。
 *
 * 为什么 S02 不写 opacity 1→0（T13-CORR-01 结论）：
 * 两层都是满版不透明页面（Sheet 自带 C.bg 底），DOM 是"叠加合成"，不是 NLE 的"混叠"。
 * 若下层也按 1→0 淡出，重叠加权后中点整帧 alpha 只剩 192（实测 A_literal 变体，240–245 帧
 * 全部 alpha<250），h264 无 alpha 通道、会合成到黑场，实测平均亮度 −4.75（−25%）的 5 帧下陷，
 * 等于一个近黑闪。让上层以 0→1 不透明覆盖下层，合成结果恰等于 (1−t)·S02 + t·S03，
 * 与理想线性混叠逐像素对齐（差值见 report/批次A_T13_CORR01 报告），既完成淡出也不透背景。
 * 其余八处仍是 0 帧硬接；总长仍 1200 帧；不改任何单镜 Composition。
 */
const FadeIn: React.FC<{ frames: number; children: React.ReactNode }> = ({ frames, children }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, frames], [0, 1], {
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
      {/* T13-CORR-01：S02 保持不透明，局部 150–155 的淡出由 S03 的 0→1 覆盖承担（见 FadeIn 注释） */}
      <PhotoB />
    </Sequence>
    <Sequence from={240} durationInFrames={120}>
      <FadeIn frames={6}>
        <BridgeOverview />
      </FadeIn>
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

/**
 * 批次 B 结构版时间线（420 帧）：S11 180 + S12 240，硬切。
 * 与批次 A 完全隔离：本组件不引用 BatchA，也不改变 batch-a 的时长与内容。
 */
const BatchB: React.FC = () => (
  <>
    <Sequence from={0} durationInFrames={180}>
      <BowInput />
    </Sequence>
    <Sequence from={180} durationInFrames={240}>
      <MeasuredVsSet />
    </Sequence>
  </>
);

/**
 * 批次 C 结构版时间线（630 帧）：S13 180 + S14 210 + S15 240，全部硬切。
 * 与批次 A/B 隔离：不引用、不修改 A/B 的任何 Sequence。
 */
const BatchC: React.FC = () => (
  <>
    <Sequence from={0} durationInFrames={180}>
      <FlatModel />
    </Sequence>
    <Sequence from={180} durationInFrames={210}>
      <BowedModel />
    </Sequence>
    <Sequence from={390} durationInFrames={240}>
      <DirectionCompare />
    </Sequence>
  </>
);

/**
 * Phase 3 全片 2250 帧（75s）：A 1200 + B 420 + C 630。
 * 只做时间线拼接，不改任何单镜参数；用于整片技术预览与整合检查。
 */
const Phase3All: React.FC = () => (
  <>
    <Sequence from={0} durationInFrames={1200}>
      <BatchA />
    </Sequence>
    <Sequence from={1200} durationInFrames={420}>
      <BatchB />
    </Sequence>
    <Sequence from={1620} durationInFrames={630}>
      <BatchC />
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
      {/* 批次 B（S11–S12）：独立 Composition，时长 420；不改 batch-a 的任何帧 */}
      <Composition id="11-bow-input" component={BowInput} durationInFrames={180} fps={FPS} width={W} height={H} />
      <Composition id="12-measured-vs-set" component={MeasuredVsSet} durationInFrames={240} fps={FPS} width={W} height={H} />
      <Composition id="batch-b" component={BatchB} durationInFrames={420} fps={FPS} width={W} height={H} />
      {/* 批次 C（S13–S15）：独立 Composition，时长 630；不改 batch-a / batch-b 的任何帧 */}
      <Composition id="13-flat-model" component={FlatModel} durationInFrames={180} fps={FPS} width={W} height={H} />
      <Composition id="14-bowed-model" component={BowedModel} durationInFrames={210} fps={FPS} width={W} height={H} />
      <Composition id="15-direction-compare" component={DirectionCompare} durationInFrames={240} fps={FPS} width={W} height={H} />
      <Composition id="batch-c" component={BatchC} durationInFrames={630} fps={FPS} width={W} height={H} />
      {/* Phase 3 全片：2250 帧 / 75s，仅拼接，不改单镜 */}
      <Composition id="phase3" component={Phase3All} durationInFrames={2250} fps={FPS} width={W} height={H} />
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
