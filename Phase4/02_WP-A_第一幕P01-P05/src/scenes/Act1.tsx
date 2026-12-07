import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { C } from "../theme";
import { P01ColdOpen } from "./P01ColdOpen";
import { P02BridgeRiver } from "./P02BridgeRiver";
import { P03Collapse } from "./P03Collapse";
import { P04Camera } from "./P04Camera";
import { P05Debris } from "./P05Debris";

/**
 * 86 秒连续合辑：P01→P05 硬切，切点靠形状与几何承接，不做统一淡入淡出。
 * 帧边界：0 / 360 / 960 / 1500 / 2040 / 2580。
 */
export const Act1: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: C.bgDeep }}>
      <Sequence from={0} durationInFrames={360} name="P01 冷开场">
        <P01ColdOpen />
      </Sequence>
      <Sequence from={360} durationInFrames={600} name="P02 桥与河">
        <P02BridgeRiver />
      </Sequence>
      <Sequence from={960} durationInFrames={540} name="P03 坍塌示意">
        <P03Collapse />
      </Sequence>
      <Sequence from={1500} durationInFrames={540} name="P04 摄像头">
        <P04Camera />
      </Sequence>
      <Sequence from={2040} durationInFrames={540} name="P05 残骸">
        <P05Debris />
      </Sequence>
    </AbsoluteFill>
  );
};
