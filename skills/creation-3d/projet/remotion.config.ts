import { Config } from "@remotion/cli/config";
// « angle » = la vraie carte graphique ; sans lui, la 3D est calculée par le processeur, dix fois plus lentement
Config.setChromiumOpenGlRenderer("angle");
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
