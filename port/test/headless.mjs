// 브라우저 없이 만든 게임(build/www)을 끝까지 돌려 보는 점검. 그림은 그리지 않고 장면 전환과 스크립트 오류만 본다.
// 사용: node test/headless.mjs   (먼저 ./build.sh web)
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url'; import { JSDOM } from 'jsdom';
const www = path.join(path.dirname(fileURLToPath(import.meta.url)), '../build/www');
const g = globalThis, on = {};
const J = new JSDOM(fs.readFileSync(path.join(www, 'index.html'), 'utf8').replace(/<script.*<\/script>/, ''), { url: 'http://localhost/' });
const d = J.window.document, make = d.createElement.bind(d);
const ctx2d = { drawImage() {}, fillRect() {}, fillText() {}, measureText: s => ({ width: s.length * 10 }) };
// 어떤 WebGL 함수를 불러도 조용히 넘어가는 대역
const gl = new Proxy({}, { get: (_, k) => (typeof k === 'string' && /^[A-Z_0-9]+$/.test(k) ? 1 : () => (k === 'getShaderParameter' ? true : {})) });
d.createElement = t => { const e = make(t); if (t === 'canvas') e.getContext = () => ctx2d; return e; };
const c = d.getElementById('c'); c.getContext = () => gl;
let hidden = false; Object.defineProperty(d, 'hidden', { get: () => hidden });
const node = () => new Proxy(function () {}, { get: (t, k) => (k === 'duration' ? 1 : k in t ? t[k] : node()), set: (t, k, v) => ((t[k] = v), true), apply: () => node() });
const store = {};
Object.defineProperty(g, 'localStorage', { configurable: true, value: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } } });
Object.assign(g, { window: g, document: d, innerWidth: +process.env.W || 780, innerHeight: +process.env.H || 360, devicePixelRatio: 1, addEventListener: (t, f) => (on[t] ??= []).push(f), requestAnimationFrame: () => 0,
  AudioContext: class { state = 'running'; destination = {}; createGain() { return node(); } createBufferSource() { return node(); } createOscillator() { return node(); } decodeAudioData() { return Promise.resolve({ duration: 1 }); } resume() { return Promise.resolve(); } suspend() { return Promise.resolve(); } },
  fetch: async u => { const b = fs.readFileSync(path.join(www, u)); return { ok: true, json: async () => JSON.parse(b), arrayBuffer: async () => b }; },
  Image: class { set src(u) { queueMicrotask(() => (fs.existsSync(path.join(www, u)) ? this.onload() : this.onerror())); } } });
export const ev = s => vm.runInThisContext(s);
ev(fs.readFileSync(path.join(www, 'planck.min.js'), 'utf8')); ev(fs.readFileSync(path.join(www, 'game.js'), 'utf8'));
for (let i = 0; i < 200 && !g.READY; i++) await new Promise(r => setTimeout(r, 25));
if (!g.READY) throw new Error('게임이 시작되지 않음'); ev('paused=true');
export const run = s => ev(`for(let i=0;i<${Math.round(s * 60)};i++)tick();render()`);
export const key = code => { for (const f of on.keydown) f({ code, preventDefault() {}, target: d.body }); };
export const hide = v => { hidden = v; d.dispatchEvent(new J.window.Event('visibilitychange')); ev('paused=true'); };
export const text = id => d.getElementById(id)?.textContent ?? '';
export const press = (sel, label) => [...d.querySelectorAll(sel)].find(b => b.textContent === label).click();
export const saved = store;
let bad = 0;
export const ok = (name, cond) => { console.log(cond ? 'ok  ' : 'FAIL', name); if (!cond) bad++; };
export const done = () => { const e = ev('[...errs.keys()]'); ok('스크립트 오류 없음 ' + e.join(' | '), !e.length); process.exit(bad ? 1 : 0); };
