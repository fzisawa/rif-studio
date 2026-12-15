#!/usr/bin/env python3
# RIF STUDIO 저장소 정적 점검 — 매일 도는 자동 점검(예약 작업)이 실행합니다.
# 읽기만 합니다: 저장소 파일을 바꾸지 않고, 네트워크는 GitHub 빌드 상태 조회(gh)와
# 범위 점검용 패키지 설치(npm · 저장소 밖 ~/.cache/rifchk 에 한 번)만 씁니다.
#
#   python3 .github/scripts/daily_check.py [--since 2026-12-08T06:47:00+09:00]
#
# 출력은 JSON 한 덩어리입니다.
#   findings : [{kind, key, sev(high|mid|low), src:"repo", title, detail}]
#   info     : 지난 점검 이후 커밋 · 바뀐 파일 · 비교 기준 커밋 등 (사람이 변경분을 훑어볼 때 씀)
import base64, json, os, re, shutil, subprocess, sys
from html.parser import HTMLParser

def sh(*a, check=False):
    r = subprocess.run(a, capture_output=True, text=True)
    if check and r.returncode:
        raise RuntimeError(r.stderr.strip())
    return r

ROOT = sh("git", "rev-parse", "--show-toplevel", check=True).stdout.strip()
os.chdir(ROOT)
SINCE = None
if "--since" in sys.argv:
    i = sys.argv.index("--since")
    SINCE = sys.argv[i + 1] if i + 1 < len(sys.argv) else None
if not SINCE or SINCE in ("null", "None", ""):
    SINCE = "24 hours ago"

F, INFO = [], {}
def add(kind, key, sev, title, detail=""):
    F.append({"kind": kind, "key": str(key)[:200], "sev": sev, "src": "repo", "title": title[:280], "detail": (detail or "")[:600]})

FILES = [f for f in sh("git", "ls-files", check=True).stdout.split("\n") if f]
JS = [f for f in FILES if f.endswith(".js")]
TS = [f for f in FILES if f.endswith(".ts")]
HTML = [f for f in FILES if f.endswith(".html")]
CSS = [f for f in FILES if f.endswith(".css")]
INFO.update(files=len(FILES), js=len(JS), html=len(HTML))

def read(path):
    with open(path, encoding="utf-8", errors="replace") as fh:
        return fh.read()

# ── 0) 인트라넷 구역 페이지(orders · erp)는 intranet/index.html 을 베낀 것이라, 어긋나면 옛 화면이 열립니다
if os.path.exists(".github/scripts/zones.py"):
    r = sh(sys.executable, ".github/scripts/zones.py", "--check")
    if r.returncode:
        add("zone_stale", "intranet/orders · intranet/erp", "high", "인트라넷 구역 페이지가 intranet/index.html 과 어긋남",
            "python3 .github/scripts/zones.py 를 돌려 다시 만들어야 함")

# ── 1) 문법: 깨진 스크립트는 그 페이지 전체를 멈춥니다
for f in JS + TS:
    r = sh("node", "--check", f)
    if r.returncode:
        line = next((l for l in r.stderr.split("\n") if "Error" in l), r.stderr.strip()[:200])
        add("js_syntax", f, "high", f"스크립트 문법 오류: {f}", line)

# ── 1b) 범위 점검: 문법은 멀쩡한데 눌러도 아무 일도 안 일어나는 오류
#      (정의 안 된 이름 · 한 페이지에서 겹친 선언 · 코드가 찾는 화면 요소가 없음). 2026-12-15 '사번 발급' 버튼 사고의 재발 방지.
def scope_check():
    script, here = ".github/scripts/check_scope.mjs", ".github/scripts"
    if not os.path.exists(script):
        return
    mods = os.environ.get("RIFCHK_MODULES") or (here if os.path.isdir(here + "/node_modules/eslint") else None)
    if not mods:
        cache = os.path.expanduser("~/.cache/rifchk")
        if not os.path.isdir(cache + "/node_modules/eslint"):
            os.makedirs(cache, exist_ok=True)
            for f in ("package.json", "package-lock.json"):
                shutil.copy(os.path.join(here, f), cache)
            r = sh("npm", "ci", "--prefix", cache, "--ignore-scripts", "--no-audit", "--no-fund")
            if r.returncode:
                INFO["scope_error"] = (r.stderr or r.stdout).strip()[-300:]
                add("scope_skipped", "npm", "mid", "범위 점검을 돌리지 못함 (패키지 설치 실패)",
                    "npm ci --prefix .github/scripts --ignore-scripts 뒤에 node .github/scripts/check_scope.mjs . --gate 를 직접 돌려 확인")
                return
        mods = cache
    r = subprocess.run(["node", script, "."], capture_output=True, text=True, env={**os.environ, "RIFCHK_MODULES": os.path.abspath(mods)})
    try:
        out = json.loads(r.stdout)
    except Exception:
        INFO["scope_error"] = (r.stderr or r.stdout).strip()[-300:]
        add("scope_skipped", "run", "mid", "범위 점검을 돌리지 못함 (실행 오류)", INFO["scope_error"])
        return
    INFO["scope"] = {"counts": out.get("info", {}).get("counts", {}), "pages": out.get("info", {}).get("pages"), "scripts": out.get("info", {}).get("scripts")}
    for f in out.get("findings", []):
        if f.get("kind") in ("js_syntax", "inline_handler"):
            continue                      # 문법은 위(1)에서 이미 봤고, on…= 문자열은 참고 정보라 알리지 않음
        F.append(f)
try:
    scope_check()
except Exception as e:                    # npm · node 가 없거나 실행 중 예외 → 점검 전체가 멈추지 않게
    INFO["scope_error"] = str(e)[:300]
    add("scope_skipped", "error", "mid", "범위 점검을 돌리지 못함 (실행 환경 문제)", str(e)[:300])

# ── 2) HTML 이 가리키는 내부 파일 · 외부 주소
class Refs(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.refs = []          # (tag, attr, url, attrs)
    def handle_starttag(self, tag, attrs):
        d = dict(attrs)
        for a in ("src", "href", "poster", "action"):
            if d.get(a):
                self.refs.append((tag, a, d[a].strip(), d))
    handle_startendtag = handle_starttag

SKIP = ("mailto:", "tel:", "data:", "javascript:", "blob:", "about:", "#")
_BASE = {}
def base_dir(html):
    """상대 주소의 기준 폴더. 페이지에 <base href="/…/"> 가 있으면 그 폴더예요 (인트라넷 구역 페이지)."""
    if html not in _BASE:
        d = os.path.dirname(html)
        if html.endswith(".html"):
            try:
                m = re.search(r'<base\s+href="/([^"]*)"', read(html)[:3000])
                if m:
                    d = m.group(1).strip("/")
            except OSError:
                pass
        _BASE[html] = d
    return _BASE[html]

def local_target(html, url):
    """내부 주소면 (저장소 경로, 버전) 을, 아니면 None 을 돌려줍니다."""
    if url.startswith(SKIP) or "${" in url or "{{" in url or re.match(r"^[a-z][a-z0-9+.-]*:", url, re.I) or url.startswith("//"):
        return None
    path, _, query = url.partition("#")[0].partition("?")
    ver = (re.search(r"(?:^|&)v=([^&]+)", query) or [None, None])[1]
    base = "" if path.startswith("/") else base_dir(html)
    p = os.path.normpath(os.path.join(base, path.lstrip("/"))) if path else os.path.dirname(html) or "."
    return p.replace("\\", "/"), ver

TRACKED = set(FILES)
DIRS = {os.path.dirname(f) for f in FILES} | {""}
def exists(p):
    p = "" if p == "." else p
    if p in TRACKED:
        return True
    if p in DIRS or p.rstrip("/") in DIRS:
        return (p.rstrip("/") + "/index.html").lstrip("/") in TRACKED
    return False

def parse_refs(html, text):
    ps = Refs()
    try:
        ps.feed(text)
    except Exception:
        pass
    return ps.refs

ASSET_VER = {}     # 자산 경로 → {html: 버전}
EXT_TAG_HOSTS, NO_SRI = {}, {}
for h in HTML:
    for tag, attr, url, d in parse_refs(h, read(h)):
        m = re.match(r"^(https?:)?//([^/?#]+)", url, re.I)
        if m:
            host = m.group(2).lower()
            if tag in ("script", "iframe", "form") or (tag == "link" and "stylesheet" in (d.get("rel") or "")):
                EXT_TAG_HOSTS.setdefault(host, set()).add(h)
                if tag == "script" and not d.get("integrity"):
                    NO_SRI.setdefault(url, set()).add(h)
            if url.lower().startswith("http://") and tag in ("script", "link", "iframe", "img", "form"):
                add("insecure_http", f"{h} → {url}", "low", f"암호화되지 않은 주소(http)를 불러옴: {h}", url)
            continue
        t = local_target(h, url)
        if not t:
            continue
        p, ver = t
        if not exists(p):
            add("broken_ref", f"{h} → {url}", "mid", f"없는 파일을 가리킴: {h}", f"{attr}=\"{url}\" (찾은 경로: {p})")
        elif ver is not None and (p.endswith(".js") or p.endswith(".css")):
            ASSET_VER.setdefault(p, {})[h] = ver

for c in CSS:
    for u in re.findall(r"url\(\s*['\"]?([^'\")]+)['\"]?\s*\)", read(c)):
        t = local_target(c, u)
        if t and not exists(t[0]):
            add("broken_ref", f"{c} → {u}", "mid", f"없는 파일을 가리킴: {c}", f"url({u})")

for host, pages in sorted(EXT_TAG_HOSTS.items()):
    add("ext_host", host, "mid", f"외부 주소에서 코드를 불러옴: {host}", f"{len(pages)}개 페이지 (예: {sorted(pages)[0]}). 처음 보는 주소면 누가 왜 넣었는지 확인")
for url, pages in sorted(NO_SRI.items()):
    add("no_sri", url, "low", "외부 스크립트에 무결성 검사(integrity)가 없음", f"{url} · {len(pages)}개 페이지. CDN 이 변조되면 그대로 실행됨 → integrity 와 crossorigin 속성 추가 권장")

# 스크립트 안에 적힌 외부 주소 (새 주소가 생기면 알림: 몰래 들어간 코드가 밖으로 보내는 것을 잡기 위함)
JS_HOSTS = {}
for f in JS:
    for host in set(re.findall(r"https?://([A-Za-z0-9.-]+\.[A-Za-z]{2,})", read(f))):
        JS_HOSTS.setdefault(host.lower(), set()).add(f)
for host, fs in sorted(JS_HOSTS.items()):
    add("ext_host_js", host, "low", f"스크립트에 외부 주소가 적혀 있음: {host}", "파일: " + ", ".join(sorted(fs))[:300])

# ── 3) 비밀값이 저장소에 들어갔는지 (공개 저장소)
def jwt_role(tok):
    try:
        seg = tok.split(".")[1]
        return json.loads(base64.urlsafe_b64decode(seg + "=" * (-len(seg) % 4))).get("role", "?")
    except Exception:
        return None
PATTERNS = [
    ("supabase 비밀 키(sb_secret)", r"sb_secret_[A-Za-z0-9_\-]{12,}"),
    ("Resend API 키", r"\bre_[A-Za-z0-9]{6,}_[A-Za-z0-9]{16,}"),
    ("개인 키(PRIVATE KEY)", r"-----BEGIN [A-Z ]*PRIVATE KEY-----"),
    ("GitHub 토큰", r"\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{30,}|\bgithub_pat_[A-Za-z0-9_]{30,}"),
    ("Stripe 비밀 키", r"\b[sr]k_live_[A-Za-z0-9]{16,}"),
    ("AWS 키", r"\bAKIA[0-9A-Z]{16}\b"),
    ("Slack 토큰", r"\bxox[baprs]-[A-Za-z0-9-]{10,}"),
    ("Google API 키", r"\bAIza[0-9A-Za-z_\-]{35}\b"),
    ("Anthropic/OpenAI 키", r"\bsk-(?:ant-)?[A-Za-z0-9_\-]{24,}"),
]
TEXT_EXT = (".js", ".ts", ".html", ".css", ".json", ".yml", ".yaml", ".md", ".txt", ".py", ".toml", ".env", ".svg", ".webmanifest")
for f in FILES:
    if not f.endswith(TEXT_EXT) or os.path.getsize(f) > 2_000_000:
        continue
    text = read(f)
    for tok in set(re.findall(r"eyJ[A-Za-z0-9_\-]{8,}\.[A-Za-z0-9_\-]{8,}\.[A-Za-z0-9_\-]{8,}", text)):
        role = jwt_role(tok)
        if role == "anon":
            continue                      # 공개용 키 (브라우저에 원래 들어가는 값)
        add("secret", f"{f}:jwt:{tok[:10]}", "high", f"비밀 토큰으로 보이는 값이 저장소에 있음: {f}", f"JWT role={role} · 앞부분 {tok[:6]}… (공개 저장소라 즉시 폐기 · 재발급 필요)")
    for name, pat in PATTERNS:
        for m in set(re.findall(pat, text)):
            add("secret", f"{f}:{name}:{m[:6]}", "high", f"{name} 로 보이는 값이 저장소에 있음: {f}", f"앞부분 {m[:6]}… (공개 저장소라 즉시 폐기 · 재발급 필요)")
    if os.path.basename(f).startswith(".env"):
        add("secret", f"{f}:envfile", "high", f"환경 설정 파일(.env)이 저장소에 있음: {f}", "비밀값이 들어 있을 수 있음")

# 큰 파일 (공개 사이트 용량 · 저장소 비대)
for f in FILES:
    mb = os.path.getsize(f) / 1048576
    if mb >= 8:
        add("big_file", f, "low", f"큰 파일이 저장소에 있음: {f} ({mb:.0f}MB)", "사이트 저장소 한도(1GB)와 방문자 전송량에 부담")

# ── 4) 지난 점검 이후 바뀐 것: 파일은 바뀌었는데 버전 번호(?v=)가 그대로면 배포 직후 잠깐 옛 파일이 남습니다
commits = [c for c in sh("git", "log", f"--since={SINCE}", "--format=%H").stdout.split("\n") if c]
INFO.update(since=SINCE, commits=len(commits), head=sh("git", "rev-parse", "HEAD").stdout.strip()[:10])
if commits:
    oldest = commits[-1]
    base = sh("git", "rev-parse", "--verify", "-q", oldest + "^").stdout.strip() or oldest
    changed = [c for c in sh("git", "diff", "--name-only", base, "HEAD").stdout.split("\n") if c]
    INFO.update(base=base[:10], changed=changed[:80], changed_n=len(changed),
                stat=sh("git", "diff", "--shortstat", base, "HEAD").stdout.strip(),
                log=sh("git", "log", f"--since={SINCE}", "--format=%h %cd %s", "--date=format:%m-%d %H:%M").stdout.strip().split("\n")[:40])
    for p in changed:
        if not (p.endswith(".js") or p.endswith(".css")) or p not in ASSET_VER:
            continue
        same = []
        for h, v in ASSET_VER[p].items():
            old = sh("git", "show", f"{base}:{h}")
            if old.returncode:
                continue
            for tag, attr, url, d in parse_refs(h, old.stdout):
                t = local_target(h, url)
                if t and t[0] == p and t[1] == v:
                    same.append(h)
                    break
        if same and len(same) == len(ASSET_VER[p]):
            add("stale_cache", p, "low", f"파일이 바뀌었는데 버전 번호가 그대로: {p}",
                f"?v={sorted(set(ASSET_VER[p].values()))[0]} 그대로 ({len(same)}개 페이지). 배포 직후 10분쯤 방문자 브라우저가 옛 파일을 쓸 수 있음 → 번호를 올리는 것이 안전")

# ── 5) 사이트 빌드(GitHub Pages) 상태
r = sh("gh", "api", "repos/fzisawa/rif-studio/actions/runs?per_page=20")
if r.returncode == 0:
    try:
        runs = json.loads(r.stdout).get("workflow_runs", [])
        pages = next((x for x in runs if x.get("name") == "pages build and deployment"), None)
        if pages:
            INFO["pages"] = {"status": pages["status"], "conclusion": pages["conclusion"], "at": pages["created_at"], "sha": pages["head_sha"][:10]}
            if pages["status"] == "completed" and pages["conclusion"] != "success":
                add("pages_build", "latest", "high", "사이트 빌드(배포)가 실패함", f"{pages['created_at']} · 결과 {pages['conclusion']} · 최신 변경이 사이트에 반영되지 않았을 수 있음")
        ck = next((x for x in runs if x.get("name") == "check"), None)
        if ck:
            INFO["check_run"] = {"status": ck["status"], "conclusion": ck["conclusion"], "at": ck["created_at"], "sha": ck["head_sha"][:10]}
            if ck["status"] == "completed" and ck["conclusion"] == "failure":
                add("check_run", "latest", "high", "올릴 때 도는 스크립트 점검(check)이 실패함",
                    f"{ck['created_at']} · {ck['head_sha'][:10]} · 눌러도 반응이 없는 버튼이 사이트에 올라갔을 수 있음 → node .github/scripts/check_scope.mjs . --gate 로 확인")
        ka = next((x for x in runs if x.get("name") == "keepalive"), None)
        if ka and ka["status"] == "completed" and ka["conclusion"] != "success":
            add("keepalive", "latest", "low", "DB 깨우기 작업(keepalive)이 실패함", f"{ka['created_at']} · 무료 요금제 DB 가 멈추지 않게 하는 작업")
    except Exception as e:
        INFO["pages_error"] = str(e)[:200]
else:
    INFO["pages_error"] = (r.stderr or r.stdout).strip()[:200]

print(json.dumps({"findings": F, "info": INFO}, ensure_ascii=False, indent=1))
