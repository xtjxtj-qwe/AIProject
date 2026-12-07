import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { C } from "../theme";
import { P06StructureLesson } from "./P06StructureLesson";
import { P07TwoRecords } from "./P07TwoRecords";
import { P08MeasurementMethod } from "./P08MeasurementMethod";
import { P09CalibrationDeflection } from "./P09CalibrationDeflection";
import { P10RangeAndSixteenEnds } from "./P10RangeAndSixteenEnds";

/**
 * 第二幕连续合辑：P06→P10 硬切。
 * 帧边界：0 / 540 / 1080 / 1620 / 2160 / 2760（30 fps → 92 s）。
 * 每个镜头首帧都保留可读的底层结构或图表，切点不依赖黑场或淡入。
 */
export const Act2: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <Sequence from={0} durationInFrames={540} name="P06 结构课">
        <P06StructureLesson />
      </Sequence>
      <Sequence from={540} durationInFrames={540} name="P07 1999 / 2003">
        <P07TwoRecords />
      </Sequence>
      <Sequence from={1080} durationInFrames={540} name="P08 测量方法">
        <P08MeasurementMethod />
      </Sequence>
      <Sequence from={1620} durationInFrames={540} name="P09 标定与偏移">
        <P09CalibrationDeflection />
      </Sequence>
      <Sequence from={2160} durationInFrames={600} name="P10 区间与16端">
        <P10RangeAndSixteenEnds />
      </Sequence>
    </AbsoluteFill>
  );
};
