import React from "react";
import { Composition } from "remotion";
import { P01ColdOpen } from "./scenes/P01ColdOpen";
import { P02BridgeRiver } from "./scenes/P02BridgeRiver";
import { P03Collapse } from "./scenes/P03Collapse";
import { P04Camera } from "./scenes/P04Camera";
import { P05Debris } from "./scenes/P05Debris";
import { Act1 } from "./scenes/Act1";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="wpa-p01" component={P01ColdOpen} durationInFrames={360} fps={30} width={1920} height={1080} />
      <Composition id="wpa-p02" component={P02BridgeRiver} durationInFrames={600} fps={30} width={1920} height={1080} />
      <Composition id="wpa-p03" component={P03Collapse} durationInFrames={540} fps={30} width={1920} height={1080} />
      <Composition id="wpa-p04" component={P04Camera} durationInFrames={540} fps={30} width={1920} height={1080} />
      <Composition id="wpa-p05" component={P05Debris} durationInFrames={540} fps={30} width={1920} height={1080} />
      <Composition id="wpa-act1" component={Act1} durationInFrames={2580} fps={30} width={1920} height={1080} />
    </>
  );
};
