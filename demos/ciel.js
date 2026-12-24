/** CIEL — un fond uni derrière le chalet ; puis un dôme : dégradé, étoiles, lune et aurore qui ondule. */
export default {
  mode: "fondu", pose: 1.5,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "nuit", fov: 42, pos: [0.2, 0.7, 6.2], vise: [0.1, 1.75, 0], etendue: 5 }); p.ciel.visible = false;
    const U = { t: { value: 0 }, a: { value: 0 } }, D = p.ajouter(new T.Mesh(new T.SphereGeometry(45, 48, 32), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: U, vertexShader: "varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
      fragmentShader: `uniform float t,a; varying vec3 d; float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);} float b(vec2 p){vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){ vec3 n=normalize(d); float y=max(n.y,0.); vec3 c=mix(vec3(.10,.24,.30),vec3(.012,.03,.10),smoothstep(0.,.42,y)); c+=vec3(.5,.2,.08)*exp(-y*22.)*.5;
      vec2 s=vec2(atan(n.x,-n.z),n.y)*62.; vec2 i=floor(s); float r=h(i); vec2 q=fract(s)-.5-(vec2(h(i+3.),h(i+7.))-.5)*.6; float e=step(.86,r)*smoothstep(.13*r,.0,length(q))*(.55+.45*sin(t*2.6+r*90.)); c+=vec3(.9,.95,1.)*e*smoothstep(.02,.2,y)*1.4;
      float x=atan(n.x,-n.z); for(int j=0;j<3;j++){ float J=float(j); float l=.19+J*.105+.055*sin(x*3.1+t*.35+J*2.)+.05*(b(vec2(x*3.+J*5.,t*.22))-.5); float hh=y-l; float v=smoothstep(-.012,.006,hh)*exp(-max(hh,0.)*(9.+J*2.)); v*=.45+.75*b(vec2(x*26.+J*9.+sin(t*.4)*1.5,t*.5)); v*=smoothstep(1.15,.25,abs(x+.15-J*.12)); c+=mix(vec3(.08,.95,.48),vec3(.42,.22,.95),clamp(hh*4.6,0.,1.))*v*(.62-J*.13); }
      vec3 L=normalize(vec3(.40,.60,-1.)); float m=dot(n,L); vec3 lu=vec3(1.,.96,.84)*(smoothstep(.99925,.9994,m)*(.86+.14*b(n.xy*70.))); c=mix(c,lu*1.15,smoothstep(.99925,.9994,m)); c+=vec3(1.,.9,.7)*pow(max(m,0.),420.)*.35;
      c=mix(vec3(.105,.20,.25),c,a); gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` }))); D.renderOrder = -9; D.frustumCulled = false;
    const ch = p.ajouter(k.chalet(1.25)); ch.position.set(1.15, 0, -0.7); ch.rotation.y = -0.4; [[-2.7, -1.2, 2.6], [-1.5, -2.6, 2.3], [3.4, -2.4, 2.9], [-4, -2.6, 3], [0, -4.2, 2.2]].forEach(([x, z, h], i) => { const s = p.ajouter(k.sapin(h, { guirlande: false, etoile: false })); s.position.set(x, 0, z); s.rotation.y = i; });
    const b = p.ajouter(k.bonhomme({ echarpe: k.PAL.or })); b.position.set(-0.75, 0, 1.0); b.scale.setScalar(0.72); b.rotation.y = 2.75;
    return {
      plateau: p,
      image(a, t) {
        p.ambiance("nuit"); p.scene.fog.color.set("#1b3a44"); p.hemi.color.set("#86a6dc").lerp(new T.Color("#7fd6c0"), 0.6 * a); p.hemi.intensity = 0.85; p.soleil.position.set(2.5, 5, -3); p.soleil.intensity = 1.3; U.t.value = t; U.a.value = a; const r = k.poses.repos(t); b.poser({ ...r, tete: [-0.42 * a, 0, 0] }); this.fx.bloom = 0.35 * a;
      },
    };
  },
};
