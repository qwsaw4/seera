# -*- coding: utf-8 -*-
"""Print-ready export: vector, CMYK, text outlined, TrimBox and crop marks.
The old path rasterised the design with chrome --screenshot and wrapped the PNG in a PDF.
This one prints the same HTML to PDF (vector, real fonts), converts to CMYK and outlines the
glyphs with Ghostscript, then sets the TrimBox and draws the crop marks as vector lines."""
import hashlib, os, re, subprocess, sys
sys.path.insert(0, '/workspace/seera-brand'); os.chdir('/workspace/seera-brand')
from print_samples import letterhead, envelope, certificate, design_size, TRIM, BLEED
from kfix import fix as neutral_to_k
import pymupdf

OUT = "/downloads/seera-brand"
SCALE = 96.0 / 300.0          # 150 dpi design px behind a zoom:2 wrapper = 300 dpi px; CSS px are 96 dpi
PX2MM = 25.4 / 150.0

def metrics(path):
    d = pymupdf.open(path)
    p = d[0]
    imgs = len(p.get_images(full=True))
    fonts = len(p.get_fonts(full=True))
    cs = set()
    for x in p.get_contents():
        pass
    # colour spaces actually used: look for CMYK (k/K) and RGB (rg/RG) operators
    raw = b"".join(d.xref_stream(x) for x in p.get_contents())
    for op, name in ((b" k", "DeviceCMYK"), (b" K", "DeviceCMYK"), (b" rg", "DeviceRGB"), (b" RG", "DeviceRGB"), (b" g ", "DeviceGray")):
        if op in raw:
            cs.add(name)
    return dict(page="%.2f x %.2f mm" % (p.rect.width*25.4/72, p.rect.height*25.4/72),
                images=imgs, fonts=fonts, colors="+".join(sorted(cs)) or "none")

def export(kind, fn, out):
    html_path = fn()
    html = open(html_path, encoding="utf-8").read()
    W, Ht = design_size(kind)                    # 300 dpi px
    pw, ph = W / 2.0, Ht / 2.0                   # 150 dpi design px
    mmw, mmh = pw * PX2MM, ph * PX2MM
    html = re.sub(r"@page\{size:[^}]*\}", "@page{size:%.4fpx %.4fpx;margin:0}" % (pw, ph), html)
    # the design div carries zoom:2 for the screenshot pipeline; in paged media it doubles the
    # layout box and pushes the artwork off the page, so print the composition at 1:1 instead
    html = html.replace('<div style="zoom:2;', '<div style="')
    inject = ("<style>*{print-color-adjust:exact;-webkit-print-color-adjust:exact}"
              "html,body{margin:0;padding:0}</style>")
    html = html.replace("</head>", inject + "</head>")
    tmp_html = html_path.replace(".html", "-print.html")
    open(tmp_html, "w", encoding="utf-8").write(html)

    raw = "/tmp/aud/vec-%s-raw.pdf" % kind
    if os.path.exists(raw): os.remove(raw)
    r = subprocess.run(["google-chrome", "--headless=new", "--disable-gpu", "--no-sandbox",
                        "--no-pdf-header-footer", "--print-to-pdf=" + raw,
                        "--user-data-dir=/tmp/cprofv", "file://" + tmp_html],
                       capture_output=True, text=True, timeout=180)
    if not os.path.exists(raw):
        print("CHROME FAIL", kind, r.stderr[-400:]); return None

    cmyk = "/tmp/aud/vec-%s-cmyk.pdf" % kind
    tw0, th0 = TRIM[kind]
    wpt = (tw0 + 2 * BLEED) * 72 / 25.4
    hpt = (th0 + 2 * BLEED) * 72 / 25.4
    # place chrome's page onto a page of the exact trim+bleed size as a vector form XObject
    src = pymupdf.open(raw)
    sized_doc = pymupdf.open()
    sp = sized_doc.new_page(width=wpt, height=hpt)
    sp.show_pdf_page(sp.rect, src, 0)
    sized = "/tmp/aud/vec-%s-sized.pdf" % kind
    sized_doc.save(sized, garbage=4, deflate=True)
    sized_doc.close(); src.close()

    g = subprocess.run(["gs", "-q", "-dNOPAUSE", "-dBATCH", "-sDEVICE=pdfwrite",
                        "-dCompatibilityLevel=1.4", "-dNOTRANSPARENCY",   # flatten live alpha; a print file must not carry an SMask
                        "-sColorConversionStrategy=CMYK", "-dProcessColorModel=/DeviceCMYK",
                        "-dNoOutputFonts", "-dAutoRotatePages=/None",
                        "-dDownsampleColorImages=false",
                        "-sOutputFile=" + cmyk, sized], capture_output=True, text=True)
    if not os.path.exists(cmyk):
        print("GS FAIL", kind, g.stderr[-500:]); return None

    # one rule for neutral ink, defined in kfix.py and imported - not restated here
    n_ink = neutral_to_k(cmyk)
    d = pymupdf.open(cmyk)
    p = d[0]
    tw, th = TRIM[kind]
    # gs already fitted the vector page to the exact trim+bleed size; nothing to rescale here
    b = BLEED * 72 / 25.4
    p.set_trimbox(pymupdf.Rect(b, b, p.rect.width - b, p.rect.height - b))
    L = 3.0 * 72 / 25.4
    for (x, y, dx, dy) in ((b, b, -1, -1), (p.rect.width - b, b, 1, -1),
                           (b, p.rect.height - b, -1, 1), (p.rect.width - b, p.rect.height - b, 1, 1)):
        p.draw_line((x, y), (x + dx * L, y), color=(0, 0, 0, 1), width=0.25)
        p.draw_line((x, y), (x, y + dy * L), color=(0, 0, 0, 1), width=0.25)
    # Reproducible container: Ghostscript mints a fresh /ID and CreationDate on every run, so
    # the same artwork hashed differently each export and no two builds could be compared.
    # The /ID is derived from this document's own content, so it is stable across rebuilds of
    # the same piece and different between the three pieces.
    h = hashlib.md5(b"seera-print:" + kind.encode() +
                    b"".join(d.xref_stream(x) for x in p.get_contents())).hexdigest().upper()
    d.set_metadata({"title": "", "author": "", "subject": "", "keywords": "", "creator": "",
                    "producer": "seera print_vector", "creationDate": "", "modDate": ""})
    d.xref_set_key(-1, "ID", "[<%s><%s>]" % (h, h))
    d.save(out, garbage=4, deflate=True, no_new_id=True)
    d.close()
    m = metrics(out)
    m["k_only_ops"] = n_ink
    return m

if __name__ == "__main__":
    jobs = [("letterhead", letterhead, "print-letterhead.pdf"),
            ("envelope", envelope, "print-envelope.pdf"),
            ("certificate", certificate, "print-certificate.pdf")]
    for kind, fn, name in jobs:
        m = export(kind, fn, os.path.join(OUT, name))
        if m:
            # the pack carries both names; they must never diverge, so the -cmyk copy is made here
            # rather than by hand. See the Print files section of the README.
            import shutil
            shutil.copyfile(os.path.join(OUT, name), os.path.join(OUT, name.replace(".pdf", "-cmyk.pdf")))
        print(name, m if m else "FAILED")
