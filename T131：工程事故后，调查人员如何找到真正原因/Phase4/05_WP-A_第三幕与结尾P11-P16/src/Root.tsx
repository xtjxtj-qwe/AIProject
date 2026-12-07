import React from "react";
import { Composition } from "remotion";
import { Act3, Act3WithEnd } from "./scenes/Act3";
import { P11DesignDocuments } from "./scenes/P11DesignDocuments";
import { P12MeasuredVsSet } from "./scenes/P12MeasuredVsSet";
import { P13FlatCondition } from "./scenes/P13FlatCondition";
import { P14BowedCondition } from "./scenes/P14BowedCondition";
import { P15DirectionCompare } from "./scenes/P15DirectionCompare";
import { P16Conclusion } from "./scenes/P16Conclusion";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="p11-design-documents" component={P11DesignDocuments} durationInFrames={540} fps={30} width={1920} height={1080} />
    <Composition id="p12-measured-vs-set" component={P12MeasuredVsSet} durationInFrames={540} fps={30} width={1920} height={1080} />
    <Composition id="p13-flat-condition" component={P13FlatCondition} durationInFrames={480} fps={30} width={1920} height={1080} />
    <Composition id="p14-bowed-condition" component={P14BowedCondition} durationInFrames={480} fps={30} width={1920} height={1080} />
    <Composition id="p15-direction-compare" component={P15DirectionCompare} durationInFrames={540} fps={30} width={1920} height={1080} />
    <Composition id="p16-conclusion" component={P16Conclusion} durationInFrames={720} fps={30} width={1920} height={1080} />
    <Composition id="wpa-act3-p11-p15" component={Act3} durationInFrames={2580} fps={30} width={1920} height={1080} />
    <Composition id="wpa-act3-end-p11-p16" component={Act3WithEnd} durationInFrames={3300} fps={30} width={1920} height={1080} />
  </>
);
