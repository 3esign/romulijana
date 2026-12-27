// Romulijana · Hod — građa kao pravilo, ne kao slika. Slog svake površine računa se iz mera u ugovoru tela
// (visina reda, razmak slojeva opeke, visina sokla), u koordinatama sveta. Nema nijedne teksture.
// Boje su procena sa jedne fotografije sadašnjeg stanja (W62, kasno popodne) i tako su upisane u ART_BIBLE.md.
import * as THREE from 'three';

export const GRADJA = { gips: 0, opus_mixtum: 1, opus_listatum: 2, pescar_kvaderi: 3, opus_mixtum_hram: 4, beli_krecnjak: 5, beli_mermer: 6,
  zelena_breca: 7, mermerne_tegule: 8, lomljeni_kamen: 9, trpanac: 10, otisak: 11, tlo: 12, zid_neopisan: 13, ulica: 14 };
export const NIVO = { N: 0, I: 1, H: 2, P: 3 };

const PARS = /* glsl */`
uniform int uM; uniform int uGradja; uniform int uNivo; uniform int uLinTip;
uniform float uLinY; uniform float uSoklDo; uniform float uRed; uniform float uPruge; uniform float uOd; uniform float uDo;
uniform vec3 uZn;
uniform sampler2D uDodir; uniform vec4 uDodirOkvir; uniform float uDodirJ; uniform float uDodirSloj; uniform float uDodirOd; uniform float uDodirPod;
varying vec3 vWp; varying vec3 vWn;
float hodVis = 0.0;      // reljef površine u metrima (fuga je udubljena); čita ga normala
float hodLin = 0.0;      // linija nalaza na ovoj tački (0–1): sija sama, pa je ista crvena i u senci
vec3 S(float r, float g, float b){ return pow(vec3(r, g, b) / 255.0, vec3(2.2)); }
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec2 h22(vec2 p){ return vec2(h21(p), h21(p + 17.17)); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
float fbm(vec2 p){ return 0.5 * vn(p) + 0.25 * vn(p * 2.03 + 7.1) + 0.125 * vn(p * 4.01 + 3.7) + 0.0625 * vn(p * 8.07 + 1.3); }
// red blokova: x = fuga (0..1), y = ton bloka (0..1)
vec2 hodRed(float s, float h, float vis, float duz, float fuga, float px){
  float r = floor(h / vis);
  float x = (s + h21(vec2(r, 3.0)) * duz) / duz;
  float fx = fract(x), fy = fract(h / vis);
  float d = min(min(fx, 1.0 - fx) * duz, min(fy, 1.0 - fy) * vis);
  float j = 1.0 - smoothstep(fuga * 0.5 - px, fuga * 0.5 + px, d);
  j *= 1.0 - smoothstep(vis * 0.35, vis * 1.5, px);
  return vec2(j, h21(vec2(floor(x), r)));
}
// lomljeni kamen: ćelije nepravilnog kamena u malteru. x = malter (0..1), y = ton kamena
vec2 hodLom(vec2 q, float px, float kr){
  vec2 i = floor(q), f = fract(q); float d1 = 9.0, d2 = 9.0; vec2 id = vec2(0.0);
  for (int a = -1; a <= 1; a++) for (int b = -1; b <= 1; b++) {
    vec2 o = vec2(float(a), float(b)); vec2 r = o + 0.15 + 0.7 * h22(i + o) - f; float d = dot(r, r);
    if (d < d1) { d2 = d1; d1 = d; id = i + o; } else if (d < d2) d2 = d; }
  float ivica = sqrt(d2) - sqrt(d1);
  float m = 1.0 - smoothstep(0.025, 0.025 + 0.065 + px * kr, ivica);
  m *= 1.0 - smoothstep(0.25, 1.1, px * kr);
  return vec2(m, h21(id));
}
// polje dodira (hod/dodir.js): razlivena zauzetost osnove. Na licu pravog zida je 0,5; više znači ugao ili uzak prolaz. 1 = otvoreno nebo.
float hodDodir(){
  if (uDodirJ <= 0.0 || uDodirPod > 2.5) return 1.0;      // 3 = telo 3D snimka: nosi svoj zaklon neba u boji temena
  vec3 n = normalize(vWn);
  if (uGradja == 12 || (n.y > 0.6 && uDodirPod > 0.5)) {      // tlo i pod: podnožje mase (široko) i sam dodir (usko)
    vec4 f = texture2D(uDodir, (vWp.xz - uDodirOkvir.xy) * uDodirOkvir.z);
    vec2 g = (uGradja != 12 && uDodirPod > 1.5) ? f.ba : f.rg;
    float su = clamp(g.x * 2.0, 0.0, 1.0), ss = clamp(g.y * 2.0, 0.0, 1.0);
    return mix(1.0, (1.0 - 0.55 * ss * sqrt(ss)) * (1.0 - 0.58 * su * (0.4 + 0.6 * su)), uDodirJ);
  }
  if (abs(n.y) > 0.6) return 1.0;
  vec2 h = normalize(n.xz + vec2(1e-5, 0.0));
  // uzorak ispred lica na rastojanju σ: prav zid tu daje 0,16; višak je druga masa (ugao, naspramni zid)
  vec4 fu = texture2D(uDodir, (vWp.xz + h * 0.60 - uDodirOkvir.xy) * uDodirOkvir.z);
  vec4 fs = texture2D(uDodir, (vWp.xz + h * 3.00 - uDodirOkvir.xy) * uDodirOkvir.z);
  float usko = uDodirSloj < 0.5 ? fu.r : fu.b, siroko = uDodirSloj < 0.5 ? fs.g : fs.a;
  float eu = clamp((usko - 0.19) / 0.36, 0.0, 1.0), es = clamp((siroko - 0.19) / 0.40, 0.0, 1.0);
  float stopa = exp(-max(vWp.y - uDodirOd, 0.0) / 0.42);
  return mix(1.0, (1.0 - 0.50 * es) * (1.0 - 0.36 * eu) * (1.0 - 0.30 * stopa), uDodirJ);
}
vec3 hodBoja(){
  vec3 n = normalize(vWn); vec3 p = vWp;
  float gore = step(0.6, abs(n.y));
  float presek = step(0.6, n.y);      // gornja površina zida; podgled luka nosi slog zida
  vec2 t = normalize(vec2(-n.z, n.x) + vec2(1e-5, 0.0));
  float s = mix(dot(p.xz, t), p.x, gore);
  float h = mix(p.y, p.z, gore);
  float px = clamp(max(fwidth(s), fwidth(h)), 0.0005, 4.0);
  vec3 kamen = S(166., 155., 124.), opeka = S(168., 100., 76.), malter = S(206., 198., 182.), tufo = S(132., 131., 122.);
  vec3 pescar = S(188., 170., 134.), krecnjak = S(216., 209., 193.), mermer = S(234., 232., 226.), gips = S(228., 224., 216.);
  vec3 lom = S(148., 142., 126.);
  vec3 cinober = S(227., 66., 52.);
  // Šum se u programu poziva na pet mesta, a ne na dvanaest: zid i tlo, i građe koje se međusobno isključuju, dele mesto,
  // a svako mesto dobija iste koordinate kao pre. Prevodilac umeće telo funkcije na svakom mestu poziva, pa je
  // prevođenje ovog programa trajalo oko 3 s (mera 25.12.2026, RX 580); izgled se ne menja.
  bool jeTlo = uGradja == 12 || uGradja == 14; vec2 sh = vec2(s, h);
  float fa = fbm(jeTlo ? p.xz * 0.035 + 3.0 : sh * 1.7);
  float fb = fbm(jeTlo ? p.xz * 0.55 + 9.0 : sh * 23.0);
  float fc = fbm(jeTlo ? p.xz * 5.5 : vec2(s * 0.085, h * 0.17) + 11.0);
  float fd = fbm(jeTlo ? p.xz * 31.0 : uGradja == 6 ? vec2(s * 0.6, h * 2.4) : uGradja == 7 ? sh * 9.0 : uGradja == 13 ? sh * 0.8 : sh * 0.9);
  float fe = fbm(p.xz * 0.21 + 5.0);      // talas tla
  float zrno = fa;
  float sitno = fb * (1.0 - smoothstep(0.004, 0.03, px));
  float mak = fc;
  vec3 baza = gips; vec3 srednja = gips; vec2 rd = vec2(0.0, 0.5); float slog = 0.0; float dub = 0.012;
  if (uGradja == 1) {            // opus mixtum bedema: sloj od tri reda opeke na 1,8–2,5 m (R04 p077)
    float per = 2.15; float y = mod(h, per);
    if (y < 0.20) { baza = opeka; rd = hodRed(s, y, 0.0667, 0.44, 0.018, px); }
    else { baza = kamen; rd = hodRed(s, y - 0.20, 0.243, 0.46, 0.026, px); }
    srednja = mix(kamen, opeka, 0.093); slog = 1.0;
  } else if (uGradja == 2) {     // kapija: kvaderi tufopeščara do sokla, iznad opus listatum (R04 p068)
    if (h < uSoklDo) { baza = tufo; rd = hodRed(s, h, uSoklDo / 5.0, 0.95, 0.012, px); srednja = tufo; dub = 0.008; }
    else if (h < uSoklDo + 0.15) { baza = krecnjak; rd = vec2(0.0, 0.5); srednja = krecnjak; }
    else { float y = mod(h - uSoklDo - 0.15, 0.40);
      if (y < 0.20) { baza = kamen; rd = hodRed(s, y, 0.20, 0.42, 0.022, px); }
      else { baza = opeka; rd = hodRed(s, y - 0.20, 0.0667, 0.44, 0.018, px); }
      srednja = mix(kamen, opeka, 0.5); }
    slog = 1.0;
  } else if (uGradja == 3) {     // opus quadratum od peščara, red 23,15 cm (W79 str. 138)
    baza = pescar; rd = hodRed(s, h, uRed, 0.92, 0.009, px); srednja = pescar; slog = 1.0; dub = 0.006;
  } else if (uGradja == 4) {     // cela: tri reda kamena oko 75 cm i tri reda opeke (RH-003)
    float y = mod(h, 0.95);
    if (y < 0.75) { baza = kamen; rd = hodRed(s, y, 0.25, 0.5, 0.024, px); }
    else { baza = opeka; rd = hodRed(s, y - 0.75, 0.0667, 0.44, 0.018, px); }
    srednja = mix(kamen, opeka, 0.21); slog = 1.0;
  } else if (uGradja == 5) { baza = krecnjak; rd = hodRed(s, h, 0.39, 0.82, 0.008, px); srednja = krecnjak; slog = 1.0; dub = 0.005;
  } else if (uGradja == 6) { baza = mermer * (0.94 + 0.08 * fd); srednja = mermer;
  } else if (uGradja == 7) { float k = smoothstep(0.52, 0.6, fd); baza = mix(S(78., 106., 92.), S(156., 176., 158.), k); srednja = S(92., 118., 104.);
  } else if (uGradja == 8) { baza = mermer * 0.93; rd = hodRed(p.x, length(p.yz) , 0.55, 0.42, 0.02, px); srednja = mermer * 0.93; slog = 1.0; dub = 0.02;
  } else if (uGradja == 9 || uGradja == 10) {   // lomljeni kamen u malteru; trpanac je sitniji
    float kr = uGradja == 9 ? 5.4 : 8.5;
    // kamen leži: ćelije su šire nego više, a svaki treći red je blago poravnat (zidar slaže po visini)
    float hh = h * 1.9 + 0.22 * sin(s * 2.1);
    rd = hodLom(vec2(s, hh) * kr, px, kr); baza = lom * (1.02 + 0.16 * fd); srednja = mix(lom, malter, 0.3); slog = 1.0; dub = 0.009;
  } else if (uGradja == 11) { baza = S(198., 190., 172.); srednja = baza;
  } else if (uGradja == 13) {   // nađen zid ili kamen čiji slog i vrsta nisu u bazi: pun, težak ton kamena i maltera (jasna tonska razlika od I i H)
    baza = S(116., 108., 94.) * (0.90 + 0.16 * fd + 0.08 * (sitno - 0.45)); srednja = S(162., 154., 138.);
    hodVis = 0.004 * (fd - 0.5) + 0.002 * sitno;
  } else if (uGradja == 14) {
    // traka ulice (RT-020): utabana zemlja bez trave, za nijansu svetlija od tla; građa i popločanje nisu u bazi
    float g3 = fc * (1.0 - smoothstep(0.03, 0.35, px)), g4 = fd * (1.0 - smoothstep(0.004, 0.05, px));
    baza = S(166., 155., 132.) * (0.91 + 0.09 * fb + 0.20 * (g3 - 0.45) + 0.22 * (g4 - 0.45));
    hodVis = 0.018 * g3 + 0.009 * g4; srednja = baza;
  } else if (uGradja == 12) {
    // tlo nije podatak: smirena utabana zemlja sa suvom travom i sitnim šljunkom izbliza, bez puteva
    float g = fa, g2 = fb;
    float g3 = fc * (1.0 - smoothstep(0.03, 0.35, px)), g4 = fd * (1.0 - smoothstep(0.004, 0.05, px));
    float trava = smoothstep(0.44, 0.64, 0.55 * g + 0.45 * g2);
    baza = mix(S(142., 132., 112.), S(114., 112., 86.), trava);
    baza *= 0.86 + 0.14 * g2 + 0.26 * (g3 - 0.45) + 0.30 * (g4 - 0.45);
    float kam = smoothstep(0.78, 0.89, vn(p.xz * 48.0)) * (1.0 - smoothstep(0.004, 0.032, px)) * (1.0 - 0.75 * trava);
    baza = mix(baza, S(168., 160., 144.), 0.48 * kam);
    float talas = fe * (1.0 - smoothstep(0.4, 2.5, px));
    hodVis = 0.028 * g3 + 0.012 * g4 + 0.006 * kam + 0.18 * talas; srednja = baza; }
  vec3 col;
  if (uGradja == 12 || uGradja == 14) col = baza;
  else if (uNivo == 0 || uNivo == 3) {     // nađeno: najdublji, najpuniji ton u hijerarhiji N > I > H (čita se i u grayscale-u)
    if (presek > 0.5 && slog > 0.5) {        // presek zida: jezgro od trpanca
      vec2 j = hodLom(p.xz * 6.5, px, 6.5);
      col = mix(lom * (0.72 + 0.38 * j.y), malter * 0.58, j.x); hodVis = -0.007 * j.x;
    } else {
      float tezina = uGradja == 13 ? 0.94 : 0.84;
      col = baza * tezina * (0.76 + 0.44 * rd.y) * (0.90 + 0.14 * zrno + 0.16 * (sitno - 0.45)) * (0.86 + 0.26 * mak);
      col = mix(col, malter * (uGradja == 9 || uGradja == 10 ? 0.58 : 0.62), rd.x * (uGradja == 9 || uGradja == 10 ? 0.84 : 0.94) * slog);
      hodVis = -dub * 1.35 * rd.x * slog + 0.003 * sitno + (uGradja == 13 ? hodVis : 0.0);
    }
  } else if (uNivo == 1) {                  // izvedeno: čist srednji ton bez fuga, između tamnog N i svetlog H
    col = mix(mix(srednja, baza, 0.36), malter * 0.74, 0.12 * slog) * (0.88 + 0.05 * zrno + 0.10 * mak);
    // tesanik čija je visina reda u izvoru nosi samo liniju reda: mera je poznata, kamen nije nađen
    if (uGradja == 3 && gore < 0.5) { float fy = fract(h / uRed); float d = min(fy, 1.0 - fy) * uRed;
      float j = (1.0 - smoothstep(0.004 - px, 0.004 + px, d)) * (1.0 - smoothstep(uRed * 0.35, uRed * 1.5, px)); col = mix(col, col * 0.76, j); }
    if (presek > 0.5) col = malter * 0.88;
  } else {                                  // hipoteza: najsvetliji, lagan mat krečni gips sa neprekidnom tihom šrafurom (bez preloma na zakrivljenim apsidama)
    float uC = ((p.x + p.z) * 0.7071 + p.y) * 2.2;
    float pxC = clamp(fwidth(uC), 0.0002, 256.0);
    float lg = max(0.0, log2(pxC * 6.0)), lf = floor(lg), lm = lg - lf, sA = exp2(lf), sB = sA * 2.0;
    float mS = mix(1.0 - smoothstep(0.048, 0.048 + pxC / sA, abs(fract(uC / sA) - 0.5)), 1.0 - smoothstep(0.048, 0.048 + pxC / sB, abs(fract(uC / sB) - 0.5)), lm);
    mS *= (1.0 - smoothstep(0.05, 0.22, pxC)) * (1.0 - gore);
    vec3 papirH = S(226., 225., 227.) * (0.985 + 0.03 * zrno);
    col = presek > 0.5 ? papirH * 1.02 : papirH * (1.0 - 0.062 * mS);
  }
  // arhitektonska ivica zida u stanju Kamen: uvučena stopna fuga na tlu (0–12 cm) i kapa/svetli rub na vrhu (0–13 cm)
  if (uM == 1 && uGradja != 12 && uGradja != 14 && gore < 0.5 && uDodirPod < 2.5) {
    if (uOd < 0.05 && uDo > 0.35) {
      float stp = 1.0 - smoothstep(0.0, 0.13, p.y - uOd);
      col *= 1.0 - 0.22 * stp;
      hodVis -= 0.008 * stp;
    }
    if (uDo - uOd > 0.6 && (uNivo == 1 || uNivo == 2)) {
      float dv = uDo - p.y;
      float rub = 1.0 - smoothstep(0.0, 0.045, dv);
      float pod = smoothstep(0.025, 0.055, dv) * (1.0 - smoothstep(0.065, 0.15, dv));
      col = mix(col, col * 1.08, rub);
      col *= 1.0 - 0.11 * pod;
      hodVis += 0.005 * rub - 0.006 * pod;
    }
  }
  if (uM == 2 && uNivo == 1) { col = S(204., 198., 186.); hodVis = 0.0; }      // nosač nađenog: masa bez sloga
  if (uM == 3) { col = (uGradja == 12) ? S(176., 172., 163.) : (uGradja == 14) ? S(194., 190., 180.) : S(222., 218., 210.); hodVis = 0.0; }
  if (uM == 4) { col = S(246., 243., 236.); hodVis = 0.0; }
  if (uM == 5) {
    hodVis = 0.0;
    col = (uGradja == 12) ? S(226., 222., 212.) : uZn;
    if (uGradja != 12 && uPruge > 0.5) { float u = (s - h) * 2.2; float pxu = clamp(fwidth(u), 0.001, 1.0);
      float m = smoothstep(0.25 - pxu, 0.25 + pxu, abs(fract(u) - 0.5)) * (1.0 - smoothstep(0.3, 0.9, pxu)); col = mix(col, vec3(1.0), 0.2 * m); }
  }
  if (uM == 6 && uGradja != 12) { float L = dot(col, vec3(0.2126, 0.7152, 0.0722)); col = mix(col, vec3(L), 0.45); }
  // linija nalaza: čista anti-alisovana cinober linija u ravni zida (bez lažne senke/podliva; tonska razlika N vs H nosi hijerarhiju u grayscale-u)
  if ((uM == 1 || uM == 5 || uM == 6) && uNivo == 0 && uLinY > 0.0 && gore < 0.5) {
    float fy = max(fwidth(p.y), 0.002);
    float w = max(0.055, 1.6 * fy);
    float m = smoothstep(uLinY - w - fy, uLinY - w + fy, p.y);
    if (uLinTip == 1) {
      float sd = abs(n.x) > abs(n.z) ? p.z : p.x;
      float fsd = max(fwidth(sd), 0.004);
      m *= 1.0 - smoothstep(0.62 - fsd, 0.62 + fsd, fract(sd / 1.4));
    }
    col = mix(col, cinober * 0.52, m); hodVis *= 1.0 - m; hodLin = m;
  }
  return col;
}
`;

const RELJEF = /* glsl */`
{ // reljef iz visine u metrima (fuge, zrno): nagib se računa iz izvoda na ekranu
  vec3 hp = -vViewPosition; vec3 dpx = dFdx(hp), dpy = dFdy(hp);
  float hx = dFdx(hodVis), hy = dFdy(hodVis);
  vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx); float det = dot(dpx, r1);
  vec3 g = sign(det) * (hx * r1 + hy * r2);
  normal = normalize(abs(det) * normal - 0.6 * g);
}`;

// polje dodira je jedno za ceo prizor: svi materijali dele iste tri vrednosti (prizor.js ih puni; na listu ostaje ugašeno)
export const DODIR_U = { uDodir: { value: null }, uDodirOkvir: { value: new THREE.Vector4(0, 0, 1, 0) }, uDodirJ: { value: 0 } };

export function hodMaterijal(u) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.96, metalness: 0, side: THREE.FrontSide, vertexColors: !!u.bojeTemena });
  m.userData.u = {
    uM: { value: 1 }, uGradja: { value: u.gradja | 0 }, uNivo: { value: u.nivo | 0 }, uLinTip: { value: u.linTip | 0 },
    uLinY: { value: u.linY == null ? -1 : u.linY }, uSoklDo: { value: u.soklDo || 0 }, uRed: { value: u.red || 0.2315 },
    uPruge: { value: u.pruge ? 1 : 0 }, uOd: { value: u.od || 0 }, uDo: { value: u.do || 0 }, uZn: { value: new THREE.Color(u.zn || '#888888') },
    uDodir: DODIR_U.uDodir, uDodirOkvir: DODIR_U.uDodirOkvir, uDodirJ: DODIR_U.uDodirJ,
    uDodirSloj: { value: u.dodirSloj ? 1 : 0 }, uDodirOd: { value: u.dodirOd || 0 }, uDodirPod: { value: u.dodirPod | 0 }
  };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, m.userData.u);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', 'varying vec3 vWp; varying vec3 vWn;\n#include <common>')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n vWp = (modelMatrix * vec4(transformed, 1.0)).xyz; vWn = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', PARS + '\n#include <common>')
      .replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = hodBoja();\n#ifdef USE_COLOR\n if (uDodirPod > 2.5) { diffuseColor.rgb *= vColor.rgb; } else if (uM == 1 || uM == 2 || uM == 3 || uM == 6) { float iv = (vColor.g - 0.5) * 2.0; diffuseColor.rgb *= 1.0 + 0.065 * max(iv, 0.0) - 0.14 * max(-iv, 0.0); }\n#endif')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + RELJEF)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += pow(vec3(227.0, 66.0, 52.0) / 255.0, vec3(2.2)) * hodLin * 0.55;')
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\n { float hd = hodDodir(); float hi = (uGradja == 12 || uGradja == 14) ? hd : mix(0.45, 1.0, hd); reflectedLight.indirectDiffuse *= hi; reflectedLight.directDiffuse *= mix(1.0, hd, 0.62); }\n#ifdef USE_COLOR\n if (uDodirPod > 2.5) { reflectedLight.indirectDiffuse *= 1.6; } else if (uM != 4) { float ao = clamp(vColor.r, 0.36, 1.0); float j = uM == 5 ? 0.35 : 1.0; reflectedLight.indirectDiffuse *= mix(1.0, mix(0.42, 1.0, ao), j); reflectedLight.directDiffuse *= mix(1.0, mix(0.72, 1.0, ao), j); }\n#endif');
  };
  m.customProgramCacheKey = () => 'hod-gradja-14';
  return m;
}

// Crtež: osvetljen prizor (sa bačenom senkom) prevodi se u šrafuru tušem na papiru.
// uRef je sjaj belog tla na suncu; šrafura se bira po odnosu prema njemu, pa ne zavisi od jačine svetla.
export const SRAFURA = {
  uniforms: { tDiffuse: { value: null }, uPx: { value: 1 }, uRef: { value: 1 } },
  vertexShader: /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse; uniform float uPx; uniform float uRef; varying vec2 vUv;
    float linija(vec2 f, float ugao, float korak, float deb){ float c = cos(ugao), s = sin(ugao); float u = (f.x * c + f.y * s) / korak; return 1.0 - smoothstep(deb, deb + 0.14, abs(fract(u) - 0.5)); }
    void main(){
      float r = dot(texture2D(tDiffuse, vUv).rgb, vec3(0.2126, 0.7152, 0.0722)) / uRef;
      vec2 f = gl_FragCoord.xy / uPx;
      vec3 papir = vec3(0.925, 0.906, 0.855), tus = vec3(0.085, 0.085, 0.10);
      float t = 0.0;
      t = max(t, 0.85 * linija(f, 0.785, 5.5, 0.07) * smoothstep(0.50, 0.40, r));      // površina okrenuta od sunca
      t = max(t, 0.90 * linija(f, -0.785, 5.5, 0.08) * smoothstep(0.25, 0.19, r));     // senka
      t = max(t, linija(f, 0.0, 3.5, 0.12) * smoothstep(0.085, 0.05, r));              // duboka senka
      t = max(t, smoothstep(0.03, 0.008, r));                                          // linija ivice (čist tuš)
      gl_FragColor = vec4(mix(papir, tus, t), 1.0);
    }`
};
