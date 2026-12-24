/** Scene — ciel en dégradé, soleil (ou lune) avec ombres portées nettes, caméra posée par position + point visé. */
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";

export const Sky: React.FC<{ top?: string; bottom?: string; radius?: number }> = ({ top = "#4f9be8", bottom = "#cfe8fb", radius = 400 }) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { a: { value: new THREE.Color(top) }, b: { value: new THREE.Color(bottom) } },
    vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying vec3 vP; uniform vec3 a, b; void main(){ float k = smoothstep(-0.05, 0.75, vP.y); gl_FragColor = vec4(mix(b, a, k), 1.0);
#include <colorspace_fragment>
}`,
  }), [top, bottom]);
  return <mesh material={mat} renderOrder={-10}><sphereGeometry args={[radius, 32, 16]} /></mesh>;
};

export const Sun: React.FC<{ dir?: [number, number, number]; target?: [number, number, number]; intensity?: number; color?: string; ambient?: number; sky?: string; ground?: string; size?: number; far?: number }> = ({ dir = [4, 8, 5], target = [0, 0, 0], intensity = 2.3, color = "#fff4e0", ambient = 1.25, sky = "#dcecff", ground = "#8a8f80", size = 12, far = 60 }) => {
  const light = useMemo(() => {
    const l = new THREE.DirectionalLight(color, intensity);
    l.castShadow = true; l.shadow.mapSize.set(4096, 4096); l.shadow.bias = -0.0004; l.shadow.normalBias = 0.02;
    const c = l.shadow.camera; c.left = -size; c.right = size; c.top = size; c.bottom = -size; c.near = 0.5; c.far = far; c.updateProjectionMatrix();
    return l;
  }, [color, intensity, size, far]);
  light.position.set(target[0] + dir[0] * 3, target[1] + dir[1] * 3, target[2] + dir[2] * 3);
  light.target.position.set(target[0], target[1], target[2]);
  light.target.updateMatrixWorld();
  return (
    <>
      <primitive object={light} />
      <primitive object={light.target} />
      <hemisphereLight args={[sky, ground, ambient]} />
    </>
  );
};

/** caméra posée par position + point visé + champ vertical (degrés) */
/** `shift` : décentrement vertical (fraction de la hauteur d'image, > 0 = cadre remonté) — viser à l'horizontale et monter le
 *  cadre garde les verticales droites (pas de personnages qui penchent au bord quand on filme un géant en contre-plongée) */
export const Cam: React.FC<{ p: [number, number, number]; look: [number, number, number]; fov?: number; roll?: number; near?: number; far?: number; shift?: number }> = ({ p, look, fov = 40, roll = 0, near = 0.05, far = 1200, shift = 0 }) => {
  const { camera, size } = useThree();
  useLayoutEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.position.set(p[0], p[1], p[2]); cam.up.set(Math.sin(roll), Math.cos(roll), 0); cam.lookAt(look[0], look[1], look[2]);
    cam.fov = fov; cam.near = near; cam.far = far; cam.aspect = size.width / size.height;
    if (shift) cam.setViewOffset(size.width, size.height, 0, -shift * size.height, size.width, size.height);
    else if (cam.view?.enabled) cam.clearViewOffset();
    cam.updateProjectionMatrix();
  });
  return null;
};
