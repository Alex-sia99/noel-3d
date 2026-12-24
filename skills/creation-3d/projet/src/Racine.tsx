import React from "react";
import { Composition } from "remotion";
import { DUREE, Exemple } from "./Exemple";

export const Racine: React.FC = () => (
  <Composition id="Exemple" component={Exemple} fps={30} width={1920} height={1080} durationInFrames={Math.round(DUREE * 30)} />
);
