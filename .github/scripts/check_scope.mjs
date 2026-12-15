#!/usr/bin/env node
// RIF STUDIO 스크립트 정적 점검 — "눌러도 아무 일도 안 일어나는" 종류의 오류를 배포 전에 잡습니다.
//
//   node .github/scripts/check_scope.mjs [저장소 폴더]          JSON 출력: {findings:[...], info:{...}}  (매일 점검이 읽음)
//   node .github/scripts/check_scope.mjs [저장소 폴더] --gate   사람이 읽는 출력. 막아야 할 오류(high)가 있으면 종료 코드 1  (올리기 전 · 올릴 때마다)
//
// 왜 있나: 2026-12-15, 관리자 '사번 발급' 버튼이 눌러도 아무 반응이 없었습니다. 파일 중간에 잘못 놓인 "})();" 때문에
// 처리 코드가 자기 변수(PIN)를 못 찾았는데, 문법은 멀쩡해서 기존 점검(문법 · 깨진 링크)에 걸리지 않았습니다. 이 검사가 그런 것을 잡습니다.
//
// 페이지마다 실제로 불러오는 스크립트 묶음을 기준으로 봅니다 (브라우저와 같은 눈높이):
//   undef      그 페이지에서 정의된 적 없는 이름을 쓰는 코드 (ReferenceError → 버튼이 조용히 멈춤)
//   redeclare  한 페이지의 두 스크립트가 같은 이름을 맨 바깥에서 let/const/class 로 선언 (뒤 스크립트 전체가 실행되지 않음)
//   missing_id 코드가 찾는 화면 요소(id)가 그 페이지 HTML · 코드 어디에도 없음 (null 오류)
//   bug        그 밖의 확실한 실수 (중복 키, 도달할 수 없는 코드, const 재대입 등)
// 읽기만 합니다. 필요한 패키지(eslint · globals · espree · eslint-scope)는 RIFCHK_MODULES 폴더(기본: 이 파일이 있는 폴더)의 node_modules 에서 찾습니다.
//   처음 한 번:  npm ci --prefix .github/scripts --ignore-scripts
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DEPS = process.env.RIFCHK_MODULES || HERE;
const require = createRequire(path.join(DEPS, "x.js"));
const { Linter } = require("eslint");
const globalsPkg = require("globals");
const espree = require("espree");
const eslintScope = require("eslint-scope");

const ARGS = process.argv.slice(2), GATE = ARGS.includes("--gate"), TEXT = GATE || ARGS.includes("--text");
const ROOT = path.resolve(ARGS.find(a => !a.startsWith("--")) || ".");
const rel = p => path.relative(ROOT, p).split(path.sep).join("/");
const read = p => fs.readFileSync(path.join(ROOT, p), "utf8");
const exists = p => fs.existsSync(path.join(ROOT, p));
const walk = (d, out = []) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (e.name === ".git" || e.name === "node_modules" || e.name === ".github") continue; const p = path.join(d, e.name); e.isDirectory() ? walk(p, out) : out.push(rel(p)); } return out; };
const FILES = walk(ROOT), HTML = FILES.filter(f => f.endsWith(".html")).sort(), JS = FILES.filter(f => f.endsWith(".js")).sort();

// 바깥(CDN · 동적으로 붙이는 스크립트)이 만들어 주는 전역 이름
const CDN_GLOBALS = [[/supabase-js/, ["supabase"]], [/paypal\.com\/sdk/, ["paypal"]], [/daumcdn\.net\/mapjsapi/, ["daum"]], [/html2canvas/, ["html2canvas"]], [/jspdf/, ["jspdf", "jsPDF"]], [/jszip/i, ["JSZip"]], [/qrcode/i, ["QRCode"]], [/pdf-lib/, ["PDFLib"]], [/fontkit/, ["fontkit"]]];
const PARSE = { ecmaVersion: "latest", sourceType: "script", range: true, loc: true };
const F = [], INFO = {};
const add = (kind, key, sev, title, detail) => F.push({ kind, key: String(key).slice(0, 200), sev, src: "repo", title: String(title).slice(0, 280), detail: String(detail || "").slice(0, 900) });

// ── 스크립트 하나가 전역에 내놓는 이름
function analyze(code, name) {
  let ast;
  try { ast = espree.parse(code, PARSE); } catch (e) { return { error: e.message, vars: new Set(), lexical: new Set(), win: new Set() }; }
  const sm = eslintScope.analyze(ast, { ecmaVersion: 2024, sourceType: "script" });
  const g = sm.globalScope, vars = new Set(), lexical = new Set(), win = new Set();
  for (const v of g.variables) { if (!v.defs.length) continue; vars.add(v.name); if (v.defs.some(d => (d.type === "Variable" && d.parent && d.parent.kind !== "var") || d.type === "ClassName")) lexical.add(v.name); }
  // window.X = … / self.X = … / globalThis.X = … , Object.assign(window,{…})
  const W = new Set(["window", "self", "globalThis"]);
  (function visit(n) {
    if (!n || typeof n.type !== "string") return;
    if (n.type === "AssignmentExpression" && n.left.type === "MemberExpression" && !n.left.computed && n.left.object.type === "Identifier" && W.has(n.left.object.name)) win.add(n.left.property.name);
    if (n.type === "CallExpression" && n.callee.type === "MemberExpression" && n.callee.object.name === "Object" && n.callee.property.name === "assign" && n.arguments[0] && W.has(n.arguments[0].name) && n.arguments[1] && n.arguments[1].type === "ObjectExpression")
      for (const p of n.arguments[1].properties) if (p.key && (p.key.name || p.key.value)) win.add(p.key.name || p.key.value);
    for (const k in n) { if (k === "parent") continue; const c = n[k]; if (Array.isArray(c)) c.forEach(visit); else if (c && typeof c.type === "string") visit(c); }
  })(ast);
  return { ast, vars, lexical, win };
}
const AN = {}, SRC = {};
for (const f of JS) { SRC[f] = read(f); AN[f] = analyze(SRC[f], f); if (AN[f].error) add("js_syntax", f, "high", `스크립트 문법 오류: ${f}`, AN[f].error); }

// ── 페이지가 불러오는 스크립트 (순서대로). <base href> 를 따릅니다
function resolve(html, url) {
  if (/^(https?:)?\/\//i.test(url)) return { cdn: url };
  const t = read(html).slice(0, 4000), b = /<base\s+href="\/([^"]*)"/.exec(t);
  const p = url.split("#")[0].split("?")[0], base = p.startsWith("/") ? "" : (b ? b[1].replace(/\/$/, "") : path.posix.dirname(html));
  return { file: path.posix.normalize(path.posix.join(base === "." ? "" : base, p.replace(/^\//, ""))) };
}
const PAGES = {};
for (const h of HTML) {
  const t = read(h), list = [], ids = new Set();
  for (const m of t.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const attrs = m[1], src = /\bsrc\s*=\s*"([^"]+)"/i.exec(attrs), type = (/\btype\s*=\s*"([^"]+)"/i.exec(attrs) || [])[1] || "";
    if (/json|template/i.test(type)) continue;
    if (src) list.push({ ...resolve(h, src[1]), module: type === "module" });
    else if (m[2].trim()) list.push({ inline: m[2], at: t.slice(0, m.index).split("\n").length, module: type === "module" });
  }
  for (const m of t.matchAll(/\bid\s*=\s*"([^"]+)"/g)) ids.add(m[1]);
  PAGES[h] = { list, ids, handlers: [...t.matchAll(/\son([a-z]+)\s*=\s*"([^"]*)"/g)].map(m => ({ ev: m[1], code: m[2].replace(/&quot;/g, '"').replace(/&amp;/g, "&") })) };
}
// 스크립트가 실행 중에 붙이는 스크립트 (createElement("script") · el("script",{src})) 도 그 페이지의 것으로 칩니다
function dynamicOf(code, html) {
  const out = [];
  for (const m of code.matchAll(/\.src\s*=\s*"([^"]+\.js(?:\?[^"]*)?)"/g)) out.push(resolve(html, m[1]));
  for (const m of code.matchAll(/https?:\/\/[^"'`\s)]+/g)) out.push({ cdn: m[0] });
  return out;
}
for (const h of HTML) {
  const pg = PAGES[h], seen = new Set(pg.list.filter(x => x.file).map(x => x.file));
  for (let i = 0; i < pg.list.length; i++) {
    const s = pg.list[i], code = s.inline != null ? s.inline : (s.file && SRC[s.file]) || "";
    for (const d of dynamicOf(code, h)) { if (d.file) { if (!seen.has(d.file) && SRC[d.file] != null) { seen.add(d.file); pg.list.push({ ...d, dynamic: true }); } } else pg.list.push({ ...d, dynamic: true }); }
  }
}

// ── 페이지별 전역 이름 모으기
const BROWSER = { ...globalsPkg.browser };
const pageGlobals = h => {
  const pg = PAGES[h], g = new Set(), lex = {};
  pg.list.forEach((s, i) => {
    if (s.cdn) { for (const [re, names] of CDN_GLOBALS) if (re.test(s.cdn)) names.forEach(n => g.add(n)); return; }
    if (s.module) return;
    const a = s.inline != null ? (s.an = s.an || analyze(s.inline, h)) : AN[s.file];
    if (!a) return;
    a.vars.forEach(n => g.add(n)); a.win.forEach(n => g.add(n));
    a.lexical.forEach(n => (lex[n] = lex[n] || []).push(s.file || `${h} (페이지 안 스크립트, ${s.at}번째 줄)`));
    // 뒤 스크립트의 let/const 와 겹치는 var/function 도 오류
    a.vars.forEach(n => { if (!a.lexical.has(n)) (lex["\0" + n] = lex["\0" + n] || []).push(s.file || h); });
  });
  return { g, lex };
};

// "있는지 먼저 확인하고 쓰는" 이름은 건너뜁니다:  window.X && X.y  ·  typeof X !== "undefined" && X.y  ·  if (window.X) { X.y }  ·  window.X ? X.y : …
const walkAst = (n, fn) => { if (!n || typeof n.type !== "string") return; fn(n); for (const k in n) { if (k === "parent") continue; const c = n[k]; if (Array.isArray(c)) c.forEach(x => walkAst(x, fn)); else if (c && typeof c.type === "string") walkAst(c, fn); } };
const WIN = new Set(["window", "self", "globalThis"]);
function tested(n, acc = new Set()) {
  if (!n) return acc;
  if (n.type === "MemberExpression") { if (!n.computed && n.object.type === "Identifier" && WIN.has(n.object.name)) acc.add(n.property.name); else tested(n.object, acc); }
  else if (n.type === "UnaryExpression" && n.operator === "typeof" && n.argument.type === "Identifier") acc.add(n.argument.name);
  else if (n.type === "LogicalExpression" && n.operator === "&&") { tested(n.left, acc); tested(n.right, acc); }
  else if (n.type === "BinaryExpression") {
    const lit = [n.left, n.right].find(x => x.type === "Literal"), neg = lit && lit.value === "undefined";
    if (n.operator === "in" && n.left.type === "Literal" && n.right.type === "Identifier" && WIN.has(n.right.name)) acc.add(String(n.left.value));
    else if (((n.operator === "!==" || n.operator === "!=") && (!lit || neg || lit.value === null)) || ((n.operator === "===" || n.operator === "==") && lit && !neg && typeof lit.value === "string")) { tested(n.left, acc); tested(n.right, acc); }
  }
  return acc;
}
const guardCache = new Map();
function guarded(code) {
  if (guardCache.has(code)) return guardCache.get(code);
  const out = new Set(); let ast = null;
  try { ast = espree.parse(code, PARSE); } catch (_) {}
  const mark = (n, names) => walkAst(n, x => { if (x.type === "Identifier" && names.has(x.name)) out.add(`${x.name}:${x.loc.start.line}:${x.loc.start.column + 1}`); });
  if (ast) walkAst(ast, n => {
    if (n.type === "LogicalExpression" && n.operator === "&&") { const t = tested(n.left); if (t.size) mark(n.right, t); }
    else if (n.type === "IfStatement" || n.type === "ConditionalExpression") { const t = tested(n.test); if (t.size) mark(n.consequent, t); }
  });
  guardCache.set(code, out); return out;
}

// ── 1) 정의 안 된 이름 (페이지 × 스크립트)
const linter = new Linter({ configType: "flat" });
const undef = {};   // file|name|line → {file,name,line,col,pages:Set,text}
const usedOn = {};  // file → pages
function lintUndef(code, label, G, h, lineBase = 0) {
  const globals = {}; for (const k in BROWSER) globals[k] = "readonly"; G.forEach(n => (globals[n] = "writable"));
  const msgs = linter.verify(code, [{ languageOptions: { ecmaVersion: "latest", sourceType: "script", globals }, rules: { "no-undef": ["error", { typeof: false }] } }], { filename: "x.js" });
  const lines = code.split("\n"), safe = guarded(code);
  for (const m of msgs) {
    if (m.ruleId !== "no-undef") { if (m.fatal) add("js_syntax", label, "high", `스크립트 문법 오류: ${label}`, m.message); continue; }
    const name = (/^'(.+)' is not defined/.exec(m.message) || [])[1] || m.message, key = `${label}|${name}|${m.line + lineBase}`;
    if (safe.has(`${name}:${m.line}:${m.column}`)) continue;
    const u = (undef[key] = undef[key] || { file: label, name, line: m.line + lineBase, col: m.column, pages: new Set(), text: (lines[m.line - 1] || "").slice(Math.max(0, m.column - 60), m.column + 80).trim() });
    u.pages.add(h);
  }
}
for (const h of HTML) {
  const pg = PAGES[h], { g, lex } = pageGlobals(h);
  for (const n in lex) { if (n[0] === "\0") continue; const where = [...new Set(lex[n])], clash = lex["\0" + n] ? [...new Set(lex["\0" + n])].filter(x => !where.includes(x)) : [];
    if (where.length > 1 || clash.length) add("redeclare", `${h}:${n}`, "high", `한 페이지에서 같은 이름을 두 번 선언함: ${n} (${h})`, `${[...where, ...clash].join(" · ")} — 뒤에 불러오는 스크립트가 통째로 실행되지 않습니다 (SyntaxError: already been declared)`); }
  for (const s of pg.list) {
    if (s.cdn) continue;
    if (s.inline != null) lintUndef(s.inline, `${h} (페이지 안 스크립트)`, g, h, s.at - 1);
    else if (SRC[s.file] != null) { (usedOn[s.file] = usedOn[s.file] || new Set()).add(h); if (!s.module) lintUndef(SRC[s.file], s.file, g, h); }
    else add("broken_ref", `${h} → ${s.file}`, "mid", `없는 스크립트를 불러옴: ${h}`, s.file);
  }
  for (const hd of pg.handlers) lintUndef(`(function(event){${hd.code}\n})`, `${h} (on${hd.ev} 속성)`, g, h);
}
// 어느 페이지에도 안 붙는 스크립트 (서비스 워커 등)는 혼자서 봅니다
for (const f of JS) if (!usedOn[f]) {
  const G = new Set([...AN[f].vars, ...AN[f].win, ...Object.keys(globalsPkg.serviceworker)]);
  lintUndef(SRC[f], f, G, "(어느 페이지에도 없음)");
}
for (const u of Object.values(undef)) {
  const all = usedOn[u.file] ? usedOn[u.file].size : 0, some = u.pages.size;
  add("undef", `${u.file}:${u.name}:${u.line}`, "high", `정의된 적 없는 이름을 씀: ${u.name} — ${u.file}:${u.line}`,
    `${all && some < all ? `${all}개 페이지 중 ${some}개에서 (${[...u.pages].slice(0, 4).join(", ")})` : `불러오는 모든 페이지에서 (${[...u.pages].slice(0, 3).join(", ")})`} · …${u.text}…`);
}

// ── 2) 코드가 찾는 화면 요소(id)가 실제로 있는지
//     $("x").… / getElementById("x").… 처럼 "있다고 믿고 바로 쓰는" 곳만 봅니다 ($("x")?. 나 if($("x")) 는 건너뜀)
// 코드가 만들어 붙이는 id: id:"x" · id="x" 는 물론, sel("x",…) 같은 도우미로 만드는 경우도 있어서
// "찾는 자리($("x") · getElementById("x"))가 아닌 곳에 그 글자가 따옴표로 적혀 있으면" 만들어지는 것으로 봅니다
const litCache = {};
const madeIn = (f, id) => { const k = f + "\0" + id; if (k in litCache) return litCache[k];
  const code = SRC[f], q = id.replace(/[-]/g, "\\-"), all = (code.match(new RegExp(`["'\`]${q}["'\`]`, "g")) || []).length, look = (code.match(new RegExp(`(?:getElementById|(?<![\\w$.])\\$)\\(\\s*["']${q}["']`, "g")) || []).length;
  const html = new RegExp(`\\bid\\s*=\\s*\\\\?["']${q}\\\\?["']`).test(code);
  return (litCache[k] = all > look || html); };
// 같은 문장 앞쪽에서 그 요소가 있는지 먼저 확인한 경우( if($("x"))$("x").… · $("x")&&$("x").… )는 건너뜁니다
const idGuarded = (code, idx, id) => { const head = code.slice(Math.max(0, idx - 160), idx), cutAt = Math.max(head.lastIndexOf(";"), head.lastIndexOf("{"), head.lastIndexOf("}"), head.lastIndexOf("\n")); return new RegExp(`\\(\\s*["']${id}["']\\s*\\)\\s*(\\)|&&|\\?(?!\\.))`).test(head.slice(cutAt + 1)); };
const idUse = {};
for (const f of JS) {
  const code = SRC[f], alias = /(?:const|let|var)\s+\$\s*=\s*(?:\(?\s*(\w+)\s*\)?\s*=>\s*document\.getElementById\(\s*\1\s*\))/.test(code) || /\$\s*=\s*i\s*=>\s*document\.getElementById\(i\)/.test(code);
  const re = new RegExp(`(?:document\\.getElementById${alias ? "|(?<![\\w$.])\\$" : ""})\\(\\s*"([\\w-]+)"\\s*\\)\\s*(\\.|\\[)`, "g");
  for (const m of code.matchAll(re)) { if (idGuarded(code, m.index, m[1])) continue; const line = code.slice(0, m.index).split("\n").length; (idUse[f] = idUse[f] || []).push({ id: m[1], line }); }
}
// lib.js 등에 전역 $ 가 있으면 그것을 쓰는 파일도 포함
const globalDollar = JS.filter(f => AN[f].vars && AN[f].vars.has("$"));
for (const f of JS) { if (idUse[f]) continue; if (!/(?<![\w$.])\$\(\s*"/.test(SRC[f])) continue;
  const pages = usedOn[f] ? [...usedOn[f]] : []; if (!pages.some(h => PAGES[h].list.some(s => globalDollar.includes(s.file)))) continue;
  for (const m of SRC[f].matchAll(/(?<![\w$.])\$\(\s*"([\w-]+)"\s*\)\s*(\.|\[)/g)) { if (idGuarded(SRC[f], m.index, m[1])) continue; (idUse[f] = idUse[f] || []).push({ id: m[1], line: SRC[f].slice(0, m.index).split("\n").length }); } }
const miss = {};
for (const f in idUse) {
  const pages = usedOn[f] ? [...usedOn[f]] : [];
  for (const u of idUse[f]) {
    const bad = pages.filter(h => { const pg = PAGES[h]; if (pg.ids.has(u.id)) return false; return !pg.list.some(s => s.file && SRC[s.file] != null && madeIn(s.file, u.id)) && !pg.list.some(s => s.inline && new RegExp(`id\\s*[:=]\\s*["']${u.id}["']`).test(s.inline)); });
    if (bad.length) { const k = `${f}:${u.id}`; (miss[k] = miss[k] || { f, id: u.id, lines: new Set(), bad: new Set(), all: pages.length }).lines.add(u.line); bad.forEach(h => miss[k].bad.add(h)); }
  }
}
for (const m of Object.values(miss)) add("missing_id", `${m.f}:${m.id}`, m.bad.size === m.all ? "high" : "mid", `코드가 찾는 화면 요소가 없음: #${m.id} — ${m.f}:${[...m.lines].slice(0, 5).join(",")}`,
  m.bad.size === m.all ? `이 스크립트를 쓰는 ${m.all}개 페이지 어디에도 없습니다` : `${m.all}개 페이지 중 ${m.bad.size}개에 없습니다 (${[...m.bad].slice(0, 4).join(", ")})`);

// ── 3) 그 밖의 확실한 실수
const RULES = { "no-dupe-keys": 2, "no-dupe-args": 2, "no-dupe-else-if": 2, "no-duplicate-case": 2, "no-unreachable": 2, "no-const-assign": 2, "no-func-assign": 2, "no-class-assign": 2, "no-self-assign": 2, "no-self-compare": 2,
  "no-unsafe-negation": 2, "no-unsafe-optional-chaining": 2, "no-unsafe-finally": 2, "use-isnan": 2, "valid-typeof": 2, "no-cond-assign": [2, "except-parens"], "no-constant-binary-expression": 2, "no-sparse-arrays": 2, "no-obj-calls": 2,
  "getter-return": 2, "no-setter-return": 2, "no-compare-neg-zero": 2, "no-loss-of-precision": 2, "no-shadow-restricted-names": 2, "no-invalid-regexp": 2, "no-misleading-character-class": 2, "no-ex-assign": 2, "no-async-promise-executor": 2,
  "no-unreachable-loop": 2, "no-empty-pattern": 2, "no-dupe-class-members": 2, "no-new-native-nonconstructor": 2, "no-unused-private-class-members": 2, "for-direction": 2, "no-import-assign": 2, "no-template-curly-in-string": 2 };
for (const f of JS) {
  const msgs = linter.verify(SRC[f], [{ languageOptions: { ecmaVersion: "latest", sourceType: "script" }, rules: RULES }], { filename: "x.js" });
  const lines = SRC[f].split("\n");
  for (const m of msgs) { if (!m.ruleId) continue; add("bug", `${f}:${m.ruleId}:${m.line}:${m.column}`, "mid", `${m.ruleId} — ${f}:${m.line}`, `${m.message} · …${(lines[m.line - 1] || "").slice(Math.max(0, m.column - 50), m.column + 90).trim()}…`); }
}
// 문자열로 만든 HTML 안의 on…="…" 속성 (스크립트 범위 밖에서 실행돼 이름을 못 찾기 쉬움)
for (const f of JS) for (const m of SRC[f].matchAll(/\bon(click|change|submit|input|load|error)\s*=\s*\\?["']([^"'\\]{0,80})/g)) {
  const line = SRC[f].slice(0, m.index).split("\n").length; if (/^\s*(location\.reload\(\)|this\.|return false|event\.)/.test(m[2])) continue;
  add("inline_handler", `${f}:${line}`, "low", `문자열 안의 on${m[1]} 속성 — ${f}:${line}`, `on${m[1]}="${m[2]}…" · 이 코드는 전역에서 실행됩니다. 안에서 쓰는 이름이 전역에 있어야 합니다`);
}

INFO.id_lookups = Object.fromEntries(Object.entries(idUse).map(([f, v]) => [f, v.length]));
INFO.pages = HTML.length; INFO.scripts = JS.length; INFO.unused_scripts = JS.filter(f => !usedOn[f]);
INFO.counts = F.reduce((o, x) => ((o[x.kind] = (o[x.kind] || 0) + 1), o), {});
if (!TEXT) console.log(JSON.stringify({ findings: F, info: INFO }, null, 1));
else {
  const hi = F.filter(x => x.sev === "high"), mid = F.filter(x => x.sev === "mid");
  for (const x of hi) console.log(`✗ ${x.title}\n    ${x.detail}`);
  for (const x of mid) console.log(`· ${x.title}\n    ${x.detail}`);
  const looked = Object.values(INFO.id_lookups).reduce((a, b) => a + b, 0);
  console.log(hi.length ? `\n막아야 할 오류 ${hi.length}건 — 고친 뒤에 올리세요 (그대로 올리면 그 화면의 버튼이 조용히 멈춥니다).`
    : `통과 — 페이지 ${HTML.length}개 · 스크립트 ${JS.length}개 · 화면 요소 조회 ${looked}곳${mid.length ? ` (참고 ${mid.length}건)` : ""}`);
  process.exitCode = GATE && hi.length ? 1 : 0;
}
