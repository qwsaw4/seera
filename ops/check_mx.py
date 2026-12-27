#!/usr/bin/env python3
"""Check every address in the given files against its domain's mail records.

Usage: python3 ops/check_mx.py ops/email-batch-*.md
A domain with no MX, a null MX ("0 ."), or NXDOMAIN cannot receive mail; drop the
address before it goes into a batch. Prints one line per address and a summary.
"""
import json, re, sys, urllib.request, concurrent.futures

def mx_ok(domain):
    try:
        r = json.load(urllib.request.urlopen(
            f'https://dns.google/resolve?name={domain}&type=MX', timeout=15))
        if r.get('Status') != 0:
            return False, f'status {r.get("Status")}'
        answers = [a['data'] for a in (r.get('Answer') or [])]
        good = [a for a in answers if a.split()[-1].rstrip('.') != '']
        return bool(good), (answers[0] if answers else 'no MX')
    except Exception as e:
        return False, f'error {e}'

def main(paths):
    addrs = []
    for p in paths:
        for line in open(p, encoding='utf-8'):
            if line.startswith('To: '):
                addrs.append((p, line[4:].strip()))
    seen, rows = set(), []
    for p, a in addrs:
        if a.lower() in seen:
            continue
        seen.add(a.lower())
        rows.append((p, a))
    with concurrent.futures.ThreadPoolExecutor(12) as ex:
        res = list(ex.map(lambda r: mx_ok(r[1].split('@')[1]), rows))
    bad = 0
    for (p, a), (ok, why) in zip(rows, res):
        if not ok:
            bad += 1
            print(f'DEAD  {a:45s} {why:30s} {p}')
    print(f'\n{len(rows)} unique addresses, {len(rows)-bad} can receive, {bad} cannot')

if __name__ == '__main__':
    main(sys.argv[1:])
