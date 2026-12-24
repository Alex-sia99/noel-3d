/** EAU — un lac comme une plaque bleue ; vagues, reflet de la lune, couleur qui change avec l'angle, écume contre la rive. */
export default {
  mode: "fondu", pose: 1,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "nuit", sol: false, fov: 34, pos: [0, 1.7, 6.2], vise: [0, 0.75, -1.5], etendue: 4.5 });
    const lune = new T.Vector3(1.3, 4.0, -14), LM = p.ajouter(k.maille(new T.SphereGeometry(0.62, 32, 20), new T.MeshBasicMaterial({ color: "#fff8e2", fog: false }))); LM.position.copy(lune); LM.castShadow = false; const ha = p.ajouter(k.halo(2.6, "#ffe9b8", 0.5)); ha.position.copy(lune); ha.material.fog = false;
    const rive = (x) => 2.0 + Math.sin(x * 0.9 + 0.6) * 0.32 + Math.sin(x * 2.3) * 0.1; // bord de l'eau (z), côté caméra
    const g = new T.PlaneGeometry(26, 20, 130, 100); g.rotateX(-Math.PI / 2); g.translate(0, 0, -6);
    const U = { t: { value: 0 }, a: { value: 0 }, lune: { value: lune } }, M = new T.ShaderMaterial({ uniforms: U, vertexShader: `uniform float t,a; varying vec3 w; varying float hv; float onde(vec2 q){ return .055*sin(q.x*1.7+t*1.3)+.045*sin(q.x*-1.1+q.y*2.1+t*1.6)+.022*sin(q.x*3.7+q.y*3.1-t*2.4)+.014*sin(q.y*6.3+q.x*2.-t*3.1); } void main(){ vec3 p=position; hv=onde(p.xz)*a; p.y+=hv; w=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
      fragmentShader: `uniform float t,a; uniform vec3 lune; varying vec3 w; varying float hv; float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);} float b(vec2 p){vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float ond(vec2 q){ return .055*sin(q.x*1.7+t*1.3)+.045*sin(q.x*-1.1+q.y*2.1+t*1.6)+.022*sin(q.x*3.7+q.y*3.1-t*2.4)+.014*sin(q.y*6.3+q.x*2.-t*3.1)+.012*b(q*5.+vec2(t*.7,-t*.5))+.006*b(q*13.-vec2(t*.9,t*.4)); }
      void main(){ vec2 q=w.xz; float e=.03; vec3 n=normalize(vec3((ond(q-vec2(e,0))-ond(q+vec2(e,0)))/(2.*e),1.,(ond(q-vec2(0,e))-ond(q+vec2(0,e)))/(2.*e))); n=normalize(mix(vec3(0,1,0),n,a)); vec3 v=normalize(cameraPosition-w), r=reflect(-v,n); float F=.03+.97*pow(1.-max(dot(n,v),0.),4.);
      vec3 ciel=mix(vec3(.10,.30,.36),vec3(.012,.05,.09),clamp(r.y*1.8,0.,1.)); vec3 fond=mix(vec3(.004,.05,.075),vec3(.01,.16,.17),clamp(hv*7.+.45,0.,1.)); vec3 c=mix(fond,ciel,F); vec3 L=normalize(lune-w); float s=max(dot(r,L),0.); c+=vec3(1.,.86,.58)*(pow(s,900.)*14.+pow(s,90.)*.9);
      float bord=2.0+sin(q.x*.9+.6)*.32+sin(q.x*2.3)*.1, d=bord-q.y, m=.16+.1*sin(t*1.2+q.x*.8); float ec=smoothstep(m+.16,m-.05,d+(b(q*9.+t*.25)-.5)*.22)+.7*smoothstep(.05,.0,abs(d-.62-.1*sin(t*.9+q.x))-.03*b(q*6.))*b(q*7.+3.); c=mix(c,vec3(.82,.92,1.),clamp(ec,0.,1.)*.85);
      vec3 plat=vec3(.035,.22,.55); gl_FragColor=vec4(mix(plat,c,a),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` }); const eau = p.ajouter(new T.Mesh(g, M)); eau.frustumCulled = false;
    const rg = new T.PlaneGeometry(26, 6, 160, 24); rg.rotateX(-Math.PI / 2); { const P = rg.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), v = (P.getZ(i) + 3) / 6, z = rive(x) - 0.25 + v * 6; P.setZ(i, z); P.setY(i, -0.1 + Math.min(0.32, v * 2.6) + k.bruit(x * 1.4, z * 1.4) * 0.1 * v); } rg.computeVertexNormals(); } const ri = p.ajouter(k.maille(rg, k.mat("#dfe9f8", { rugosite: 1 }))); ri.castShadow = false;
    for (let i = 0; i < 11; i++) { const s = p.ajouter(k.sapin(1.7 + ((i * 7) % 5) * 0.3, { guirlande: false, etoile: false })); s.position.set((i - 5) * 1.75, -0.1, -13.6 - (i % 2)); }
    const bq = new T.Group(), bois = k.mat("#a8683a", { rugosite: 0.7 }), q = new T.Shape(); q.moveTo(-0.85, 0.16); q.quadraticCurveTo(-0.75, -0.14, -0.3, -0.16); q.lineTo(0.3, -0.16); q.quadraticCurveTo(0.75, -0.14, 0.95, 0.24); q.quadraticCurveTo(0, 0.08, -0.85, 0.16); bq.add(k.maille(new T.ExtrudeGeometry(q, { depth: 0.44, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 4 }).translate(0, 0, -0.22), bois)); const ch = k.maille(k.boite(1.1, 0.03, 0.36, 0.01), k.mat("#5a3320")); ch.position.y = 0.17; bq.add(ch); const c1 = k.cadeau(0.34); c1.position.set(-0.3, 0.18, 0); const c2 = k.cadeau(0.26, { papier: k.PAL.sapin }); c2.position.set(0.12, 0.18, 0.02); c2.rotation.y = 0.4; bq.add(c1, c2); p.scene.add(bq);
    const on = (x, z, t) => 0.055 * Math.sin(x * 1.7 + t * 1.3) + 0.045 * Math.sin(-x * 1.1 + z * 2.1 + t * 1.6) + 0.022 * Math.sin(x * 3.7 + z * 3.1 - t * 2.4);
    return {
      plateau: p,
      image(a, t) {
        p.ambiance({ ...k.AMBIANCES.nuit, brume: [14, 40] }); p.soleil.position.set(1.5, 4.5, -4); p.soleil.intensity = 1.4; p.soleil.shadow.intensity = 0.6; U.t.value = t; U.a.value = a; const x = -0.75, z = -0.2, h = on(x, z, t) * a; bq.position.set(x, 0.1 + h, z); bq.rotation.set((on(x, z - 0.3, t) - on(x, z + 0.3, t)) * a, 0.35, (on(x + 0.6, z, t) - on(x - 0.6, z, t)) * 0.9 * a); this.fx.bloom = 0.3 * a;
      },
    };
  },
};
