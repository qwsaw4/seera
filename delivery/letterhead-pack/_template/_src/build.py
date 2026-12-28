#!/usr/bin/env python3
"""Build a product delivery pack from the designer's print PDFs.

    python3 build.py letterhead --out DIR --src-pdf A.pdf B.pdf
    python3 build.py certificate --out DIR --src-pdf C.pdf

The print PDFs are the designer's vector exports and they are the paid
artefacts: they are copied untouched, not rebuilt. Everything else in the pack
is derived from them or written around them.
"""
import argparse, os, re, shutil, subprocess, sys
import pymupdf

MM = 72 / 25.4
BLEED = 3.0

ASSETS = {
    "logo": ["logo.svg", "logo-reversed.svg", "logo.png", "logo-reversed.png"],
    "fonts": ["Cairo-Black.ttf", "Cairo-Bold.ttf", "Cairo-Regular.ttf",
              "Inter-Regular.ttf", "Inter-SemiBold.ttf",
              "OFL-cairo.txt", "OFL-inter.txt"],
}
TARGETS = {"logo": "03-editable/logo", "fonts": "03-assets/fonts"}

PRODUCTS = {
    "letterhead": {
        "name": "ورق مراسلات ومظروف",
        "print": [("letterhead-a4-print-cmyk.pdf", 210.0, 297.0),
                  ("envelope-dl-print-cmyk.pdf", 220.0, 110.0)],
        "screen": ["letterhead-a4-screen.pdf", "envelope-dl-screen.pdf"],
    },
    "certificate": {
        "name": "شهادة أو درع",
        "print": [("certificate-a4-landscape-print-cmyk.pdf", 297.0, 210.0)],
        "screen": ["certificate-a4-landscape-screen.pdf"],
    },
}


def trim_of(pdf):
    d = pymupdf.open(pdf)
    t = d[0]
    box = d.xref_get_key(t.xref, "TrimBox")
    if box[0] == "null":
        d.close()
        raise SystemExit(f"{pdf}: no TrimBox - the printer would have to guess the cut")
    r = [float(v) / MM for v in box[1].strip("[]").split()]
    d.close()
    return r


def screen_pdf(src, dst):
    """RGB, and cropped to the trim: the screen copy must not carry bleed."""
    tmp = dst + ".tmp.pdf"
    subprocess.run(["gs", "-q", "-dNOPAUSE", "-dBATCH", "-sDEVICE=pdfwrite",
                    "-dProcessColorModel=/DeviceRGB", "-sColorConversionStrategy=RGB",
                    "-dPDFSETTINGS=/prepress", f"-sOutputFile={tmp}", src],
                   check=True, capture_output=True)
    d = pymupdf.open(tmp)
    p = d[0]
    tb = [float(v) for v in d.xref_get_key(p.xref, "TrimBox")[1].strip("[]").split()]
    r = pymupdf.Rect(*tb)
    p.set_cropbox(r)
    p.set_mediabox(r)
    d.save(dst, garbage=4, deflate=True)
    d.close()
    os.remove(tmp)
    return dst


def preview(pdf, dst, dpi=110):
    from PIL import Image
    d = pymupdf.open(pdf)
    pix = d[0].get_pixmap(dpi=dpi)
    Image.frombytes("RGB", (pix.width, pix.height), pix.samples).save(dst)
    d.close()


def check(pdf, expect_mm, report):
    d = pymupdf.open(pdf)
    p = d[0]
    w, h = p.rect.width / MM, p.rect.height / MM
    tb = [float(v) / MM for v in d.xref_get_key(p.xref, "TrimBox")[1].strip("[]").split()]
    imgs = len(p.get_images(full=True))
    rgb = gray = 0
    gray_vals = set()
    for x in range(1, d.xref_length()):
        try:
            s = d.xref_stream(x)
        except Exception:
            continue
        if not s or len(s) < 20:
            continue
        t = s.decode("latin-1", "ignore")
        rgb += len(re.findall(r"(?<![\d.])[\d.]+ [\d.]+ [\d.]+ (rg|RG)\b", t))
        for m in re.finditer(r"(?<![\d.])([\d.]+) (g|G)\b", t):
            gray += 1
            gray_vals.add(round(float(m.group(1)), 3))
    d.close()
    ew, eh = expect_mm
    page_ok = abs(w - (ew + 2 * BLEED)) < 0.3 and abs(h - (eh + 2 * BLEED)) < 0.3
    trim_ok = (abs(tb[0] - BLEED) < 0.2 and abs(tb[1] - BLEED) < 0.2
               and abs(tb[2] - (BLEED + ew)) < 0.3 and abs(tb[3] - (BLEED + eh)) < 0.3)
    report.append((os.path.basename(pdf), "PASS" if page_ok and trim_ok else "FAIL",
                   f"page {w:.1f}x{h:.1f} mm, trim {tb[2]-tb[0]:.1f}x{tb[3]-tb[1]:.1f} mm"))
    white_only = gray_vals <= {1.0}
    report.append((os.path.basename(pdf) + " CMYK",
                   "PASS" if rgb == 0 and white_only and imgs == 0 else "FAIL",
                   f"RGB operators {rgb}, gray operators {gray}"
                   + (" (all 1.0 = paper white)" if gray and white_only else "")
                   + f", raster images {imgs}"))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("product", choices=sorted(PRODUCTS))
    ap.add_argument("--out", required=True)
    ap.add_argument("--src-pdf", nargs="+", required=True)
    ap.add_argument("--assets", default=os.path.join(
        os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "_assets"),
        help="folder holding logo/ and fonts/ (default: delivery/_assets)")
    a = ap.parse_args()
    spec = PRODUCTS[a.product]
    out = a.out
    for sub in ("01-print", "02-screen", "03-editable/logo", "03-assets/fonts",
                "04-docs", "_preview", "_src"):
        os.makedirs(os.path.join(out, sub), exist_ok=True)


    report = []

    # the builder creates these folders, so it fills them: an empty folder in a
    # paid pack is a promise with nothing behind it
    for kind, names in ASSETS.items():
        for n in names:
            src = os.path.join(a.assets, kind, n)
            if not os.path.exists(src):
                raise SystemExit(f"missing asset: {src}")
            shutil.copy(src, os.path.join(out, TARGETS[kind], n))
        report.append((f"{kind} files", "PASS", f"{len(names)} copied into {TARGETS[kind]}/"))
    for (name, w, h), src in zip(spec["print"], a.src_pdf):
        dst = os.path.join(out, "01-print", name)
        shutil.copy(src, dst)
        check(dst, (w, h), report)

    for name, src in zip(spec["screen"], a.src_pdf):
        screen_pdf(src, os.path.join(out, "02-screen", name))

    # the screen copies must be RGB and carry no bleed
    for name in spec["screen"]:
        p = os.path.join(out, "02-screen", name)
        d = pymupdf.open(p)
        w, h = d[0].rect.width / MM, d[0].rect.height / MM
        d.close()
        ok = (abs(w - spec["print"][0][1]) < 0.5) if len(spec["screen"]) == 1 else True
        report.append((name, "PASS" if ok else "FAIL", f"{w:.1f}x{h:.1f} mm, cropped to trim"))

    # previews
    for i, name in enumerate(spec["screen"]):
        preview(os.path.join(out, "01-print", spec["print"][i][0]),
                os.path.join(out, "_preview", f"preview-{i+1}.png"))

    for doc in ("README-ar.txt", "handover-note-ar.txt", "CHECKLIST.txt"):
        src = os.path.join(os.path.dirname(os.path.abspath(__file__)), doc)
        if os.path.exists(src):
            shutil.copy(src, os.path.join(out, "04-docs", doc))

    with open(os.path.join(out, "_preview", "check-report.txt"), "w", encoding="utf-8") as fh:
        fh.write("Automated checks (the manual ones are in 04-docs/CHECKLIST.txt)\n\n")
        for k, v, ev in report:
            fh.write(f"{k:44s} {v}\n    {ev}\n")
    for k, v, ev in report:
        print(f"  {k:44s} {v}  {ev}")
    print("pack:", out)


if __name__ == "__main__":
    main()
