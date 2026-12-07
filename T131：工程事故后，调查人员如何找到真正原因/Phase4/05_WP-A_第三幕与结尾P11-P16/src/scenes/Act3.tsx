import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { C } from "../theme";
import { P11DesignDocuments } from "./P11DesignDocuments";
import { P12MeasuredVsSet } from "./P12MeasuredVsSet";
import { P13FlatCondition } from "./P13FlatCondition";
import { P14BowedCondition } from "./P14BowedCondition";
import { P15DirectionCompare } from "./P15DirectionCompare";
import { P16Conclusion } from "./P16Conclusion";

/**
 * A3｜P11–P15｜86 秒
 * 顺序与时间线：
 * P11 02:58–03:16（540f）
 * P12 03:16–03:34（540f）
 * P13 03:34–03:50（480f）
 * P14 03:50–04:06（480f）
 * P15 04:06–04:24（540f）
 *
 * A3 总长 2580 帧 / 86 秒，与任务书时间码一致。
 */
export const Act3: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <Sequence from={0} durationInFrames={540} name="P11">
      <P11DesignDocuments />
    </Sequence>
    <Sequence from={540} durationInFrames={540} name="P12">
      <P12MeasuredVsSet />
    </Sequence>
    <Sequence from={1080} durationInFrames={480} name="P13">
      <P13FlatCondition />
    </Sequence>
    <Sequence from={1560} durationInFrames={480} name="P14">
      <P14BowedCondition />
    </Sequence>
    <Sequence from={2040} durationInFrames={540} name="P15">
      <P15DirectionCompare />
    </Sequence>
  </AbsoluteFill>
);

export const Act3WithEnd: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <Sequence from={0} durationInFrames={2580} name="A3">
      <Act3 />
    </Sequence>
    <Sequence from={2580} durationInFrames={720} name="A4">
      <P16Conclusion />
    </Sequence>
  </AbsoluteFill>
);
