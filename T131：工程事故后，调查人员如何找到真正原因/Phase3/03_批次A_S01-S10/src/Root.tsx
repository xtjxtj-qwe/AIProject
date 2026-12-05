import React from "react";
import { Composition, Sequence } from "remotion";
import { H, W } from "./theme";
import { BridgeOverview } from "./scenes/BridgeOverview";
import { NodeLayers } from "./scenes/NodeLayers";
import { RefLine, Perspective, Deflection } from "./scenes/MeasureSteps";
import { ScaleCalibration } from "./scenes/ScaleCalibration";
import { RangeResult } from "./scenes/RangeResult";
import { EndGrid } from "./scenes/EndGrid";
import { PhotoPlaceholder } from "./components/PhotoPlaceholder";
import { PhotoArchive } from "./scenes/PhotoArchive";
import { GussetTestCard } from "./t01/GussetTestCard";

const FPS = 30;

/** 单镜头通用包装 */
const Shot: React.FC<{ children: React.ReactNode; frames: number }> = ({ children, frames }) => (
  <Sequence durationInFrames={frames}>{children}</Sequence>
);

const PhotoA: React.FC = () => <PhotoArchive />;

const PhotoB: React.FC = () => (
  <PhotoPlaceholder
    duration={150}
    zoomTo={2.6}
    note="C1 候选素材已入库；正式画面方案（画幅与推近倍率）未定、正式使用状态待确认；此处仅以取景框示意，不嵌入照片、不使用任何替代影像。"
  />
);

/** 批次 A 结构版整条时间线（1200 帧） */
const BatchA: React.FC = () => (
  <>
    <Sequence from={0} durationInFrames={90}>
      <PhotoA />
    </Sequence>
    <Sequence from={90} durationInFrames={150}>
      <PhotoB />
    </Sequence>
    <Sequence from={240} durationInFrames={120}>
      <BridgeOverview />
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
