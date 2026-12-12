const TEX_MIN_PX=6,TEX_FADE=300,EVICT_MS=3e4,BIG_MAX=2,RELIEF_PX=40,SHADOW_PX=140,TEXOPT={venusRadar:!1,clouds:!0,keepBase:!0,pin:null,seen:null},texPinned=e=>!!(TEXOPT.pin&&TEXOPT.pin.has(e)),TEXC=new Map,TEX_DROP=[];function lookOf(e){const t=BODIES[e];if(!t)return null;const o=e==="venus"?TEXOPT.venusRadar?t.texAlt:null:t.tex||null;return{b:t,tex:o,sat:o&&o.sat!=null?o.sat:1,limb:!o&&t.parent==="sun",rings:t.rings||null,glow:t.glow?[...linC(t.glow[0]),t.glow[1]]:[0,0,0,0]}}function texReady(e,t){let o=TEXC.get(e);if(!o){if(!t)return null;o={img:new Image,ok:!1,err:!1,t:0,used:0},o.img.decoding="async",o.img.onload=()=>{o.ok=!0,o.t=performance.now()},o.img.onerror=()=>{o.err=!0},o.img.src=e,TEXC.set(e,o)}return o.used=performance.now(),o.ok?o:null}const texMix=e=>e?Math.min(1,(performance.now()-e.t)/300):0,tiersOf=e=>[[e.w||1024,e.file],...e.hi||[]];function texTier(e,t,o,n){const i=2*Math.PI*t*.75;let u=0;for(;u+1<e.length&&e[u+1]<=o&&e[u]<i;)u++;return n!=null&&n>u&&n<e.length&&e[n]<=o&&e[u]<i*1.25&&(u=n),u}const TIER=new Map,BIG=new Map;function tierTex(e,t,o,n,i){const u=tiersOf(e),c=performance.now();let r=TIER.get(e);r||TIER.set(e,r={want:0,shown:-1,prev:-1,t:0});const a=texPinned(i);let l=a?u.reduce((h,m,x)=>m[0]<=o?x:h,0):texTier(u.map(h=>h[0]),t,o,r.want);if(u[l][0]>2048&&!a){let h=0;for(const[m,x]of BIG)m!==i&&c-x<2e3&&h++;h>=2?l=Math.max(0,u.findIndex(m=>m[0]>2048)-1):BIG.set(i,c)}r.want=l;let s=-1,f=null;for(let h=0;h<=l;h++){const m=texReady(u[h][1],n&&(h===0||h===l));m&&(s=h,f=m)}if(a&&TEXOPT.seen&&TEXOPT.seen(i,u[l][0],s<0?0:u[s][0]),s<0)return null;s!==r.shown&&(r.prev=r.shown,r.shown=s,r.t=c);const d=Math.min(1,(c-r.t)/300),g=r.prev>=0&&d<1?TEXC.get(u[r.prev][1]):null;return g&&(g.used=c),{e:f,old:g&&g.ok?g:null,mix:g?1-d:0}}let evictT=0;function texEvict(){const e=performance.now();if(e-evictT<5e3||TEXOPT.pin)return;evictT=e;const t=new Set;for(const o of Object.values(BODIES))for(const n of[o.tex,o.texAlt,o.relief,o.clouds,o.night,o.ocean])n&&t.add(n.file);for(const[o,n]of TEXC)if((!t.has(o)||!TEXOPT.keepBase)&&n.ok&&e-n.used>3e4&&/img\/planets\//.test(o)){TEXC.delete(o);for(const i of TEX_DROP)i(n.img)}}const LOCK_EL={};function bodyAxes(e,t,o,n,i,u,c){const r=BODIES[e];if(r&&r.pole)return bodyFrame(r.pole,t,c);if(r&&r.lock&&(u>=0||r.orb)){let a,l;if(u>=0)a=[o[3*i]-o[3*u],o[3*i+1]-o[3*u+1],o[3*i+2]-o[3*u+2]],l=[n[3*i]-n[3*u],n[3*i+1]-n[3*u+1],n[3*i+2]-n[3*u+2]];else{const h=new Array(6);orbitState(LOCK_EL[e]||(LOCK_EL[e]=orbitElements(r.orb)),t,h,0),a=h.slice(0,3),l=h.slice(3)}const s=Math.hypot(...a);let f=a.map(h=>-h/s),d;if(r.axis){const h=equatorFrame(r.axis,t,4),m=f[0]*h[2]+f[1]*h[5]+f[2]*h[8];d=[h[2],h[5],h[8]],f=f.map((p,R)=>p-m*d[R]);const x=Math.hypot(...f);f=f.map(p=>p/x)}else{d=[a[1]*l[2]-a[2]*l[1],a[2]*l[0]-a[0]*l[2],a[0]*l[1]-a[1]*l[0]];const h=Math.hypot(...d);d=d.map(m=>m/h)}const g=[d[1]*f[2]-d[2]*f[1],d[2]*f[0]-d[0]*f[2],d[0]*f[1]-d[1]*f[0]];for(let h=0;h<3;h++)c[3*h]=f[h],c[3*h+1]=g[h],c[3*h+2]=d[h];return c}return c[0]=1,c[1]=0,c[2]=0,c[3]=0,c[4]=1,c[5]=0,c[6]=0,c[7]=0,c[8]=1,c}function axesIn(e,t,o,n,i){for(let u=0;u<3;u++)i[u]=e[0]*n[u]+e[1]*n[3+u]+e[2]*n[6+u],i[3+u]=t[0]*n[u]+t[1]*n[3+u]+t[2]*n[6+u],i[6+u]=o[0]*n[u]+o[1]*n[3+u]+o[2]*n[6+u];return i}const TONEMAP_GLSL=`
vec3 toneMap(vec3 c) {
  float peak = max(c.r, max(c.g, c.b));
  if (peak < 0.76) return c;
  float np = 1.0 - 0.0576 / (peak + 0.24 - 0.76);
  c *= np / peak;
  return mix(c, vec3(np), 1.0 - 1.0 / (0.15 * (peak - np) + 1.0));
}`,GLOBE_GLSL=`
uniform vec3 uColor;
uniform vec4 uGlow;
uniform float uTex, uMix, uMix2, uSat, uLimb, uRing, uRingHas, uTauHas, uPhot, uEmit, uCloudRot;
uniform sampler2D uMap, uMap2, uRingMap, uTau, uClouds, uNight, uOcean, uRelief;
uniform vec2 uRingR;
uniform vec4 uLayers;   // clouds, city lights (their strength 0 … 1), glint, relief (1 = on)
uniform float uNightLo; // the night side's faint light seen close (0 … 1: as the city lights fade out; nightLow)
const float NIGHT_LO = 0.05;
uniform vec4 uRelief4;  // lowest and highest height (body radii), cast shadows (1 = on), the Sun's angular radius (rad)
uniform vec4 uHaze;     // on, scale height, vertical optical depth, top (body radii)
uniform vec4 uHazeC;    // haze colour (linear), Henyey–Greenstein g
uniform vec3 uHazeL;    // detached layer: altitude, width (body radii), density relative to the base
uniform vec4 uVoid;     // a mosaic's data-less cap: fill tone (linear), on
uniform vec2 uVoidZ;    // the latitude band (sine) it lies in
vec2 globeUV(vec3 b) {
  float u = atan(b.y, b.x) / 6.2831853 + 0.5, v = 0.5 + asin(clamp(b.z, -1.0, 1.0)) / 3.1415927;
  float u2 = fract(u + 0.5) - 0.5;
  return vec2(fwidth(u) <= fwidth(u2) + 1e-6 ? u : u2, v);
}
vec2 dirUV(vec3 b) { return vec2(atan(b.y, b.x) / 6.2831853 + 0.5, 0.5 + asin(clamp(b.z, -1.0, 1.0)) / 3.1415927); }
// a mosaic's black, data-less cap (Ceres' south pole, Vesta's north) filled with the body's mean tone: black pixels in the
// band, and over the gap's edge the map fades into the tone (where its 256-wide mip level, ~1.4° a texel, is dark)
vec3 voidFill(sampler2D m, vec3 t, vec2 uv, float z) {
  float band = smoothstep(uVoidZ.x - 0.04, uVoidZ.x, z) * (1.0 - smoothstep(uVoidZ.y, uVoidZ.y + 0.04, z));
  if (band <= 0.0) return t;
  float g = dot(textureLod(m, uv, log2(float(textureSize(m, 0).x) / 256.0)).rgb, vec3(1.0 / 3.0)) / max(uVoid.g, 1e-3);
  float w = max(1.0 - smoothstep(0.006, 0.04, dot(t, vec3(1.0 / 3.0))), 1.0 - smoothstep(0.08, 0.4, g));
  return mix(t, uVoid.rgb, band * w);
}
vec3 satur(vec3 c, float s) { return mix(vec3(dot(c, vec3(0.2126, 0.7152, 0.0722))), c, s); }
float globeDay(vec3 n, vec3 s) { return smoothstep(-0.06, 0.3, dot(n, s)); }
// night side stays nearly black (the albedo is sRGB: 0.035 linear would still show as a dull 20 % grey)
float globeLit(float day) { return 0.004 + 0.996 * day; }
// thin atmosphere glow towards the limb (linear colour + strength in a): strong on the lit side, faint at night. Its
// shape follows a DSCOVR EPIC full-disc photo (2024-06-21 10:16 UTC): rising from the centre, level from mu ~ 0.45 on,
// so Earth's mean brightness by mu matches the photo (centre 0.191 vs 0.196 linear; the limb dims as in the photo)
vec3 atmGlow(vec3 n, vec3 s, float mu, vec4 a) {
  float rim = pow(clamp((1.0 - mu) / 0.55, 0.0, 1.0), 1.5), lit = 0.06 + 0.94 * smoothstep(-0.3, 0.5, dot(n, s));
  return a.rgb * a.a * rim * lit * 0.2;
}
// ring colour strip at radial coordinate x (0..1): the texture, or a flat colour until it has loaded
vec4 ringSample(sampler2D rm, float x) { return uRingHas > 0.5 ? texture(rm, vec2(x, 0.5)) : vec4(0.52, 0.42, 0.29, 0.7); }
// untextured planets: Lambert fall-off towards the terminator and limb darkening (mu: cosine of the view angle)
float plainShade(vec3 n, vec3 s, float mu) { return (0.4 + 0.6 * clamp(dot(n, s), 0.0, 1.0)) * (0.25 + 0.75 * pow(max(mu, 0.0), 0.6)); }
// rings: normal optical depth at x (the occultation strip, or the colour strip's alpha until it has loaded)
float ringTau(float x) {
  float o = uTauHas > 0.5 ? texture(uTau, vec2(x, 0.5)).r : ringSample(uRingMap, x).a;
  return -log(max(1.0 - o, 0.002));
}
// sunlight getting through the rings to point p
float ringShadow(vec2 rr, vec3 p, vec3 s) {
  if (abs(s.z) < 1e-5) return 1.0;
  float t = -p.z / s.z; if (t <= 0.0) return 1.0;
  float r = length(p.xy + t * s.xy); if (r < rr.x || r > rr.y) return 1.0;
  return exp(-ringTau((r - rr.x) / (rr.y - rr.x)) / abs(s.z));
}
float sphereShadow(vec3 p, vec3 s) {
  float b = dot(p, s), c = dot(p, p) - 1.0, d = b * b - c;
  return d > 0.0 && -b - sqrt(d) > 0.0 ? 0.06 : 1.0;
}
// premultiplied colour of the rings at x: single scattering by a layer of optical depth tau, lit face (Sun and viewer on
// the same side) or light coming through it; scaled so a thick ring seen like the Sun shows its colour strip. The F ring
// (outermost ~0.7 %) is mostly dust and scatters forward (Henyey–Greenstein g = 0.7). sh: the planet's shadow.
vec4 ringShade(float x, vec3 s, vec3 v, float sh) {
  vec3 alb = ringSample(uRingMap, x).rgb;
  float tau = ringTau(x), mu = max(abs(v.z), 0.01), mu0 = abs(s.z), f = 0.0;
  if (mu0 > 1e-4) {
    if (s.z * v.z > 0.0) f = mu0 / (mu0 + mu) * (1.0 - exp(-tau * (1.0 / mu0 + 1.0 / mu)));
    else f = abs(mu0 - mu) < 1e-3 ? tau / mu * exp(-tau / mu) : mu0 / (mu0 - mu) * (exp(-tau / mu0) - exp(-tau / mu));
  }
  float cs = dot(-s, v), hg = 0.51 / pow(1.49 - 1.4 * cs, 1.5);
  vec3 L = alb * 2.0 * f * mix(1.0, hg, smoothstep(0.990, 0.993, x));
  // in the planet's shadow (2026-11-21, Phase 20A-5) only the ring itself darkens: its sparse parts (gaps, the dust out to
  // the F ring), seen at a grazing angle, would otherwise cover the sky behind as a hard dark wedge, where in sunlight
  // their own glow hides it
  float a = 1.0 - exp(-tau / mu);
  if (sh < 1.0) a *= mix(smoothstep(0.05, 0.4, tau), 1.0, sh);
  return vec4(L * sh, a);
}
// relief: height (body radii) at uv, the mip level matching the screen footprint, normal from the heights, and the
// light left after the terrain towards the Sun (horizon angle against the Sun's elevation, the Sun's disc as penumbra)
float hgt(vec2 uv, float lod) { return mix(uRelief4.x, uRelief4.y, textureLod(uRelief, uv, lod).r); }
float reliefLod(vec2 uv) { vec2 f = fwidth(uv) * vec2(textureSize(uRelief, 0)); return max(0.0, log2(max(max(f.x, f.y), 1e-6))); }
vec3 reliefN(vec3 n, vec2 uv, float lod, out float h0) {
  vec2 d = exp2(lod) / vec2(textureSize(uRelief, 0));
  h0 = hgt(uv, lod);
  float gE = (hgt(uv + vec2(d.x, 0.0), lod) - hgt(uv - vec2(d.x, 0.0), lod)) / (2.0 * d.x * 6.2831853 * max(length(n.xy), 0.02));
  float gN = (hgt(uv + vec2(0.0, d.y), lod) - hgt(uv - vec2(0.0, d.y), lod)) / (2.0 * d.y * 3.1415927);
  vec3 e = normalize(vec3(-n.y, n.x, 0.0) + vec3(1e-7, 0.0, 0.0)), nn = cross(n, e);
  return normalize(n - gE * e - gN * nn);
}
float reliefShadow(vec3 n, vec3 s, float h0, float lod) {
  float mu0 = dot(n, s); vec3 t = s - n * mu0; float tl = length(t);
  if (tl < 1e-4 || mu0 > 0.6) return 1.0;
  t /= tl;
  float elev = atan(mu0, tl), r0 = 1.0 + h0, hor = -2.0, d = 6.2831853 / float(textureSize(uRelief, 0).x) * exp2(lod);
  for (int k = 0; k < 14; k++) {
    vec3 q = n * cos(d) + t * sin(d); float rq = 1.0 + hgt(dirUV(q), lod);
    hor = max(hor, atan(rq * cos(d) - r0, rq * sin(d)));
    d *= 1.5;
  }
  return smoothstep(-uRelief4.w, uRelief4.w, elev - hor);
}
// lit colour (linear, before tone mapping) of the globe at n; rs: sunlight left after the rings
vec3 globeColor(vec3 n, vec3 s, vec3 v, float rs) {
  vec2 uv = globeUV(n);
  vec3 base = uColor;
  if (uTex > 0.5) {
    vec3 t = satur(texture(uMap, uv).rgb, uSat);
    if (uVoid.a > 0.5) t = voidFill(uMap, t, uv, n.z);
    if (uMix2 > 0.0) {
      vec3 t2 = satur(texture(uMap2, uv).rgb, uSat);
      t = mix(t, uVoid.a > 0.5 ? voidFill(uMap2, t2, uv, n.z) : t2, uMix2);
    }
    base = mix(uColor, t, uMix);
  }
  if (uEmit > 0.5) return base * 4.0; // the Sun: well above white, compressed by the tone mapping
  float mu0 = dot(n, s), mu = dot(n, v), lit;
  if (uLayers.w > 0.5) { // relief: Lommel–Seeliger on the terrain's normal, cast shadows
    float lod = reliefLod(uv), h0; vec3 np = reliefN(n, uv, lod, h0);
    float m0 = max(dot(np, s), 0.0);
    lit = min(1.6, 2.0 * m0 / (m0 + max(dot(np, v), 0.0) + 1e-3)) * smoothstep(-0.01, 0.01, mu0);
    if (uRelief4.z > 0.5 && mu0 > -0.05) lit *= reliefShadow(n, s, h0, lod);
  } else if (uPhot > 0.5) lit = max(mu0, 0.0);
  else lit = globeLit(globeDay(n, s));
  lit *= rs;
  vec3 col = base * lit * (uLimb > 0.5 ? plainShade(n, s, mu) : 1.0);
  float ca = 0.0;
  if (uLayers.x > 0.5) { // clouds: their shadow a little towards the Sun (~10 km up), then the clouds themselves
    vec2 du = dFdx(uv), dv = dFdy(uv);
    ca = texture(uClouds, uv + vec2(uCloudRot, 0.0)).r;
    vec3 sp = normalize(n + s * (0.0016 / max(mu0, 0.12)));
    col *= 1.0 - 0.55 * textureGrad(uClouds, dirUV(sp) + vec2(uCloudRot, 0.0), du, dv).r;
  }
  if (uLayers.z > 0.5) { // the Sun's glint on water (Blinn–Phong, Fresnel; same units as the diffuse albedo)
    vec3 w = texture(uOcean, uv).rgb, hv = normalize(s + v);
    float water = smoothstep(0.03, 0.08, max(w.r, max(w.g, w.b)));
    float F = 0.02 + 0.98 * pow(1.0 - max(dot(hv, v), 0.0), 5.0);
    col += vec3(water * (1.0 - ca) * F * 28.5 * pow(max(dot(n, hv), 0.0), 220.0) * max(mu0, 0.0)) * rs;
  }
  if (uLayers.x > 0.5) col = mix(col, vec3(0.85 * lit), ca);
  if (uNightLo > 0.0) col += mix(base, vec3(0.85), ca) * uNightLo * NIGHT_LO * (1.0 - smoothstep(-0.12, 0.02, mu0));
  if (uLayers.y > 0.001) col += texture(uNight, uv).rgb * vec3(1.0, 0.78, 0.5) * 0.6 * uLayers.y * (1.0 - smoothstep(-0.12, 0.02, mu0)) * (1.0 - ca);
  return col + atmGlow(n, s, mu, uGlow);
}
// a thick hazy shell (Venus, Titan) along the ray ro + t rd (body radii, planet at the origin): premultiplied colour of
// the light it scatters towards the viewer (single scattering, half Henyey–Greenstein half isotropic for the multiple
// scattering it leaves out) and its opacity; stops at the surface, sunlight dimmed by the slant column above each point
vec4 hazeRay(vec3 ro, vec3 rd, vec3 s) {
  float R1 = 1.0 + uHaze.w, b = dot(ro, rd), D = b * b - dot(ro, ro) + R1 * R1;
  if (D <= 0.0) return vec4(0.0);
  float t0 = max(0.0, -b - sqrt(D)), t1 = -b + sqrt(D), Ds = b * b - dot(ro, ro) + 1.0;
  if (Ds > 0.0) { float ts = -b - sqrt(Ds); if (ts > 0.0) t1 = min(t1, ts); }
  if (t1 <= t0) return vec4(0.0);
  float H = uHaze.y, k = uHaze.z / H, g = uHazeC.a, cs = dot(rd, s);
  float ph = 0.5 + 0.5 * (1.0 - g * g) / pow(1.0 + g * g - 2.0 * g * cs, 1.5);
  // steps crowd quadratically towards the ray's lowest point (most of the haze is within a few scale heights of it):
  // 12 before it, 12 after, in order along the ray
  float tc = clamp(-b, t0, t1), tau = 0.0, L = 0.0;
  for (int i = 0; i < 24; i++) {
    float j = i < 12 ? float(11 - i) : float(i - 12), sg = i < 12 ? -1.0 : 1.0, len = i < 12 ? tc - t0 : t1 - tc;
    float dt = len * (2.0 * j + 1.0) / 144.0;
    vec3 p = ro + rd * (tc + sg * len * (j + 0.5) * (j + 0.5) / 144.0); float r = length(p), h = r - 1.0;
    float rho = exp(-h / H) + uHazeL.z * exp(-(h - uHazeL.x) * (h - uHazeL.x) / (uHazeL.y * uHazeL.y)), dtau = k * rho * dt;
    // sunlight at p: the surface's shadow (softened over a scale height) and the slant column towards the Sun, a
    // continuous air mass (Chapman's horizontal value amh at cz = 0, up to twice it below the local horizon)
    float cz = dot(p, s) / r, amh = sqrt(1.5708 * r / H);
    float lit = cz >= 0.0 ? 1.0 : smoothstep(0.0, H, r * sqrt(max(0.0, 1.0 - cz * cz)) - 1.0);
    float am = cz >= 0.0 ? 1.0 / (cz + 1.0 / amh) : amh * (1.0 + min(1.0, -cz * amh));
    L += exp(-tau - 0.5 * dtau) * dtau * lit * exp(-uHaze.z * exp(-h / H) * am);
    tau += dtau;
  }
  return vec4(uHazeC.rgb * 2.0 * L * ph, 1.0 - exp(-tau));
}
`,GLB={cv:null,gl:null,u:null,tex:new Map,white:null,fail:!1},GLOBE_VS=`#version 300 es
in vec2 aP; uniform vec4 uRect; out vec2 vP;
void main() { vP = vec2(uRect.x + aP.x * uRect.z, uRect.y + aP.y * uRect.w); gl_Position = vec4(aP * 2.0 - 1.0, 0.0, 1.0); }`,GLOBE_FS=`#version 300 es
precision highp float;
in vec2 vP; out vec4 oC;
uniform mat3 uRot; uniform vec3 uSun; uniform float uPx;
${GLOBE_GLSL}
${TONEMAP_GLSL}
vec3 toSRGB(vec3 c) { return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
void main() {
  vec2 p = vP; float d2 = dot(p, p), d = sqrt(d2);
  mat3 Rt = transpose(uRot); vec3 sO = Rt * uSun, vO = Rt * vec3(0.0, 0.0, 1.0);
  vec4 col = vec4(0.0); float zs = -2.0;
  if (d < 1.0 + 1.5 / uPx) {
    vec3 n = vec3(p, sqrt(max(0.0, 1.0 - d2))), b = Rt * n; zs = n.z;
    vec3 c = globeColor(b, sO, vO, uRing > 0.5 ? ringShadow(uRingR, b, sO) : 1.0);
    float cov = clamp((1.0 - d) * uPx + 0.5, 0.0, 1.0);
    col = vec4(c * cov, cov);
  }
  if (uHaze.x > 0.5) { vec4 h = hazeRay(Rt * vec3(p, 3.0), Rt * vec3(0.0, 0.0, -1.0), sO); col = h + col * (1.0 - h.a); }
  if (uRing > 0.5) {
    vec3 rn = uRot[2];
    if (abs(rn.z) > 1e-4) {
      float z = -(p.x * rn.x + p.y * rn.y) / rn.z;
      vec3 qb = Rt * vec3(p, z); float r = length(qb.xy);
      if (r >= uRingR.x && r <= uRingR.y && (d2 >= 1.0 || z > zs)) {
        vec4 rc = ringShade((r - uRingR.x) / (uRingR.y - uRingR.x), sO, vO, sphereShadow(qb, sO));
        col = rc + col * (1.0 - rc.a);
      }
    }
  }
  oC = col.a > 0.0 ? vec4(toSRGB(toneMap(col.rgb / col.a)) * col.a, col.a) : vec4(0.0);
}`,GLB_UNI=["uRect","uRot","uSun","uColor","uTex","uSat","uLimb","uMix","uMix2","uPx","uRing","uRingR","uRingHas","uTauHas","uGlow","uPhot","uEmit","uCloudRot","uLayers","uNightLo","uRelief4","uHaze","uHazeC","uHazeL","uVoid","uVoidZ"],GLB_SAMP=["uMap","uMap2","uRingMap","uTau","uClouds","uNight","uOcean","uRelief"];function globeInit(){if(GLB.gl||GLB.fail)return!!GLB.gl;try{const e=document.createElement("canvas"),t=e.getContext("webgl2",{premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1});if(!t)throw new Error("no webgl2");const o=(r,a)=>{const l=t.createShader(r);if(t.shaderSource(l,a),t.compileShader(l),!t.getShaderParameter(l,t.COMPILE_STATUS))throw new Error(t.getShaderInfoLog(l));return l},n=t.createProgram();if(t.attachShader(n,o(t.VERTEX_SHADER,GLOBE_VS)),t.attachShader(n,o(t.FRAGMENT_SHADER,GLOBE_FS)),t.linkProgram(n),!t.getProgramParameter(n,t.LINK_STATUS))throw new Error(t.getProgramInfoLog(n));t.useProgram(n);const i=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,i),t.bufferData(t.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),t.STATIC_DRAW);const u=t.getAttribLocation(n,"aP");t.enableVertexAttribArray(u),t.vertexAttribPointer(u,2,t.FLOAT,!1,0,0);const c={};for(const r of[...GLB_UNI,...GLB_SAMP])c[r]=t.getUniformLocation(n,r);return GLB_SAMP.forEach((r,a)=>t.uniform1i(c[r],a)),GLB.white=t.createTexture(),t.bindTexture(t.TEXTURE_2D,GLB.white),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,1,1,0,t.RGBA,t.UNSIGNED_BYTE,new Uint8Array([255,255,255,255])),e.addEventListener("webglcontextlost",r=>{r.preventDefault(),GLB.tex.clear(),GLB.gl=null,GLB.fail=!0}),Object.assign(GLB,{cv:e,gl:t,u:c}),TEX_DROP.push(r=>{const a=GLB.tex.get(r);a&&GLB.gl&&GLB.gl.deleteTexture(a),GLB.tex.delete(r)}),!0}catch{return GLB.fail=!0,!1}}function globeTexture(e,t,o){let n=GLB.tex.get(e);if(n)return n;const i=GLB.gl;return n=i.createTexture(),i.bindTexture(i.TEXTURE_2D,n),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!0),i.texImage2D(i.TEXTURE_2D,0,o?i.RGBA8:i.SRGB8_ALPHA8,i.RGBA,i.UNSIGNED_BYTE,e),i.generateMipmap(i.TEXTURE_2D),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR_MIPMAP_LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,t?i.REPEAT:i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE),GLB.tex.set(e,n),n}const linC=e=>{const t=parseInt(e.slice(1),16),o=n=>(n/=255,n<=.04045?n/12.92:Math.pow((n+.055)/1.055,2.4));return[o(t>>16&255),o(t>>8&255),o(t&255)]};function lookUniforms(e){return{nightLo:e&&e.nightLo?e.nightLo:0,layers:[e&&e.clouds?1:0,e&&e.night?e.nightK==null?1:e.nightK:0,e&&e.ocean?1:0,e&&e.relief?1:0],relief:e&&e.relief?[e.relief.h[0],e.relief.h[1],e.shadow?1:0,e.sunAng]:[0,0,0,.0047],haze:e&&e.haze?[1,e.haze.H,e.haze.tau,e.haze.top]:[0,1,0,0],hazeC:e&&e.haze?[...e.haze.col,e.haze.g]:[0,0,0,0],hazeL:e&&e.haze&&e.haze.layer?e.haze.layer:[0,1,0],cloudRot:e&&e.clouds?e.cloudRot:0,phot:e&&e.phot?1:0,void:e&&e.nodata?[...linC(e.nodata.tone),1]:[0,0,0,0],voidZ:e&&e.nodata?e.nodata.lat.map(t=>Math.sin(t*Math.PI/180)):[0,0]}}function drawGlobe(e,t,o,n,i,u,c,r){if(!globeInit())return!1;const a=GLB.gl,l=GLB.u,s=r.look,f=s.ring,d=n*Math.max(f?f.r[1]:1,s.haze?1+s.haze.top:1)+1,g=Math.max(0,Math.floor(t-d)),h=Math.min(i,Math.ceil(t+d)),m=Math.max(0,Math.floor(o-d)),x=Math.min(u,Math.ceil(o+d));if(h<=g||x<=m)return!0;const p=h-g,R=x-m,v=Math.ceil(p*c),y=Math.ceil(R*c);(GLB.cv.width<v||GLB.cv.height<y)&&(GLB.cv.width=Math.max(GLB.cv.width,v),GLB.cv.height=Math.max(GLB.cv.height,y)),a.viewport(0,0,v,y),a.uniform4f(l.uRect,(g-t)/n,(o-x)/n,p/n,R/n),a.uniformMatrix3fv(l.uRot,!0,r.rot),a.uniform3f(l.uSun,r.sun[0],r.sun[1],r.sun[2]),a.uniform3fv(l.uColor,linC(r.color)),a.uniform1f(l.uPx,n*c),a.uniform1f(l.uSat,s.sat),a.uniform1f(l.uLimb,s.limb?1:0),a.uniform1f(l.uEmit,0);const z=(M,E,T,S)=>{a.activeTexture(a.TEXTURE0+M),a.bindTexture(a.TEXTURE_2D,E?globeTexture(E,T,S):GLB.white)},b=s.tex;z(0,b&&b.e.img,!0,!1),z(1,b&&b.old&&b.old.img,!0,!1),a.uniform1f(l.uTex,b?1:0),a.uniform1f(l.uMix,b?texMix(b.base):0),a.uniform1f(l.uMix2,b&&b.old?b.mix:0),z(2,f&&f.e&&f.e.img,!1,!1),z(3,f&&f.tau&&f.tau.img,!1,!0),a.uniform1f(l.uRing,f?1:0),f&&(a.uniform2f(l.uRingR,f.r[0],f.r[1]),a.uniform1f(l.uRingHas,f.e?1:0),a.uniform1f(l.uTauHas,f.tau?1:0)),z(4,s.clouds&&s.clouds.img,!0,!0),z(5,s.night&&s.night.img,!0,!1),z(6,s.ocean&&s.ocean.img,!0,!0),z(7,s.relief&&s.relief.e.img,!0,!0);const w=lookUniforms(s);return a.uniform4fv(l.uLayers,w.layers),a.uniform1f(l.uNightLo,w.nightLo),a.uniform4fv(l.uRelief4,w.relief),a.uniform4fv(l.uHaze,w.haze),a.uniform4fv(l.uHazeC,w.hazeC),a.uniform3fv(l.uHazeL,w.hazeL),a.uniform1f(l.uCloudRot,w.cloudRot),a.uniform1f(l.uPhot,w.phot),a.uniform4fv(l.uVoid,w.void),a.uniform2fv(l.uVoidZ,w.voidZ),a.uniform4fv(l.uGlow,s.glow||[0,0,0,0]),a.clearColor(0,0,0,0),a.clear(a.COLOR_BUFFER_BIT),a.drawArrays(a.TRIANGLE_STRIP,0,4),e.drawImage(GLB.cv,0,GLB.cv.height-y,v,y,g,m,p,R),!0}function sunAngOf(e){let t=BODIES[e];for(;t&&t.parent&&t.parent!=="sun";)t=BODIES[t.parent];return .004652/(t&&t.orb?t.orb.jpl?t.orb.jpl[0][0]:t.orb.sb?t.orb.sb[1]:1:1)}function nightFade(e,t){const o=t&&t.img&&(t.img.naturalWidth||t.img.width)||0;if(!o)return 1;const n=2*Math.PI*e/o;return Math.max(0,Math.min(1,(5-n)/3))}function nightLow(e,t){return 1-(t?nightFade(e,t):Math.max(0,Math.min(1,(5-2*Math.PI*e/4096)/3)))}function globeLook(e,t,o,n,i,u,c){const r=lookOf(e);if(!r)return null;const a=texPinned(e),l=o&&(t>=6||a),s=r.b;l&&texEvict();const f=r.tex&&l?tierTex(r.tex,t,i||1024,n,e):null;if(f){const v=TEXC.get(tiersOf(r.tex)[0][1]);f.base=v&&v.ok?v:f.e}const d=r.rings?texReady(r.rings.file,l&&n):null,g=r.rings&&r.rings.tau?texReady(r.rings.tau.file,l&&n):null,h=(v,y)=>v&&y&&l?tierTex(v,t,i||1024,n,e):null,m=h(s.relief,u&&u.relief&&(t>=40||a)),x=h(s.clouds,u&&u.clouds&&TEXOPT.clouds),p=h(s.night,!0),R=h(s.ocean,u&&u.glint);return!l||!f&&!r.limb&&!r.rings&&!s.haze?null:{tex:f,sat:r.sat,limb:r.limb,nodata:f&&r.tex.nodata,glow:s.haze?[0,0,0,0]:r.glow,phot:s.phot==="lambert",ring:r.rings?{e:d,tau:g,r:r.rings.r.map(v=>v*r.rings.req/s.radius)}:null,relief:m?{e:m.e,h:s.relief.h.map(v=>v/1e3/s.radius)}:null,shadow:!!m&&(t>=140||a),sunAng:sunAngOf(e),clouds:x&&x.e,cloudRot:(c||0)/(20*86400)%1,night:p&&p.e,ocean:R&&R.e,nightK:nightFade(t,p&&p.e),nightLo:s.night?nightLow(t,p&&p.e):0,haze:s.haze&&!(e==="venus"&&TEXOPT.venusRadar)?{H:s.haze.H/s.radius,tau:s.haze.tau,top:s.haze.top/s.radius,g:s.haze.g,col:linC(s.color),layer:s.haze.layer?[s.haze.layer[0]/s.radius,s.haze.layer[1]/s.radius,s.haze.layer[2]]:null}:null}}const SKYC={stars:null,req:!1},OBLIQ=23.4392911*Math.PI/180;function skyReady(e,t){const o=tiersOf(SKY.milky);let n=null;return o.forEach(([,i],u)=>{const c=texReady(i,e&&(u===0||!!t&&u===o.length-1));c&&(n=c)}),e&&!SKYC.req&&(SKYC.req=!0,fetch(SKY.stars.file).then(i=>i.ok?i.arrayBuffer():null).then(i=>{i&&(SKYC.stars=starsFrom(new DataView(i)))}).catch(()=>{})),n&&SKYC.stars?{milky:n,stars:SKYC.stars}:null}function starsFrom(e){const t=e.byteLength/8,o=new Float32Array(3*t),n=new Float32Array(t),i=new Float32Array(3*t),u=Math.cos(OBLIQ),c=Math.sin(OBLIQ);for(let r=0;r<t;r++){const a=e.getUint16(8*r,!0)/65536*2*Math.PI,l=e.getInt16(8*r+2,!0)/32767*Math.PI/2,s=e.getInt16(8*r+6,!0),f=Math.cos(l)*Math.cos(a),d=Math.cos(l)*Math.sin(a),g=Math.sin(l);o[3*r]=f,o[3*r+1]=u*d+c*g,o[3*r+2]=-c*d+u*g,n[r]=e.getInt16(8*r+4,!0)/100,i.set(s===-32768?[1,1,1]:starRGB(s/1e3),3*r)}return{n:t,dir:o,mag:n,col:i}}function starRGB(e){const t=4600*(1/(.92*e+1.7)+1/(.92*e+.62)),o=(a,l,s,f)=>{const d=(a-l)/(a<l?s:f);return Math.exp(-.5*d*d)};let n=0,i=0,u=0;for(let a=380;a<=780;a+=5){const l=1/(Math.pow(a*1e-9,5)*(Math.exp(.014388/(a*1e-9*t))-1));n+=l*(1.056*o(a,599.8,37.9,31)+.362*o(a,442,16,26.7)-.065*o(a,501.1,20.4,26.2)),i+=l*(.821*o(a,568.8,46.9,40.5)+.286*o(a,530.9,16.3,31.1)),u+=l*(1.217*o(a,437,11.8,36)+.681*o(a,459,26,13.8))}const c=[3.2406*n-1.5372*i-.4986*u,-.9689*n+1.8758*i+.0415*u,.0557*n-.204*i+1.057*u].map(a=>Math.max(a,0)),r=Math.max(...c)||1;return c.map(a=>a/r)}const STAR_M0=1,SKY_GAIN=.5,SKY_LOD=0,skyHiNeed=e=>e>1.3*tiersOf(SKY.milky)[0][0]/360,starPeak=e=>Math.pow(10,-.4*(e-STAR_M0)),GLARE_GLSL="float glareI(float r) { return exp(-r * r / 0.3) + 0.3 / pow(1.0 + r * r / 1.96, 1.5) + 0.06 / (1.0 + r * r / 36.0); }",glareI=e=>Math.exp(-e*e/.3)+.3/Math.pow(1+e*e/1.96,1.5)+.06/(1+e*e/36),glareL=e=>3*Math.max(e,1.5)+12,GLARE_EXT=20;let GLARE_CV=null;function glareSprite(){if(GLARE_CV)return GLARE_CV;const e=512,t=document.createElement("canvas");t.width=t.height=e;const o=t.getContext("2d"),n=o.createImageData(e,e),i=[255,243,214];for(let u=0;u<e;u++)for(let c=0;c<e;c++){const r=Math.hypot(c+.5-e/2,u+.5-e/2)/(e/2)*GLARE_EXT,a=Math.min(1,glareI(r)*(1-Math.min(1,r/GLARE_EXT)**4)),l=4*(u*e+c);n.data[l]=i[0],n.data[l+1]=i[1],n.data[l+2]=i[2],n.data[l+3]=Math.round(255*a)}return o.putImageData(n,0,0),GLARE_CV=t}
