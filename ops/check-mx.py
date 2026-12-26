#!/usr/bin/env python3
"""Gate every prospect address before it enters a sending batch.

Reads addresses from ops/prospects.md (or argv), checks that the domain resolves
and has MX records via DNS-over-HTTPS, and prints PASS/FAIL per address.
PASS means MX records exist and mail can be received. WARN (domain resolves but
publishes no MX) and FAIL (domain does not resolve) must both be kept out of the
batch: a bounce is a process defect.

Usage: python3 ops/check-mx.py [address ...]
"""
import json, subprocess, sys, re

def doh(domain, rtype):
    url = "https://dns.google/resolve?name=%s&type=%s" % (domain, rtype)
    out = subprocess.run(["curl", "-s", "-m", "10", url], capture_output=True, text=True).stdout
    try:
        return json.loads(out)
    except Exception:
        return {}

def check(addr):
    dom = addr.split("@")[1]
    mx = [r.get("data", "") for r in doh(dom, "MX").get("Answer", []) if r.get("type") == 15]
    a = [r.get("data", "") for r in doh(dom, "A").get("Answer", []) if r.get("type") == 1]
    if mx:
        return "PASS", mx[:2], a[:1]
    if a:
        return "WARN", mx[:2], a[:1]
    return "FAIL", mx[:2], a[:1]

def main():
    addrs = sys.argv[1:]
    if not addrs:
        txt = open("ops/prospects.md", encoding="utf-8").read()
        for line in txt.split("\n"):
            if line.startswith("| ") and "@" in line:
                cell = line.split("|")[1].strip()
                if "@" in cell and "Address" not in cell:
                    addrs.append(cell)
    addrs = sorted(set(addrs))
    bad = []
    for ad in addrs:
        status, mx, a = check(ad)
        if status != "PASS":
            bad.append(ad)
        print(status, ad, "MX:", mx or "none", "A:", a or "none")
    print("\n%d checked, %d not sendable" % (len(addrs), len(bad)))
    if bad:
        print("REMOVE FROM BATCH:", ", ".join(bad))
        sys.exit(1)

if __name__ == "__main__":
    main()
