#!/usr/bin/env python3
"""Targeted prospect pipeline (Egypt, GitHub, public emails only).

Usage: GH_TOKEN=... python3 pipeline/prospects.py <target_count>

- searches GitHub users in Egypt whose bio signals job-seeking / junior / student
- keeps only profiles that publish a contact email
- writes clients/prospect_<login>.json and builds previews/<login>/
- appends a row per prospect to ops/prospects.jsonl (skips anyone already there)
"""
import json, os, re, subprocess, sys, time, urllib.request, urllib.parse, pathlib

TOKEN = os.environ["GH_TOKEN"]
ROOT = pathlib.Path(__file__).resolve().parent.parent
LOG = ROOT / "ops" / "prospects.jsonl"
AR = re.compile(r"[\u0600-\u06FF]")

QUERIES = [
    "location:egypt frontend in:bio type:user",
    "location:egypt junior in:bio type:user",
    "location:egypt student in:bio type:user",
    "location:cairo developer in:bio type:user",
    "location:egypt react in:bio type:user",
    "location:egypt flutter in:bio type:user",
    "location:egypt backend in:bio type:user",
    "location:alexandria developer in:bio type:user",
]

def api(path, **params):
    url = "https://api.github.com" + path
    if params:
        url += "?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={
        "Authorization": f"token {TOKEN}",
        "Accept": "application/vnd.github+json",
        "User-Agent": "seera-prospects",
    })
    with urllib.request.urlopen(req, timeout=20) as r:
        return json.load(r)

def seen():
    if not LOG.exists():
        return set()
    out = set()
    for line in LOG.read_text(encoding="utf-8").splitlines():
        try:
            out.add(json.loads(line)["login"])
        except Exception:
            pass
    return out

def to_client(u, repos):
    name = u.get("name") or u["login"]
    bio = (u.get("bio") or "").strip()
    langs, projects = [], []
    for r in repos:
        if r.get("fork") or not (r.get("description") or "").strip():
            continue
        tags = ([r["language"]] if r.get("language") else []) + list(r.get("topics") or [])[:2]
        projects.append({
            "title": r["name"].replace("-", " ").replace("_", " "),
            "desc": r["description"].strip()[:180],
            "tags": tags[:3],
            "link": r["html_url"],
            "linkLabel": "GitHub",
        })
        if r.get("language") and r["language"] not in langs:
            langs.append(r["language"])
    if len(projects) < 2:
        return None
    lang = "ar" if AR.search(bio) else "en"
    return {
        "slug": "prospect_" + u["login"],
        "lang": lang,
        "accent": "#0f766e",
        "demo": True,
        "kicker": "نموذج تجريبي" if lang == "ar" else "Preview",
        "name": name,
        "role": (bio.split("|")[0].strip()[:60] or "Software Developer"),
        "tagline": bio[:200] or f"{name} — {', '.join(langs[:3])}",
        "location": (u.get("location") or "").strip(),
        "about": [
            bio[:240] or f"{name} builds things on GitHub.",
            "الصفحة دي اتعملت من بياناتك العامة على جيت هاب، وكل حاجة فيها قابلة للتعديل." if lang == "ar"
            else "This page was generated from your public GitHub data. Everything in it can be changed.",
        ],
        "projects": projects[:4],
        "skills": langs[:8],
        "timeline": [],
        "contact": {"email": u.get("email") or "", "emailLabel": "كلّمني" if lang == "ar" else "Email",
                    "github": u.get("html_url")},
        "contactHeading": "خلّينا نتكلم" if lang == "ar" else "Get in touch",
        "contactNote": "",
    }

def main():
    want = int(sys.argv[1]) if len(sys.argv) > 1 else 8
    have = seen()
    picked = []
    for q in QUERIES:
        if len(picked) >= want:
            break
        try:
            items = api("/search/users", q=q, per_page=20).get("items", [])
        except Exception as e:
            print("search fail", q, e)
            continue
        for it in items:
            if len(picked) >= want:
                break
            login = it["login"]
            if login in have:
                continue
            have.add(login)
            try:
                u = api(f"/users/{login}")
            except Exception:
                continue
            email = (u.get("email") or "").strip()
            if "@" not in email or not u.get("name"):
                continue
            try:
                repos = api(f"/users/{login}/repos", sort="updated", per_page=8)
            except Exception:
                continue
            client = to_client(u, repos)
            if not client:
                continue
            cpath = ROOT / "clients" / f"{client['slug']}.json"
            cpath.write_text(json.dumps(client, ensure_ascii=False, indent=2), encoding="utf-8")
            subprocess.run([sys.executable, str(ROOT / "build.py"), str(cpath), str(ROOT / "previews" / login)],
                           check=True, capture_output=True)
            row = {"login": login, "email": email, "name": u.get("name"), "location": u.get("location"),
                   "bio": u.get("bio"), "repos": u.get("public_repos"), "followers": u.get("followers"),
                   "lang": client["lang"], "html_url": u["html_url"], "client_file": str(cpath.name),
                   "status": "preview-built", "contacted_at": None}
            with LOG.open("a", encoding="utf-8") as f:
                f.write(json.dumps(row, ensure_ascii=False) + "\n")
            picked.append(row)
            print(f"{len(picked):2d} {login:26s} {email:34s} foll={u.get('followers'):4d} lang={client['lang']} proj={len(client['projects'])}", flush=True)
    print("built", len(picked))

if __name__ == "__main__":
    main()
