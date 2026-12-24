import { Config } from "@remotion/cli/config";
// « angle » = la vraie carte graphique ; sans lui, la 3D est calculée par le processeur, dix fois plus lentement
Config.setChromiumOpenGlRenderer("angle");
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setDelayRenderTimeoutInMilliseconds(120000);   // première image longue sur un ordinateur modeste : sans ça, échec au bout de 30 s
