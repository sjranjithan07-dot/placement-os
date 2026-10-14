import React from "react";
import { Composition } from "remotion";
import { PlacementOSPresentation } from "./PlacementOSPresentation";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="PlacementOSPresentation"
        component={PlacementOSPresentation}
        durationInFrames={9000}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
