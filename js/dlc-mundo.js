'use strict';
// ===== DLC Imperialismo Interdimensional: o espaço entre as dimensões, os portais e os inimigos =====
const OURO = '#ffb93a';
// ----- ruído em JavaScript, para dar forma às pedras -----
const rz3 = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
function rd3(x, y, z) { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = suave(x - i), g = suave(y - j), h = suave(z - k), L = lerp; return L(L(L(rz3(i, j, k), rz3(i + 1, j, k), f), L(rz3(i, j + 1, k), rz3(i + 1, j + 1, k), f), g), L(L(rz3(i, j, k + 1), rz3(i + 1, j, k + 1), f), L(rz3(i, j + 1, k + 1), rz3(i + 1, j + 1, k + 1), f), g), h); }
const fb3 = (x, y, z, n = 4) => { let a = .5, s = 0; for (let i = 0; i < n; i++) { s += a * rd3(x, y, z); x = x * 2.03 + 5.1; y = y * 2.03 + 1.7; z = z * 2.03 + 3.3; a *= .5; } return s; };
// ----- material de rocha: camadas, rachaduras e relevo de verdade -----
// tema: 0 rocha cinza, 1 areia por cima, 2 musgo e pedras de calçada, 3 rocha vulcânica com energia roxa
function matRocha(tema = 0) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, side: THREE.DoubleSide }); m.extensions = { derivatives: true }; m.userData.t = { value: 0 };
  m.onBeforeCompile = s => {
    s.uniforms.uT = m.userData.t;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;varying vec3 vWn;').replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
mat4 mM=modelMatrix*instanceMatrix;
#else
mat4 mM=modelMatrix;
#endif
vWp=(mM*vec4(position,1.)).xyz;vWn=normalize(mat3(mM)*normal);`);
    s.fragmentShader = `#define TEMA ${tema}\n` + s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;varying vec3 vWn;uniform float uT;' + GLSL_RUIDO)
      .replace('#include <color_fragment>', `#include <color_fragment>
vec3 aw=abs(vWn);vec2 q=aw.y>.6?vWp.xz:(aw.x>aw.z?vWp.zy:vWp.xy);float topo=smoothstep(.72,.9,vWn.y)*step(-1.2,vWp.y);
float a1=fbm(q*.34),a2=fbm(q*1.7+3.),a3=n2(q*13.),rr=racha(q*.23+vec2(a1,a2)*1.5+2.),r2=racha(q*.9+vec2(a2,a1)*1.2),mr=smoothstep(.42,.62,fbm(q*.13+31.));float gr=max((1.-smoothstep(0.,.035+.03*a2,rr))*mr,(1.-smoothstep(0.,.09,r2))*.4*smoothstep(.5,.68,fbm(q*.3+17.)));
float cam=topo>.5?0.:.5+.5*sin(vWp.y*2.3+a1*9.);
float alt=a1*.6+a2*.34+a3*.022-(1.-smoothstep(0.,.12,rr))*mr*.16+cam*.12+n2(q*5.3)*.018;float asp=.92;
float pe=smoothstep(.6,.74,n2(q*5.3+a2*3.)*.6+a3*.4);diffuseColor.rgb*=.5*(.34+.75*a1+.6*a2)*(.9+.18*a3)*(1.-.7*gr)*(1.+.1*pe)*mix(1.,.74+.42*cam,1.-topo);
vec3 luz=vec3(0.);
#if TEMA==1
float ar=topo*smoothstep(.34,.5,fbm(q*.21+7.)+a2*.12);float on=sin(q.x*3.1+q.y*5.2+a1*14.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.46,.32,.17)*(.72+.36*a2+.16*a3),ar);alt=mix(alt,a1*.4+on*.028+a3*.02,ar);
#elif TEMA==2
vec2 k=q*1.25;float cp=racha(k),jt=1.-smoothstep(.03,.13,cp);float cal=topo*(1.-smoothstep(.40,.52,fbm(q*.17+4.)));float tn=h21(floor(k*1.3));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.2,.185,.165)*(.6+.8*a2)*(.8+.3*a3)*(1.-.75*jt),cal);alt=mix(alt,smoothstep(0.,.32,cp)*.16+a3*.02,cal);
float mu=topo*(1.-cal*.75)*smoothstep(.42,.6,fbm(q*.45+12.)+a3*.1)+(1.-topo)*smoothstep(-2.6,-.2,vWp.y)*smoothstep(.45,.6,a2)*.8;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.055,.085,.022)*(.6+1.1*a3+.5*a2),clamp(mu,0.,1.));alt+=mu*a3*.09;
#elif TEMA==3
float ob=smoothstep(.4,.62,fbm(q*.3+9.));asp=mix(.9,.24,ob);diffuseColor.rgb*=mix(1.,.45,ob);float vei=1.-smoothstep(0.,.03,rr);float lig=smoothstep(.5,.66,fbm(q*.15+21.));luz=vec3(.42,.07,1.)*vei*lig*(1.5+.6*sin(uT*1.6+vWp.x*.3+vWp.z*.25));
#endif
`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(asp+(a3-.5)*.16,.1,1.);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{vec3 X=dFdx(-vViewPosition),Y=dFdy(-vViewPosition);vec3 A=cross(Y,normal),B=cross(normal,X);float D=dot(X,A);float k=exp(-length(vViewPosition)*.02)*.85;vec3 g=sign(D)*(clamp(dFdx(alt),-.2,.2)*A+clamp(dFdy(alt),-.2,.2)*B);normal=normalize(abs(D)*normal-k*g);}`)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=luz;');
  }; return m;
}
// uma ilha de pedra: topo plano (y = 0) e a parte de baixo pontuda e irregular
const contorno = (R, s, a) => R * (1 + .055 * Math.sin(a * 3 + s) + .04 * Math.sin(a * 5 - s * 2) + .022 * Math.sin(a * 11 + s * 3));
function geoIlha(R, s, cor) {
  const N = 128, KT = 16, KB = 24, P = [], K = [], I = [], c = C(cor), H = R * .95;
  for (let k = 0; k <= KT + KB; k++) for (let j = 0; j <= N; j++) {
    const a = (j % N) / N * TAU, b = contorno(R, s, a), cs = Math.sin(a), sn = Math.cos(a); let r, y;
    if (k <= KT) { const u = k / KT; r = b * u; y = u > .97 ? -.05 : 0; }
    else { const u = (k - KT) / KB, n = fb3(cs * 2.4 + s, u * 3.2, sn * 2.4), n2 = fb3(cs * 6 + s, u * 9, sn * 6, 3); r = b * (1 + .05 * Math.sin(u * 3)) * Math.pow(1 - u, .62 + n * .75) * (.8 + n * .5) + (n2 - .45) * 2.6 * (1 - u); if (k === KT + 1) r = b + (n2 - .3) * .7; if (k === KT + KB) r = .02; y = -.3 - Math.pow(u, 1.15) * H * (.72 + n * .62); }
    P.push(cs * Math.max(0, r), y, sn * Math.max(0, r)); const q = k <= KT ? 1 : lerp(.95, .5, (k - KT) / KB); K.push(c.r * q, c.g * q, c.b * q);
  }
  const w = N + 1; for (let k = 0; k < KT + KB; k++) for (let j = 0; j < N; j++) { const a = k * w + j; I.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I); g.computeVertexNormals();
  const n = g.attributes.normal; for (let k = 0; k <= KT + KB; k++) { const a = k * w, b = a + N; if (k < KT) { for (let j = 0; j <= N; j++) n.setXYZ(a + j, 0, 1, 0); continue; } const x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z) || 1; n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); }
  return g;
}
function geoPedra(s, cor = '#8d8a88', plano = 0) { // pedra solta; plano: topo cortado (para a ponte)
  const g = new THREE.SphereGeometry(1, 26, 18), P = g.attributes.position, K = [], c = C(cor); for (let i = 0; i < P.count; i++) { let x = P.getX(i), y = P.getY(i), z = P.getZ(i); const e = Math.max(Math.abs(x), Math.abs(y), Math.abs(z)), k = lerp(1, .8 / e, .55) * (.62 + .8 * fb3(x * 1.5 + s * 7, y * 1.5, z * 1.5 + s * 3)); x *= k; y *= k; z *= k; if (plano && y > .1) y = .1 + (y - .1) * .04; P.setXYZ(i, x, y, z); K.push(c.r, c.g, c.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.computeVertexNormals(); return g;
}
// ----- céu: estrelas, nebulosa dourada e roxa e um sol distante -----
const GLSL_3D = `float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float r3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float f3(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*r3(p);p=p*2.04+vec3(3.1,1.7,4.3);a*=.5;}return s;}`;
const SOL_D = [.62, .42, -.42];
let NEBULA = null;
function ceuEspaco() { // a nebulosa é desenhada uma vez num cubo; estrelas e sol ficam ao vivo
  const vs = 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', geoC = new THREE.SphereGeometry(420, 48, 32);
  if (!NEBULA) {
    const mb = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, toneMapped: false, blending: THREE.NoBlending, vertexShader: vs, fragmentShader: 'varying vec3 d;' + GLSL_3D + `
void main(){vec3 n=normalize(d);float w=f3(n*1.6+4.);vec3 p=n*2.1+w*1.3;float a=f3(p),b=f3(p*2.1+a*1.6),f=smoothstep(.62,.0,abs(dot(n,normalize(vec3(.25,.82,.42)))+.18*(w-.5)));
vec3 c=vec3(.0025,.003,.008);float nb=smoothstep(.38,.8,a*.6+b*.5)*(.25+f);c+=mix(vec3(.09,.022,.2),vec3(.5,.2,.045),smoothstep(.42,.66,b+.1*n.y))*nb*1.25;c+=vec3(.02,.09,.2)*pow(a,3.)*(1.-f)*1.7;c+=vec3(1.,.62,.28)*pow(nb,4.)*.65;
float po=smoothstep(.5,.72,f3(n*4.3+9.))*f;c*=1.-.82*po;gl_FragColor=vec4(c,po);}` });
    const s = new THREE.Scene(), o = new THREE.Mesh(geoC, mb); o.frustumCulled = false; s.add(o); NEBULA = new THREE.WebGLCubeRenderTarget(768, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, generateMipmaps: false }); const cc = new THREE.CubeCamera(1, 900, NEBULA), en = R.outputEncoding, tm = R.toneMapping; R.outputEncoding = THREE.LinearEncoding; R.toneMapping = THREE.NoToneMapping; cc.update(R, s); R.outputEncoding = en; R.toneMapping = tm; mb.dispose();
  }
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { t: { value: 0 }, s: { value: v3(...SOL_D).normalize() }, nv: { value: NEBULA.texture } }, vertexShader: vs,
    fragmentShader: 'varying vec3 d;uniform float t;uniform vec3 s;uniform samplerCube nv;' + GLSL_3D + `
vec3 est(vec3 n,float k,float lim,float tam){vec3 q=n*k,i=floor(q),f=fract(q)-.5;float r=h3(i+.5);if(r<lim)return vec3(0.);vec3 o=(vec3(h3(i+7.1),h3(i+3.7),h3(i+9.3))-.5)*.6;float l=length(f-o),b=smoothstep(tam,0.,l);float br=(r-lim)/(1.-lim);return mix(vec3(.65,.78,1.),vec3(1.,.82,.6),h3(i+1.9))*b*b*(.35+2.6*br*br)*(.86+.14*sin(t*2.+r*900.));}
void main(){vec3 n=normalize(d);vec4 z=textureCube(nv,n);vec3 c=z.rgb;float f=smoothstep(.62,0.,abs(dot(n,normalize(vec3(.25,.82,.42)))));
vec3 e=est(n,60.,.93,.2)+est(n,130.,.9,.26)*.7+est(n,240.,.86,.34)*(.35+f*.7);c+=e*(1.-.75*z.a);
float g=max(dot(n,s),0.);c+=vec3(1.,.72,.4)*(pow(g,900.)*30.+pow(g,60.)*.42+pow(g,8.)*.09);gl_FragColor=vec4(c,1.);\n#include <encodings_fragment>\n}` });
  const o = new THREE.Mesh(geoC, m); o.renderOrder = -10; o.frustumCulled = false; return o;
}
function planeta(R, cor1, cor2, anel) {
  const g = new THREE.Group(), S = { value: v3(...SOL_D).normalize() }, m = new THREE.ShaderMaterial({ fog: false, uniforms: { s: S, a: { value: C(cor1) }, b: { value: C(cor2) } }, vertexShader: 'varying vec3 n,p,v;void main(){p=position;n=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);v=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: 'varying vec3 n,p,v;uniform vec3 s,a,b;' + GLSL_3D + `void main(){vec3 q=normalize(p);float w=f3(q*3.+vec3(0.,0.,2.));float k=f3(vec3(q.x*1.6+w,q.y*13.+w*2.4,q.z*1.6));vec3 c=mix(a,b,smoothstep(.28,.72,k));c*=.7+.6*f3(q*vec3(9.,30.,9.)+w*3.);float l=dot(normalize(n),s),d=smoothstep(-.12,.7,l);float r=pow(1.-max(dot(normalize(n),v),0.),3.);c=c*d*1.5+mix(a,vec3(1.,.75,.5),.5)*r*smoothstep(-.25,.5,l)*1.1;gl_FragColor=vec4(c+vec3(.003,.003,.006),1.);}` });
  g.add(new THREE.Mesh(new THREE.SphereGeometry(R, 64, 44), m));
  if (anel) { const q = new THREE.Mesh(new THREE.RingGeometry(R * 1.35, R * 2.15, 128, 1), new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, fog: false, uniforms: { R: { value: R }, a: { value: C(cor2) } }, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;uniform float R;uniform vec3 a;' + GLSL_3D + 'void main(){float r=length(p.xy)/R;float k=r3(vec3(r*26.,1.,1.))*.6+r3(vec3(r*90.,4.,2.))*.4;float e=smoothstep(1.35,1.42,r)*smoothstep(2.15,2.,r)*(1.-smoothstep(.02,.0,abs(r-1.78)));gl_FragColor=vec4(a*(.7+.9*k),e*smoothstep(.15,.75,k)*.85);}' })); q.rotation.x = 1.36; q.rotation.y = .28; g.add(q); }
  return g;
}
// ----- as outras dimensões: pequenas cenas 3D fotografadas para aparecer dentro dos portais -----
const VISTA = {};
function arcada(c, R, n, y, h, cor, corE, esc = 1, quebra = 0) { // parede redonda com arcos escuros
  for (let i = 0; i < n; i++) { const a = i / n * TAU, L = TAU * R / n, x = Math.sin(a) * R, z = Math.cos(a) * R, m = new Molde(), T1 = p => Math.abs((p.y * 1.15 + 50) % 1 - .5) > .44 || Math.abs((p.x * .62 + (Math.floor(p.y * 1.15) % 2) * .5 + 50) % 1 - .5) > .46 ? pc : cor[(Math.floor(p.y * 1.15 + 90) * 7 + Math.floor(p.x * .62 + 60) * 3) % cor.length], w = L * .3, pc = T('#2c1d14', .95);
    const par = new THREE.BoxGeometry(1, 1, 1, 6, 14, 1); m.add(par, T1, { p: [-L / 2 + w / 2, h / 2, 0], s: [w, h, 1.6 * esc] }); m.add(par, T1, { p: [L / 2 - w / 2, h / 2, 0], s: [w, h, 1.6 * esc] }); m.add(par, T1, { p: [0, h * .88, 0], s: [L, h * .24, 1.6 * esc] }); m.add(caixa(), T('#070403', 1), { p: [0, h * .42, -.55 * esc], s: [L * .5, h * .84, .3] }); m.add(toro(.13, 18, Math.PI), T(corE, .85), { p: [0, h * .5, .8 * esc], s: [L * .22, h * .27, .5] });
    if (quebra) { const k = fb3(i * .7, 3, 1) * quebra; m.add(new THREE.BoxGeometry(1, 1, 1, 8, 8, 1), T1, { p: [0, h + k / 2, 0], s: [L * 1.02, k, 1.5 * esc] }); if (i % 3 === 0) m.add(geo('pd', () => new THREE.DodecahedronGeometry(1, 0)), cor[0], { p: [rnd(-1, 1), h + k, 0], s: [1.1, .8, .8], r: [rnd(3), rnd(3), 0] }); }
    c.junta(m, x, y, z, [0, a + Math.PI, 0]); }
}
const CENAS_V = {
  robo(c) { // metrópole de máquinas
    c.chao(400, 400, T('#14171c', .3, .6)); for (let i = 0; i < 90; i++) { const x = rnd(-90, 90), z = rnd(-150, -14); if (Math.abs(x) < 7) continue; const h = rnd(10, 60); c.predio(x, z, rnd(5, 11), h, rnd(5, 11), pick(['#39404a', '#2e343c', '#474e58'])); if (i % 4 === 0) c.S.add(cil(8), T('#ff5a2a', .3, 0, 5), { p: [x, h + 2, z], s: [.3, 5, .3] }); }
    for (let i = 0; i < 14; i++) c.S.add(caixa(), T(i % 2 ? '#ff7a2a' : '#4ad4ff', .3, 0, 6), { p: [(i % 2 ? 3.4 : -3.4), .1, -8 - i * 7], s: [.25, .12, 4] }); return { ceu: ['#120c18', '#b8481c', .2, 0, [0, .12, -1]], sol: ['#ff9a5a', 1.6, [-20, 24, -40]], amb: ['#8fa8d8', '#2a1a14', .8], cam: [0, 3.4, 10, 0, 9, -40, 58], nev: ['#6a3420', 20, 190] };
  },
  pirata(c) { // mar aberto com um galeão
    c.agua(0, 600, 600, '#0c2f38'); const m = new Molde(), w = p => Math.sin(p.y * 9) > .75 ? T('#1a0f08', .9) : T('#4a2c17', .8); m.add(loft([[-9, 1.2, 2.4, 1.6], [-7, 2.9, 2.6, .7], [0, 3.6, 2.6, 0], [7, 2.6, 2.5, .6], [10.5, .2, 1.6, 2]], { nu: 30, nv: 34, pow: 2.6 }).rotateX(Math.PI / 2).applyMatrix4(new THREE.Matrix4().makeScale(1, -1, 1)), w, { p: [0, 1.4, 0] }); m.add(caixa(), w, { p: [0, 4.6, -7.4], s: [5, 3, 4] });
    for (const [z, h] of [[-5, 15], [1, 18], [6.4, 13]]) { m.add(cil(8, .6), T('#2c1a0e', .9), { p: [0, h / 2 + 2, z], s: [.24, h, .24] }); for (const k of [.45, .74, .95]) { const q = (1.2 - k) * 9; m.add(loft([[-1.9, q * .56, .1, .2], [0, q * .53, .1, 1], [1.7, q * .47, .1, .1]], { nu: 20, nv: 10, pow: 4 }), T('#cfc1a2', .95), { p: [0, 2 + h * k, z] }); m.add(cil(6), T('#2c1a0e', .9), { p: [0, 3.8 + h * k, z], s: [.12, q, .12], r: [0, 0, Math.PI / 2] }); } } m.add(caixa(), T('#08080a', .9), { p: [1, 21.4, 1], s: [2, 1.2, .05] }); m.add(cil(8, .5), T('#2c1a0e', .9), { p: [0, 4, 12.6], s: [.2, 6, .2], r: [1.2, 0, 0] }); c.junta(m, -3, -.4, -26, [0, .85, .05], 1.15);
    for (const [x, z, s] of [[34, -90, 9], [46, -96, 13], [-60, -120, 12]]) c.S.add(geoPedra(x, '#777'), T('#2f3a2c', .95), { p: [x, 0, z], s: [s * 1.6, s, s] }); return { ceu: ['#2a4a78', '#f0a055', 0, 0, [.35, .1, -1]], sol: ['#ffbe7a', 2.6, [18, 10, -40]], amb: ['#9fc0e8', '#2a3a40', .9], cam: [3, 5, 9, -2, 7.5, -26, 58], nev: ['#c98a58', 60, 330] };
  },
  cavaleiro(c) { // castelo na colina
    const gr = p => T(Math.sin(p.x * .9) * Math.sin(p.z * .7) > .2 ? '#42602a' : '#527036', .95); c.S.add(new THREE.PlaneGeometry(500, 500, 60, 60).rotateX(-Math.PI / 2), gr, {}); const G1 = new THREE.SphereGeometry(1, 40, 20); c.S.add(G1, gr, { p: [0, -6, -52], s: [46, 17, 30] }); c.S.add(G1, gr, { p: [-70, -8, -110], s: [70, 26, 40] }); c.S.add(G1, gr, { p: [80, -8, -130], s: [80, 32, 40] });
    const pd = p => Math.abs((p.y * 1.3 + 40) % 1 - .5) > .42 ? T('#5d5850', .95) : T(Math.sin(Math.floor(p.y * 1.3) * 7 + Math.floor(p.x + p.z) * 3) > .2 ? '#a19885' : '#8d8473', .92), torre = (x, z, r, h) => { c.S.add(new THREE.CylinderGeometry(1, 1.12, 1, 20, 40), pd, { p: [x, 8 + h / 2, z], s: [r, h, r] }); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; c.S.add(caixa(), T('#8d8473', .95), { p: [x + Math.sin(a) * r, 8.6 + h, z + Math.cos(a) * r], s: [r * .4, 1.5, r * .4], r: [0, a, 0] }); } c.S.add(cone(16), T('#7a2a22', .85), { p: [x, 8 + h + r * 1.5, z], s: [r * .95, r * 2.6, r * .95] }); };
    torre(-13, -44, 3.4, 17); torre(13, -44, 3.4, 17); torre(-9, -60, 3.6, 24); torre(8, -62, 4.6, 32); torre(-3, -42, 2.4, 12); torre(3, -42, 2.4, 12); for (const [x, z, w, r] of [[-8, -43, 8, 0], [8, -43, 8, 0], [-12, -52, 16, 1.57], [12, -52, 16, 1.57]]) c.S.add(new THREE.BoxGeometry(1, 1, 1, 10, 14, 1), pd, { p: [x, 13, z], s: [w, 11, 1.8], r: [0, r, 0] }); c.S.add(caixa(), T('#0c0806', 1), { p: [0, 11, -41], s: [3.4, 6.4, .6] }); for (let i = 0; i < 26; i++) { const x = rnd(-40, 40), z = rnd(-30, -8); if (Math.abs(x) > 6) c.S.add(folha(), T(pick(['#2f4a22', '#3a5a28']), .95), { p: [x, 1.6, z], s: [1.6, rnd(2, 3.4), 1.6] }); }
    return { ceu: ['#3f78c4', '#dfe6ea', 0, 0, [-.5, .5, -1]], sol: ['#fff0d6', 2.8, [-26, 34, 14]], amb: ['#bcd4f4', '#4a5236', .9], cam: [0, 4.6, 6, 0, 14, -44, 58], nev: ['#c3d2dc', 60, 320] };
  },
  brutamonte(c) { // o vazio roxo
    const ob = p => T(fb3(p.x * .4, p.y * .4, p.z * .4) > .5 ? '#1c1624' : '#2b2436', .35, .2); c.S.add(new THREE.PlaneGeometry(300, 300, 70, 70).rotateX(-Math.PI / 2), ob); for (let i = 0; i < 70; i++) { const x = rnd(-70, 70), z = rnd(-120, -10); if (Math.abs(x) < 6) continue; const h = rnd(5, 34); c.S.add(geo('crs', () => new THREE.ConeGeometry(1, 1, 5).translate(0, .5, 0).toNonIndexed()), ob, { p: [x, -1, z], s: [rnd(1.4, 4), h, rnd(1.4, 4)], r: [rnd(-.25, .25), rnd(3), rnd(-.25, .25)] }); if (i % 3 === 0) c.cristal(x * .55 + Math.sign(x) * 4, z * .6, rnd(2, 4.5), false); }
    return { ceu: ['#08020f', '#4a1590', 1.6, 1, [0, .2, -1]], sol: ['#c69aff', 1.5, [-10, 30, -30]], amb: ['#8a5ad8', '#1a0e28', .9], cam: [0, 3, 8, 0, 9, -40, 58], nev: ['#1c0a34', 20, 170] };
  },
  coliseu(c, s) { // o coliseu do Imperador, com o Mega Fire cercado
    const ar = p => T(fb3(p.x * .3, 1, p.z * .3) > .5 ? '#a8824e' : '#94703f', .97); c.S.add(new THREE.CircleGeometry(80, 60).rotateX(-Math.PI / 2), ar); const tj = ['#8a5a3c', '#7a4c32', '#96674a', '#6e4430'].map(q => T(q, .9)), tj2 = ['#8a3f22', '#7c3820', '#96492a'].map(q => T(q, .9));
    arcada(c, 30, 26, 0, 9, tj, '#a87a58'); c.S.add(new THREE.CylinderGeometry(30.2, 29, 3.4, 120, 6, true), p => T(fb3(p.x, p.y * 3, p.z) > .52 ? '#c8952a' : '#a87618', .38, .75), { p: [0, 10.6, 0] }); arcada(c, 33, 30, 12.3, 6.5, tj2, '#b0663e', 1, 5); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; if (i % 2) c.S.add(caixa(), T('#0d0b0a', .9), { p: [Math.sin(a) * 28.6, 7.4, Math.cos(a) * 28.6], s: [1.7, 6, .08], r: [0, a, 0] }), c.S.add(caixa(), T(OURO, .4, .6, .2), { p: [Math.sin(a) * 28.5, 7.6, Math.cos(a) * 28.5], s: [.9, .9, .08], r: [0, a, Math.PI / 4] }); }
    const po = (r, x, z, yaw, pose, an) => { const u = { rig: r, pos: v3(x, 0, z), vel: v3(), st: {}, apoiado: true, poseArma: pose, an }; for (let i = 0; i < 40; i++) anima(u, .03); r.g.position.set(x, 0, z); r.g.rotation.y = yaw; s.add(r.g); return r; };
    const L = [po(MODELO.megafire('fogo'), 0, -8, .15, 'joelho')]; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .35; L.push(po(rigInv('imperio'), Math.sin(a) * 4.2, -8 + Math.cos(a) * 4.2, a + Math.PI, 'guarda')); }
    return { ceu: ['#5a3d78', '#ffb878', 0, 0, [.4, .2, -1]], sol: ['#ffd9a0', 3, [16, 22, 12]], amb: ['#ffd8c0', '#5a4028', .8], cam: [1.4, 2.5, .8, 0, 2.7, -12, 62], nev: ['#c99a70', 50, 200], rigs: L };
  }
};
function vista(k) {
  if (VISTA[k]) return VISTA[k]; const s = new THREE.Scene(), c = new Cena(9, 0), o = CENAS_V[k](c, s); c.fim({ ceu: o.ceu, env: .7 }); s.add(c.g); s.fog = new THREE.Fog(C(o.nev[0]), o.nev[1], o.nev[2]); const d = new THREE.DirectionalLight(C(o.sol[0]), o.sol[1]); d.position.set(...o.sol[2]); s.add(d, new THREE.HemisphereLight(C(o.amb[0]), C(o.amb[1]), o.amb[2])); if (o.rigs) { d.castShadow = true; Object.assign(d.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 90 }); d.shadow.mapSize.set(1024, 1024); d.shadow.normalBias = .03; }
  c.passo(.1); const e = new THREE.Scene(); e.add(new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), c.ceuM.material)); s.environment = pmrem.fromScene(e, .03).texture;
  const q = new THREE.PerspectiveCamera(o.cam[6], .8, .1, 900); q.position.set(o.cam[0], o.cam[1], o.cam[2]); q.lookAt(o.cam[3], o.cam[4], o.cam[5]); c.ceuM.position.copy(q.position);
  const rt = new (R.capabilities.isWebGL2 ? THREE.WebGLMultisampleRenderTarget : THREE.WebGLRenderTarget)(768, 960, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); s.updateMatrixWorld(true); R.setRenderTarget(rt); R.clear(); R.render(s, q); R.setRenderTarget(null);
  if (o.rigs) for (const r of o.rigs) { s.remove(r.g); solta(r); } s.traverse(x => { if (x.geometry && !Object.values(GEO).includes(x.geometry)) x.geometry.dispose(); if (x.material && x.material.dispose) x.material.dispose(); }); s.environment.dispose(); return VISTA[k] = rt.texture;
}
// ----- portal: janela para outra dimensão, com borda de energia -----
function portalDim(r, cor, mapa, escuro = 0) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, uniforms: { t: { value: rnd(20) }, ab: { value: 0 }, c: { value: C(cor) }, map: { value: mapa || null }, tm: { value: mapa ? 1 : 0 }, es: { value: escuro } },
    vertexShader: 'varying vec2 u;varying vec3 vd;void main(){u=(uv*2.-1.)*1.5;vec4 w=modelMatrix*vec4(position,1.);vd=transpose(mat3(modelMatrix))*(w.xyz-cameraPosition);gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: 'varying vec2 u;varying vec3 vd;uniform float t,ab,tm,es;uniform vec3 c;uniform sampler2D map;' + GLSL_RUIDO + `void main(){float r=length(u),a=atan(u.y,u.x);vec2 d=u/max(r,.001);float n=fbm(d*2.6+vec2(t*.35,-t*.22)),m=fbm(d*5.2-vec2(t*.6,t*.4)+r*3.);float R=max(.001,ab)*(.93+.12*(n-.45));float f=r-R;if(f>.5*ab)discard;
float g=a+r*2.6-t*1.1;float fio=fbm(vec2(cos(g),sin(g))*3.4+r*4.);float dentro=smoothstep(.012,-.03,f);vec2 pr=vd.xy/max(abs(vd.z),.35)*.16;float bo=smoothstep(-.34,0.,f);vec2 q=u*mat2(cos(bo*.7),sin(bo*.7),-sin(bo*.7),cos(bo*.7));vec2 k=clamp(.5+q/max(ab,.2)*.42+clamp(pr,-.14,.14)+(vec2(n,m)-.45)*.05*bo,.01,.99);
vec3 z=mix(c*.05*fio,texture2D(map,k).rgb*1.15,tm);z*=1.-.65*bo;z=mix(z,c*fio*2.,bo*bo*.75*(1.-es));
float an=exp(-abs(f)*26.)*(.55+1.3*n),ch=exp(-max(f,0.)*9.)*smoothstep(.36,.75,m+.28*n)*step(0.,f);vec3 br=mix(c,vec3(1.,.95,.86),clamp(an*an*.6,0.,1.));vec3 o=z*dentro+br*an*2.6+c*ch*1.25*(1.-es*.7);float al=max(dentro,clamp(an*1.3+ch*.75,0.,1.));
if(es>.5){float fm=smoothstep(.42,.7,m)*exp(-abs(f-.06)*7.);o=mix(o,vec3(.004,.003,.002),fm*.85*(1.-an));al=max(al,fm*.9);}
gl_FragColor=vec4(o,al*smoothstep(0.,.08,ab));}` });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(r * 3, r * 3 * 1.18), m); o.renderOrder = 4; o.userData = { ab: 1, r, passo(dt) { m.uniforms.t.value += dt; m.uniforms.ab.value = damp(m.uniforms.ab.value, o.userData.ab, 3.4, dt); o.visible = m.uniforms.ab.value > .01; } }; return o;
}
// ===== Os inimigos =====
const ESP = (m, h, d, L, w, lam, cabo, guarda, curva = 0) => { // espada presa na mão
  const D = v3(...d).normalize(), q = new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), D), at = k => { const p = v3(...h).addScaledVector(D, k); return [p.x, p.y, p.z]; };
  m.add(cil(8), cabo, { p: at(0), s: [.015, .16, .015], q }); m.add(esfera(8), guarda, { p: at(-.1), s: .024 }); m.add(caixa(), guarda, { p: at(.09), s: [.03, .022, curva ? .1 : .21], q });
  if (!curva) { m.add(caixa(), lam, { p: at(.1 + L / 2), s: [.012, L, w], q }); m.add(caixa(), T('#7d848e', .3, 1), { p: at(.1 + L * .42), s: [.0135, L * .8, w * .26], q }); m.add(cone(4), lam, { p: at(.1 + L + .05), s: [.008, .1, w * .68], q }); }
  else { const N = 7; let p = v3(...at(.1)), g = D.clone(); const lado = v3(0, D.z, -D.y); for (let i = 0; i < N; i++) { const s = L / N, z = p.clone().addScaledVector(g, s / 2); m.add(i === N - 1 ? cone(4) : caixa(), lam, { p: [z.x, z.y, z.z], s: i === N - 1 ? [.007, s * 1.3, w * .7] : [.01, s * 1.12, w * (1 + i * .05)], q: new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), g) }); p.addScaledVector(g, s); g.addScaledVector(lado, curva / N).normalize(); } }
};
const ACO = T('#c9ced6', .26, .9), ACO2 = T('#8b929c', .36, .9), BORR = T('#16171a', .8), LAM = T('#e2e7ee', .16, 1);
const FORJA = {
  robo() {
    const a = T('#aeb4bb', .34, .75), b = T('#5a616b', .42, .8), j = BORR, lj = T('#d8641a', .45, .3), pn = p => { const f = Math.abs(p.x) < .006 && p.z > 0 || Math.abs((p.y * 9 + 20) % 1 - .5) > .46; return f ? j : p.y > .3 ? a : p.y > .14 ? b : j; }, br = p => p.y < -.235 || p.y > .02 ? j : Math.abs(p.y + .13) < .012 ? lj : a, cx = p => p.y < -.36 || p.y > 0 ? j : a, cn = p => p.y > -.045 ? j : p.y < -.34 ? b : Math.abs(p.y + .1) < .01 ? j : a, OL = T('#ff3a1e', .2, 0, 5);
    return humano({ esc: 1.02, pele: '#5a616b', camisa: a, calca: b, bota: b, luva: j, larg: 1.02, musc: .2, semCabeca: true, pinta: { tronco: pn, quadril: p => p.y > -.02 ? j : b, braco: br, ante: p => p.y > -.04 ? j : a, coxa: cx, canela: cn, pescoco: () => j },
      cabecaExtra: M => { M.add(loft([[-.115, .05, .06, .01], [-.08, .078, .092, .008], [0, .092, .108], [.075, .09, .104, -.004], [.115, .06, .075, -.01]], { nu: 26, nv: 16, pow: 3.6 }), p => p.y < -.055 ? b : Math.abs(p.x) < .005 && p.y > .05 ? j : a, {}); M.add(loft([[-.02, .083, .05, .066], [.045, .083, .05, .064]], { nu: 20, nv: 4, pow: 3.4 }), T('#07080a', .1, .3)); M.add(caixa(), OL, { p: [0, .013, .1155], s: [.115, .011, .006] }); for (const s of [-1, 1]) { M.add(cil(12), b, { p: [s * .095, 0, 0], s: [.034, .022, .034], r: [0, 0, Math.PI / 2] }); M.add(cil(6), b, { p: [s * .1, .085, -.02], s: [.005, .15, .005] }); } M.add(esfera(6), OL, { p: [.1, .162, -.02], s: .008 }); for (let i = 0; i < 4; i++) M.add(caixa(), j, { p: [0, -.052 - i * .014, .1], s: [.06, .005, .02] }); },
      extra: M => { const t = M.tronco; t.add(loft([[.2, .13, .07, .06], [.29, .165, .085, .05], [.39, .15, .07, .035]], { nu: 24, nv: 10, pow: 4.4 }), p => Math.abs(Math.abs(p.x) - .075) < .004 ? j : a); t.add(cil(16), T('#1a1d22', .3, .6), { p: [0, .3, .142], s: [.04, .02, .04], r: [Math.PI / 2, 0, 0] }); t.add(cil(16), OL, { p: [0, .3, .153], s: [.024, .008, .024], r: [Math.PI / 2, 0, 0] }); t.add(caixa(), b, { p: [0, .28, -.155], s: [.22, .27, .11] }); for (const s of [-1, 1]) { t.add(cil(10), j, { p: [s * .07, .3, -.22], s: [.034, .26, .034] }); t.add(caixa(), lj, { p: [s * .1, .405, .1], s: [.05, .012, .03] }); }
        for (const l of ['E', 'D']) { const s = l === 'E' ? 1 : -1; M['a' + l].add(loft([[-.09, .066, .076], [-.02, .084, .094], [.05, .07, .08], [.075, .03, .036]], { nu: 18, nv: 10, pow: 3 }), p => p.y > .02 && p.y < .035 ? lj : a, { p: [s * .012, 0, 0] }); M['c' + l].add(caixa(), b, { p: [0, -.2, .072], s: [.075, .2, .02] }); M['p' + l].add(esfera(10), b, { p: [0, 0, .045], s: [.05, .055, .034] }); M['p' + l].add(caixa(), a, { p: [0, -.2, .058], s: [.06, .22, .02] }); }
        const c = M.bD; c.add(cil(14), b, { p: [0, -.2, 0], s: [.066, .24, .066] }); c.add(cil(14), j, { p: [0, -.36, 0], s: [.046, .12, .046] }); c.add(toro(.22, 16), a, { p: [0, -.42, 0], s: .042, r: [Math.PI / 2, 0, 0] }); c.add(cil(12), OL, { p: [0, -.424, 0], s: [.026, .01, .026] }); c.add(caixa(), lj, { p: [0, -.2, .068], s: [.03, .14, .012] }); } });
  },
  pirata(n) {
    const pl = [PELE.media, PELE.bege, PELE.negra][n], K = [['#5a1f1c', '#2c2420'], ['#1f2f45', '#35281e'], ['#3d3322', '#241f1c']][n], cas = T(K[0], .82), oc = T('#b98a35', .35, .85), camis = T('#d8cfbb', .9), lis = T('#7a2420', .9), ct = T('#2a1a10', .6), bt = T('#1c130d', .55), chap = T('#17130f', .85), rgs = { cor: '#1c1310' };
    return humano({ esc: 1, pele: pl, camisa: camis, calca: T(K[1], .9), bota: bt, botaH: .3, manga: n === 1 ? camis : cas, luva: undefined, cinto: ct, larg: 1.04,
      pinta: { tronco: p => p.z > .02 && Math.abs(p.y - .24 - p.x * 1.15) < .036 ? (Math.abs(p.x) < .025 ? oc : ct) : n === 1 ? (Math.abs((p.y * 13 + 10) % 1 - .5) < .24 ? lis : camis) : p.z > .02 && Math.abs(p.x) < .062 + (p.y > .3 ? (p.y - .3) * .2 : 0) ? camis : Math.abs(Math.abs(p.x) - .07) < .007 && p.z > 0 ? oc : cas, ante: n === 1 ? p => p.y > -.05 ? camis : T(pl, .55) : p => Math.abs(p.y + .2) < .022 ? oc : cas },
      rosto: { inc: .32, sobr: '#1a110d', boca: 'neutra', marcas: n === 1 ? null : (x, y, z) => { const b = Math.abs(x) < .3 && Math.abs(y + .5) < .05; return !b && z > -.02 && (y < -.38 - .1 * (1 - Math.abs(x)) && y > -1.1 || Math.abs(x) < .34 && y < -.36 && y > -.47 || Math.abs(x) > .78 && y < -.1) ? T('#241813', .95) : null; } }, cabelo: { cor: rgs.cor, curto: .05, nC: 260, testa: .5, atras: -.7 },
      cabecaExtra: M => { const bb = T('#1d1411', .95); if (n !== 1) for (let i = 0; i < 150; i++) { const a = lerp(-1.35, 1.35, (i * .618) % 1), y = lerp(-.5, -.96, (i * .377) % 1), d = v3(Math.sin(a), y, Math.cos(a)).normalize(), q = deforma(d); M.add(mecha(q, v3(d.x * .45, -1, d.z * .5), .026 + rnd(.03), .0095, .1, null, 3), bb); }
        if (n === 0) { M.add(loft([[.03, .125, .15, -.006], [.09, .118, .14, -.008], [.15, .1, .12, -.01], [.185, .05, .06, -.01]], { nu: 26, nv: 12, pow: 2.4 }), chap); const q = new THREE.RingGeometry(.5, 1, 60, 6), P = q.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getY(i), l = Math.hypot(x, z), a = Math.atan2(x, z), u = (l - .5) * 2, k = .5 + .5 * Math.cos(a * 3), r = lerp(.112, .158 + .085 * k * k, u); P.setXYZ(i, x / l * r, .052 + u * u * (.115 * (1 - k * k) + .012) , z / l * r * 1.12 - .006); } q.computeVertexNormals(); M.add(q, p => Math.hypot(p.x, (p.z + .006) / 1.12) > .15 + .08 * Math.pow(.5 + .5 * Math.cos(Math.atan2(p.x, p.z) * 3), 2) ? oc : chap); M.add(esfera(10), oc, { p: [.075, .12, -.135], s: .014 }); for (let i = 0; i < 7; i++) M.add(mecha(v3(.09, .12, -.12), v3(.35, .7, -.6 - i * .12), .2, .014, .9), T('#b9b2a2', .9)); }
        else { M.add(new THREE.SphereGeometry(1, 26, 12, 0, TAU, 0, 1.5), T(n === 1 ? '#8c1f1b' : '#24303c', .9), { p: [0, .022, -.004], s: [.113, .142, .134], r: [-.14, 0, 0] }); for (const s of [-1, 1]) M.add(mecha(v3(s * .02, .0, -.13), v3(s * .4, -.7, -.6), .15, .022, .5), T(n === 1 ? '#8c1f1b' : '#24303c', .9)); }
        if (n === 2) { M.add(esfera(10), T('#0c0a09', .6), { p: [.038, .01, .103], s: [.026, .023, .01] }); M.add(caixa(), T('#0c0a09', .7), { p: [0, .034, .1], s: [.19, .006, .01], r: [0, 0, .3] }); } M.add(toro(.16, 12), oc, { p: [.103, -.045, 0], s: .016, r: [0, 1.3, 0] }); },
      extra: M => { if (n !== 1) { for (const [a0, a1] of [[.3, 1.28], [1.86, 2.84]]) M.quadril.add(loft([[-.5, .235, .2, -.02], [-.25, .195, .155, -.01], [.03, .154, .118]], { nu: 16, nv: 10, a0: -a1 - .25, a1: -a0 + .1, aberto: 1 }), cas); } else M.quadril.add(loft([[-.03, .156, .116], [.045, .152, .114]], { nu: 24, nv: 3, aberto: 1 }), T('#8c1f1b', .9));
        M.quadril.add(caixa(), oc, { p: [0, .018, .122], s: [.062, .048, .012] });
        ESP(M.bD, [0, -.33, .01], [0, -.25, 1], .68, .036, LAM, T('#3a2314', .6), oc, .42); M.bD.add(toro(.13, 14, Math.PI), oc, { p: [0, -.36, .02], s: [.05, .07, .05], r: [0, Math.PI / 2, 2.6] });
        const g = M.bE, md = T('#4a2c18', .5); g.add(caixa(), md, { p: [0, -.36, .02], s: [.026, .05, .13], r: [.35, 0, 0] }); g.add(cil(10), ACO2, { p: [0, -.375, .2], s: [.013, .27, .013], r: [Math.PI / 2, 0, 0] }); g.add(caixa(), md, { p: [0, -.39, .15], s: [.02, .02, .2] }); g.add(caixa(), oc, { p: [0, -.352, .075], s: [.02, .03, .03] }); } });
  },
  cavaleiro(n) { // n: 0 vermelho, 1 azul, 2 soldado do Imperador (preto e dourado)
    const imp = n === 2, A = imp ? T('#15161a', .3, .85) : ACO, B = imp ? T('#c8962c', .28, .95) : ACO2, tc = imp ? T('#1a1210', .85) : T(n ? '#1d3f7a' : '#8a1a1c', .88), tb = imp ? B : T('#d9d0ba', .9), mal = T('#4c5159', .6, .7), cruz = p => p.z > 0 && p.y > .1 && p.y < .42 && (Math.abs(p.x) < .017 || Math.abs(p.y - .3) < .017 && Math.abs(p.x) < .09), malha = p => Math.sin(p.x * 420) * Math.sin(p.y * 380) > 0 ? mal : ACO2;
    const plac = (y0, n) => p => Math.abs(((p.y - y0) * n + 40) % 1 - .5) > .42 ? B : A;
    return humano({ esc: imp ? 1.06 : 1.04, pele: PELE.media, camisa: tc, calca: mal, bota: A, botaH: .34, luva: A, luvaH: .2, larg: 1.12, ombro: 1.04, semCabeca: true, cinto: T('#2a1a10', .6), pinta: { tronco: p => imp ? (Math.abs(p.x) < .008 && p.z > 0 ? B : plac(0, 6)(p)) : cruz(p) ? tb : p.y > .43 ? malha(p) : tc, quadril: malha, braco: p => p.y < -.2 ? malha(p) : plac(0, 14)(p), ante: plac(.02, 7), coxa: p => p.z > -.01 ? plac(0, 6)(p) : malha(p), canela: plac(0, 7), pescoco: malha },
      cabecaExtra: M => { M.add(loft([[-.17, .078, .09, .004], [-.12, .1, .118, .012], [-.02, .108, .128, .008], [.06, .108, .126, .002], [.12, .082, .096, -.004], [.158, .03, .036, -.006]], { nu: 34, nv: 22, pow: 2.3 }), p => p.z > .03 && p.y > .008 && p.y < .024 && Math.abs(p.x) < .086 ? T('#020203', 1) : A); M.add(loft([[-.12, .064, .05, .084], [-.05, .09, .05, .088], [.004, .098, .045, .088]], { nu: 24, nv: 8, pow: 1.7 }), A); M.add(caixa(), T('#010102', 1), { p: [0, .016, .127], s: [.15, .011, .02] }); M.add(caixa(), B, { p: [0, .02, .02], s: [.012, .3, .24], }); for (let i = 0; i < 10; i++) M.add(esfera(5), T('#020203', 1), { p: [(i % 5 - 2) * .018, -.05 - (i / 5 | 0) * .022, .139], s: .0038 }); for (let i = 0; i < 9; i++) M.add(mecha(v3(0, .15 - i * .006, .05 - i * .022), v3(0, .8, -.5 - i * .06), imp ? .17 : .12, .017, .9), tc); if (imp) M.add(caixa(), T('#ff9a2a', .3, 0, 3), { p: [0, .016, .13], s: [.12, .006, .02] }); },
      extra: (M, r) => { for (const l of ['E', 'D']) { const s = l === 'E' ? 1 : -1; for (let i = 0; i < 3; i++) M['a' + l].add(loft([[-.05, .076, .085], [0, .086, .095], [.055, .05, .06]], { nu: 18, nv: 6, pow: 2.6 }), p => p.y < -.03 - i * .045 ? B : A, { p: [s * .014, -i * .042 + .008, 0], s: 1 - i * .06 }); M['p' + l].add(esfera(12), A, { p: [0, 0, .042], s: [.058, .062, .04] }); M['b' + l].add(esfera(10), A, { p: [0, -.005, -.03], s: [.05, .05, .036] }); M['b' + l].add(loft([[-.22, .046, .05], [-.13, .062, .066]], { nu: 16, nv: 3, aberto: 1 }), B); }
        if (!imp) M.quadril.add(loft([[-.42, .2, .17], [-.2, .175, .142], [.03, .16, .122]], { nu: 26, nv: 10, aberto: 1 }), p => cruz({ x: p.x, y: p.y + .5, z: p.z }) && Math.abs(p.x) < .017 ? tb : tc); else for (let i = -2; i < 3; i++) for (const z of [1, -1]) M.quadril.add(caixa(), p => p.y < -.2 ? B : A, { p: [i * .058, -.11, z * .115], s: [.05, .24, .014], r: [-z * .14, 0, 0] });
        ESP(M.bD, [0, -.33, .01], [0, -.2, 1], .78, .044, LAM, T('#2a1a10', .6), B);
        r.novoProp('escudo', 'bE', m => { const g = loft([[-.42, .015, .02], [-.28, .15, .022, .004], [-.08, .235, .03, .01], [.14, .25, .034, .012], [.27, .246, .03, .008], [.29, .23, .02]], { nu: 40, nv: 34, pow: 3 }); m.add(g, p => { const a = Math.abs(p.y + .15), b = p.z - .02; if (a > .222 - Math.max(0, -b - .06) * .42 || b > .27) return B; if (a < .03 || Math.abs(b - .06) < .03) return tb; return imp ? A : (p.y > -.15) === (b > .06) ? tc : T(n ? '#16305c' : '#6a1214', .85); }, { p: [.085, -.15, .02], r: [Math.PI / 2, Math.PI / 2, 0] }); m.add(esfera(12), B, { p: [.125, -.15, .08], s: [.03, .05, .05] }); }); } });
  },
  brutamonte() {
    const e = T('#241c30', .5, .35), f = T('#322842', .62, .2), v = T('#8a2cff', .3, 0, 2.4), pl = T('#4a3a5c', .6), ch = T('#17131d', .3, .7), vei = p => { const k = Math.abs(fb3(p.x * 6 + 3, p.y * 4.4, p.z * 6, 2) - .37); return k < .011 ? v : fb3(p.x * 5, p.y * 5, p.z * 5, 2) > .4 ? pl : f; };
    return humano({ esc: 1.36, pele: '#4a3a5c', camisa: pl, calca: e, bota: ch, botaH: .3, luva: ch, luvaH: .19, larg: 1.52, ombro: 1.12, musc: 1.9, cabS: 1.02, cinto: ch, pinta: { tronco: vei, braco: vei, ante: p => p.y < -.17 ? ch : vei(p), coxa: p => Math.abs(p.y + .3) < .02 ? ch : e, canela: () => null, pescoco: vei },
      rosto: { cheio: '#d9a4ff', brilhoOlho: 5, inc: .5, sobr: null, boca: 'dentes', marcas: (x, y, z) => { const k = Math.abs(fb3(x * 1.3 + 5, y * 1.1, z * 9, 2) - .37); return k < .014 && y < .2 ? v : null; } },
      cabecaExtra: M => { M.add(new THREE.SphereGeometry(1, 28, 12, 0, TAU, 0, 1.42), ch, { p: [0, .012, -.006], s: [.114, .146, .134], r: [-.12, 0, 0] }); M.add(caixa(), ch, { p: [0, .052, .112], s: [.2, .034, .03] }); for (const s of [-1, 1]) { M.add(mecha(v3(s * .088, .07, .01), v3(s * 1, .32, .12), .25, .036, -1.5, v3(-s * .5, 0, .3), 9), T('#cfc3b2', .5)); M.add(caixa(), ch, { p: [s * .098, -.03, .05], s: [.02, .13, .07] }); } },
      extra: M => { for (const l of ['E', 'D']) { const s = l === 'E' ? 1 : -1; M['a' + l].add(loft([[-.1, .1, .11], [-.02, .125, .135], [.06, .11, .115], [.1, .05, .05]], { nu: 22, nv: 12, pow: 2.5 }), p => Math.abs(p.y + .07) < .012 ? v : ch, { p: [s * .025, .012, 0] }); for (let i = 0; i < 3; i++) M['a' + l].add(cone(8), T('#6d6478', .3, .8), { p: [s * (.07 + i * .03), .13 - i * .07, .0], s: [.026, .13, .026], r: [0, 0, -s * (.35 + i * .5)] }); M['b' + l].add(loft([[-.24, .064, .07], [-.18, .078, .084], [-.1, .068, .072]], { nu: 18, nv: 6, pow: 3 }), p => Math.abs(p.y + .17) < .01 ? v : ch); M['b' + l].add(esfera(12), ch, { p: [s * -.004, -.33, .003], s: [.05, .066, .062] }); for (let i = 0; i < 4; i++) M['b' + l].add(cone(5), T('#8d8498', .25, .9), { p: [0, -.4, .036 - i * .024], s: [.013, .05, .013], r: [Math.PI, 0, 0] }); M['p' + l].add(esfera(12), ch, { p: [0, 0, .05], s: [.08, .085, .05] }); }
        for (const s of [-1, 1]) M.tronco.add(caixa(), ch, { p: [s * .012, .24, .178], s: [.052, .56, .016], r: [-.05, 0, s * .66] }); M.tronco.add(cil(6), ch, { p: [0, .25, .19], s: [.066, .026, .066], r: [Math.PI / 2, 0, 0] }); M.tronco.add(cil(6), v, { p: [0, .25, .204], s: [.036, .012, .036], r: [Math.PI / 2, 0, 0] }); for (let i = -2; i < 3; i++) M.quadril.add(caixa(), ch, { p: [i * .07, -.12, .165 - Math.abs(i) * .012], s: [.06, .24, .016], r: [-.12, 0, 0] }); } });
  }
};
const MATRIZ = {}; // um modelo de cada tipo; os outros são cópias que dividem a mesma malha
function copiaRig(o, k) {
  const g = o.g.clone(), M = new Map(), A = [], B = []; o.g.traverse(x => A.push(x)); g.traverse(x => B.push(x)); A.forEach((x, i) => M.set(x, B[i]));
  const mat = matCorpo(), mp = matCorpo({ skinning: true }), r = { g, J: {}, prop: {}, mat, tipo: o.tipo, pose: {}, esc: o.esc, reserva: k }; mp.userData.flash = mat.userData.flash; for (const n in o.J) { r.J[n] = M.get(o.J[n]); r.J[n].rotation.set(0, 0, 0); } for (const n in o.prop) { r.prop[n] = M.get(o.prop[n]); r.prop[n].material = mat; }
  r.pele = M.get(o.pele); r.pele.material = mp; r.pele.bind(new THREE.Skeleton(o.pele.skeleton.bones.map(b => M.get(b)), o.pele.skeleton.boneInverses), o.pele.bindMatrix); g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.visible = true; return r;
}
function rigInv(k) { // pega um corpo pronto da reserva ou cria outro
  const v = RESERVA[k]; if (v && v.length) { const r = v.pop(); r.g.visible = true; r.g.rotation.set(0, 0, 0); r.mat.userData.flash.value.set(0, 0, 0, 0); if (r.prop.escudo) r.prop.escudo.visible = true; return r; }
  if (MATRIZ[k]) return copiaRig(MATRIZ[k], k); const d = DET; DET = k === 'brutamonte' ? .8 : .55; const [t, n] = k === 'imperio' ? ['cavaleiro', 2] : [k.replace(/\d/, ''), +(k.match(/\d/) || [0])[0]], r = FORJA[t](n); DET = d; r.reserva = k; MATRIZ[k] = r; return copiaRig(r, k);
}
const TIPOS = { robo: ['robo'], pirata: ['pirata0', 'pirata1', 'pirata2'], cavaleiro: ['cavaleiro0', 'cavaleiro1'], brutamonte: ['brutamonte'] };
// ----- como cada um luta -----
FORMA.laser = () => geo('plz', () => new THREE.CylinderGeometry(.5, .5, 9, 8).rotateX(Math.PI / 2));
const INV = {
  robo: { vida: 125, vel: 5.2, r: .4, corM: '#ff7a2a', ia(s, a, L, v, out) {
    if (L > 12) out.copy(v); else if (L < 6) out.copy(v).multiplyScalar(-.8); if (L < 13) out.add(v3(v.z, 0, -v.x).multiplyScalar(s.lado * .55)); s.poseArma = 'pistola'; if (s.mirando > 0) out.multiplyScalar(.15);
    if (s.ta <= 0 && L < 17) { s.ta = rnd(1.9, 2.8); s.mirando = .55; const p = centro(a), o = mao(s), d = p.clone().sub(o).normalize(), q = o.clone().addScaledVector(d, 24); FX.feixe(o, q, '#ff2a1a', .012, .55); Som.toca('clique', .5); depois(.5, () => { if (s.morto || s.st.stun > 0) return; const o2 = mao(s); Som.toca('raio', .45); FX.luz(o2, '#ff4a2a', 2, .15); tiro(s, { de: o2, dir: q.clone().sub(o2), cor: '#ff3a20', forma: 'laser', tam: .085, v: 38, dmg: 10, k: 4, rastro: 0, r: .14 }); }); } } },
  pirata: { vida: 150, vel: 6.1, r: .42, corM: '#7fe0d0', ia(s, a, L, v, out) {
    if (L > 1.6) { out.copy(v); if (L > 4) out.add(v3(v.z, 0, -v.x).multiplyScalar(Math.sin(G.t * 1.7 + s.z) * .5)); } s.tp = (s.tp || rnd(1, 3)) - s.dt;
    if (s.ta <= 0 && L < 2.1) { s.ta = rnd(1, 1.5); anda(s, 'corteD', .42); depois(.2, () => { if (!s.morto && !(s.st.stun > 0)) { FX.corte(s, '#dfe6f0', 1.7, 1.15, rnd(-.4, .5)); golpe(s, { r: 2.3, dmg: 11, cor: '#dfe6f0', som: 'corte', max: 1 }); } }); }
    else if (s.tp <= 0 && L > 4 && L < 15) { s.tp = rnd(2.6, 4); s.ta = Math.max(s.ta, .5); anda(s, 'duas', .5); depois(.24, () => { if (s.morto || s.st.stun > 0) return; const o = mao(s, 'E'); Som.toca('tiro', .7); FX.fumaca(o, '#b9b4a8', 5, .5, .9, .8, .5); FX.faiscas(o, '#ffc36a', 6, 4, .2, .1); tiro(s, { de: o, dir: centro(a).sub(o), cor: '#ffcf8a', tam: .07, v: 27, dmg: 13, esp: .03 }); }); } } },
  cavaleiro: { vida: 175, vel: 4.9, r: .46, corM: '#ffd77a', esc: 150, ia(s, a, L, v, out) {
    s.poseArma = s.escF > 0 ? 'guarda' : null; if (L > 1.8) out.copy(v);
    if (s.ta <= 0 && L < 2.4) { s.ta = rnd(1.3, 1.9); s.cb = !s.cb; anda(s, s.cb ? 'corteD' : 'lancaD', .5); depois(.26, () => { if (!s.morto && !(s.st.stun > 0)) { FX.corte(s, '#ffe2a8', 2, 1.15, s.cb ? .3 : 1.2); golpe(s, { r: 2.7, dmg: 15, cor: '#ffe2a8', som: 'corte', max: 2, emp: 3 }); } }); }
    else if ((s.tp = (s.tp === undefined ? rnd(2, 6) : s.tp) - s.dt) <= 0 && L > 4 && L < 10) { s.tp = rnd(6, 9); s.ta = 1.4; const p = s.pos.clone().addScaledVector(v, Math.min(L + 1.5, 9)); s.ocup = .75; aviso(s, s.pos, .85, .75, q => { if (s.st.stun > 0) return; const d = p.clone().sub(s.pos).setY(0); if (!G.cena.piso(p.x, p.z)) d.multiplyScalar(.5); s.dash = { v: d.multiplyScalar(1 / .3), t: .3 }; anda(s, 'lancaD', .35); Som.toca('corte'); noArea(q, 20, s, { emp: 7 }); }, p); } },
    bloq(v, op) { if (!(this.escF > 0) || this.st.stun > 0) return false; const d = op.clone().sub(this.pos).setY(0), L = d.length(); if (L < 3 || d.normalize().dot(frente(this)) < .25) return false; this.escF -= v; const p = centro(this).add(frente(this, .55)); FX.faiscas(p, '#ffe9b8', 6, 4, .28, .1); Som.toca('escudo', .4); if (Math.abs(G.t - (G.tBloq || -9)) > 1.6) { G.tBloq = G.t; numero(p, 'Bloqueou', '#ffd77a'); } if (this.escF <= 0) { this.rig.prop.escudo.visible = false; FX.explosao(p, '#c9a26a', 1.2); FX.fumaca(p, '#6a4a30', 4, .5, .8); numero(p, 'Escudo quebrado', '#ffd77a', 1); poe(this, 'stun', 1.1); Som.toca('soco'); } return true; } },
  brutamonte: { vida: 400, vel: 4.5, r: .74, corM: '#a24bff', ia(s, a, L, v, out) {
    if (L > 1.9) out.copy(v); s.tp = (s.tp === undefined ? rnd(1.5, 4) : s.tp) - s.dt;
    const bate = (p, r, d) => { FX.explosao(v3(p.x, .3, p.z), '#a24bff', 2.6); FX.fumaca(v3(p.x, .2, p.z), '#4a4252', 9, 1.2, 1.2, 3.4, .5); FX.anel(p, '#c07aff', r + .6, .5); Som.toca('expl', .8); treme(distXZ(p, G.ctrl.pos) < 14 ? .4 : .1); };
    if (s.tp <= 0 && L < 3.8) { s.tp = rnd(4.4, 6.4); s.ta = 1.4; s.ocup = 1.35; anda(s, 'chao', 1.5); const p = s.pos.clone().addScaledVector(v, 1.3); aviso(s, p, 4, .95, q => { if (s.st.stun > 0) return; bate(p, 4); noArea(q, 30, s, { emp: 11, alto: 1.3 }); }); }
    else if (s.tp <= 0 && L > 6 && L < 13) { s.tp = rnd(5, 7); s.ta = 1.2; s.ocup = 1.2; const p = a.pos.clone().setY(0); if (!G.cena.piso(p.x, p.z)) return; aviso(s, p, 3.4, 1.05, q => { bate(p, 3.4); noArea(q, 26, s, { emp: 9, alto: 1.4 }); }); depois(.3, () => { if (!s.morto && !(s.st.stun > 0)) { saltaPara(s, p.clone().addScaledVector(v, -.8), .75, null); anda(s, 'chao', .95); } }); }
    else if (s.ta <= 0 && L < 2.6) { s.ta = rnd(1.5, 2.1); s.cb = !s.cb; anda(s, s.cb ? 'socoD' : 'socoE', .55); depois(.27, () => { if (!s.morto && !(s.st.stun > 0)) golpe(s, { r: 2.9, dmg: 19, cor: '#c07aff', max: 2, emp: 8 }); }); } } }
};
function passoInv(s, dt) {
  if (s.morto || dt <= 0) return; if (!isFinite(s.pos.x + s.pos.y + s.pos.z + s.vida)) { s.pos.copy(G.cena.pedras[G.dlc.i].c); s.vel.set(0, 0, 0); s.imp.set(0, 0, 0); } tempos(s, dt); s.dt = dt; const out = v3(); s.tt = (s.tt || 0) - dt; s.mirando = (s.mirando || 0) - dt; s.ocup = (s.ocup || 0) - dt;
  if (s.tt <= 0 || !s.alvo || s.alvo.caido || s.alvo.fora) { s.tt = rnd(2, 3.5); s.alvo = escolheAlvo(s); } const a = s.alvo;
  if (a && !(s.st.stun > 0)) { const v = a.pos.clone().sub(s.pos).setY(0), L = v.length() - a.r; v.normalize(); if (!(s.ocup > 0)) s.yaw += angDif(s.yaw, Math.atan2(v.x, v.z)) * Math.min(1, 8 * dt); s.mira = centro(a); s.ta -= dt; if (!(s.ocup > 0) && !(s.st.blind > 0)) INV[s.sub].ia(s, a, L, v, out); if (out.lengthSq() > 1) out.normalize(); }
  move(s, out, dt);
}
function criaInv(sub, pos, yaw, rig) {
  const d = INV[sub], k = pick(TIPOS[sub]), s = novoU({ id: 'soldado', sub, tipo: 'soldado', time: 'e', nome: sub, cor: d.corM, corM: d.corM, corB: d.corM, vida: d.vida * 1.2, max: d.vida * 1.2, pos: pos.clone(), yaw, r: d.r, velB: d.vel * rnd(.93, 1.07), ta: rnd(.6, 1.6), z: rnd(6), lado: pick([-1, 1]), escF: d.esc || 0, bloq: d.bloq, passoP: passoInv, dlc: 1 });
  s.aoMorrer = () => { const c = centro(s); if (sub === 'robo') { FX.explosao(c, '#ff8a3a', 1.4); FX.faiscas(c, '#ffd08a', 16, 7, .6, .1); Som.toca('expl', .35); } else FX.fumaca(c, sub === 'brutamonte' ? '#2a1c3a' : '#8a7f70', 6, .8, .9, 1.4, .4); };
  poeRig(s, rig || rigInv(k)); G.sold.push(s); return s;
}
