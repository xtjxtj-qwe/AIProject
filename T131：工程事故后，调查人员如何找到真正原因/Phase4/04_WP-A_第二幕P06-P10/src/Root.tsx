import React from "react";
import { Composition } from "remotion";
import { W, H } from "./theme";
import { P06StructureLesson } from "./scenes/P06StructureLesson";
import { P07TwoRecords } from "./scenes/P07TwoRecords";
import { P08MeasurementMethod } from "./scenes/P08MeasurementMethod";
import { P09CalibrationDeflection } from "./scenes/P09CalibrationDeflection";
import { P10RangeAndSixteenEnds } from "./scenes/P10RangeAndSixteenEnds";
import { Act2 } from "./scenes/Act2";

const FPS = 30;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="p06-truss-node-plate" component={P06StructureLesson} durationInFrames={540} fps={FPS} width={W} height={H} />
      <Composition id="p07-records-1999-2003" component={P07TwoRecords} durationInFrames={540} fps={FPS} width={W} height={H} />
      <Composition id="p08-measurement-method" component={P08MeasurementMethod} durationInFrames={540} fps={FPS} width={W} height={H} />
      <Composition id="p09-calibration-deflection" component={P09CalibrationDeflection} durationInFrames={540} fps={FPS} width={W} height={H} />
      <Composition id="p10-range-sixteen-ends" component={P10RangeAndSixteenEnds} durationInFrames={600} fps={FPS} width={W} height={H} />
      <Composition id="wpa-act2-p06-p10" component={Act2} durationInFrames={2760} fps={FPS} width={W} height={H} />
    </>
  );
};
