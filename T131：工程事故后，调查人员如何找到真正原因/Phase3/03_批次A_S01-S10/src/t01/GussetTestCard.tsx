import React from "react";
import { AbsoluteFill } from "remotion";
import { GussetB0 } from "../components/Gusset";
import { CAMERA_B0, type Camera } from "../components/gusset-b0";
import { ANCHORS } from "../components/gusset-b0";
import { C, H, W } from "../theme";

/**
 * T01 组件测试卡（仅验收用，不进 batch-a、不进正式交付镜头）。
 *
 * - 同一组 props 在任意帧位置渲染结果必须完全一致（帧无关）。
 * - `scale` 通过 inputProps 覆盖，用于检查相机缩放是否改变板件形状。
 * - 标记层只在这张测试卡里打开。
 */
export type GussetTestProps = {
  scale?: number;
  bow?: number;
  markers?: boolean;
};

export const GussetTestCard: React.FC<GussetTestProps> = ({
  scale = 1,
  bow = 0,
  markers = true,
}) => {
  const camera: Camera =
    scale === 1
      ? CAMERA_B0
      : {
          scale,
          anchorB0: { x: ANCHORS.P2.x, y: ANCHORS.P2.y },
          anchorScreen: { x: ANCHORS.P2.x, y: ANCHORS.P2.y },
        };

  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ display: "block" }}>
        <GussetB0 camera={camera} bow={bow} markers={markers} edgeColor={bow > 0 ? C.amber : C.text} />
        <text x={96} y={74} fontFamily='"Noto Sans SC","Microsoft YaHei",sans-serif' fontSize={14} fill={C.sub}>
          T01 组件测试卡 ｜ 非正式镜头
        </text>
        <text x={96} y={1032} fontFamily='"Noto Sans SC","Microsoft YaHei",sans-serif' fontSize={13} fill={C.sub}>
          {`scale=${scale.toFixed(2)} · bow=${bow} · markers=${markers ? "on" : "off"} · 仅用于组件几何验证`}
        </text>
      </svg>
    </AbsoluteFill>
  );
};
