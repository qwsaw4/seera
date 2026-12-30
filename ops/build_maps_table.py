#!/usr/bin/env python3
"""Rebuild the consolidated Maps table in ops/buyer-list.md from ops/maps-list.tsv.

Run this after adding a district to the tsv. It dedupes by phone, so re-running
it never produces duplicate rows, and the numbering is always 1..N.
"""
import re, sys

TSV = 'ops/maps-list.tsv'
MD = 'ops/buyer-list.md'
CONTACTED = {'01000046117', '01018112111', '01020901010', '01286666483',
             '01233391871', '01009055597', '01224233991'}


def norm(p):
    d = re.sub(r'\D', '', p)
    if d.startswith('20'):
        d = '0' + d[2:]
    return d


def main():
    rows, seen = [], {}
    for line in open(TSV):
        c = line.rstrip('\n').split('\t')
        if len(c) < 6:
            continue
        area, name, title, phone, addr, web = c[:6]
        if phone == 'NOPHONE' or title in ('النتائج', ''):
            continue
        p = norm(phone)
        if len(p) < 8 or p in CONTACTED:
            continue
        k = p[-9:]
        if k in seen:
            continue
        seen[k] = (name, area.replace('كافيهات ', ''), addr, p, web == 'WEB')
    shops = {re.sub(r'\s+', ' ', v[0].strip().lower()) for v in seen.values()}

    out = [f"## The Maps list, consolidated — {len(seen)} unique numbers, {len(shops)} unique shops", "",
           "Built to the owner's 09:00 order (40 real cafés and restaurants in Greater Cairo from Google Maps, "
           "with the number each shop publishes on its own listing), raised by main at 09:26 to 100.", "",
           "**Every number here is Maps-grade** — published by the shop on its own listing, never from an aggregator. "
           "It is not verified on WhatsApp: the sending agent opens each number in WhatsApp first and drops the ones "
           "that do not resolve (two of ten Maps numbers on 28 Dec were dead there).", "",
           "This table is generated from `ops/maps-list.tsv` by `ops/build_maps_table.py`. Do not hand-edit it; add a "
           "district to the tsv and re-run the script.", "",
           "| # | shop | area | address (Maps) | phone (Maps-grade) | website on listing |",
           "|---|---|---|---|---|---|"]
    for i, (k, (name, area, addr, p, web)) in enumerate(seen.items(), 1):
        out.append(f"| {i} | {name} | {area} | {addr} | **{p}** | {'yes' if web else 'no'} |")
    table = '\n'.join(out) + '\n\n'

    md = open(MD).read()
    start = md.index('## The Maps list, consolidated')
    rest = md[start:]
    m = re.search(r'### Emails found', rest)
    tail = rest[m.start():] if m else ''
    open(MD, 'w').write(md[:start] + table + tail)
    print(f"numbers={len(seen)} shops={len(shops)}")


if __name__ == '__main__':
    main()
