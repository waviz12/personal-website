#!/usr/bin/env python3
"""Build docs/report/*.html from Markdown sources and print them to PDF with headless Chrome.
Usage: python3 build_pdf.py <input.md> <output.pdf> [title]
Mermaid code blocks (```mermaid) are rendered in the browser with mermaid.js.
Images referenced relatively are embedded as data URIs so the PDF is self-contained."""
import base64, html, mimetypes, pathlib, re, subprocess, sys
import markdown

CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
CSS = """
@page{size:A4;margin:16mm 14mm}
*{box-sizing:border-box} html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#1f2933;font-size:11.5px;line-height:1.5;margin:0}
h1{font-size:22px;margin:0 0 4px;color:#102a43} h2{font-size:16px;margin:22px 0 8px;padding-bottom:4px;border-bottom:2px solid #2457d6;color:#17306b;page-break-after:avoid}
h3{font-size:13px;margin:14px 0 4px;color:#17306b;page-break-after:avoid} h4{font-size:12px;margin:10px 0 4px}
table{width:100%;border-collapse:collapse;margin:8px 0;font-size:10.5px;page-break-inside:auto} tr{page-break-inside:avoid}
th,td{border:1px solid #cdd5e0;padding:4px 6px;text-align:left;vertical-align:top} th{background:#eef2fb;color:#17306b}
code{font-family:ui-monospace,Menlo,monospace;font-size:10px;background:#f1f4f8;padding:0 3px;border-radius:3px}
pre{background:#0f1728;color:#e8edf6;padding:9px 11px;border-radius:6px;font-size:9.6px;white-space:pre-wrap;overflow-wrap:anywhere;page-break-inside:auto}
pre code{background:none;color:inherit;padding:0}
blockquote{margin:8px 0;padding:6px 12px;border-left:4px solid #2457d6;background:#f3f6fc}
img{max-width:100%;border:1px solid #cdd5e0;border-radius:4px} .mermaid{text-align:center;margin:10px 0;page-break-inside:avoid}
.mermaid svg{max-width:100%;height:auto}
figure{margin:10px 0;text-align:center;page-break-inside:avoid} figcaption{font-size:10px;color:#52606d}
.cover{border-bottom:3px solid #2457d6;margin-bottom:14px;padding-bottom:10px} .cover p{margin:2px 0;color:#52606d}
.grid2{display:flex;gap:10px;align-items:flex-start} .grid2 figure{flex:1}
hr{border:0;border-top:1px solid #cdd5e0;margin:16px 0} .pb{page-break-before:always}
"""

def embed_images(text, base):
    def repl(m):
        src = m.group(2)
        if src.startswith(("http", "data:")): return m.group(0)
        p = (base / src).resolve()
        if not p.exists(): return m.group(0)
        mt = mimetypes.guess_type(str(p))[0] or "image/png"
        if p.suffix == ".svg": mt = "image/svg+xml"
        return f'{m.group(1)}data:{mt};base64,{base64.b64encode(p.read_bytes()).decode()}{m.group(3)}'
    return re.sub(r'(src=")([^"]+)(")', repl, text)

def main():
    src, out = pathlib.Path(sys.argv[1]).resolve(), pathlib.Path(sys.argv[2]).resolve()
    title = sys.argv[3] if len(sys.argv) > 3 else src.stem
    md = src.read_text(encoding="utf-8")
    # protect mermaid blocks
    blocks = []
    def keep(m):
        blocks.append(m.group(1)); return f"\n\nMERMAIDBLOCK{len(blocks)-1}\n\n"
    md = re.sub(r"```mermaid\n(.*?)```", keep, md, flags=re.S)
    body = markdown.markdown(md, extensions=["tables", "fenced_code", "md_in_html", "attr_list", "sane_lists"])
    for i, b in enumerate(blocks):
        body = body.replace(f"<p>MERMAIDBLOCK{i}</p>", f'<pre class="mermaid">{html.escape(b)}</pre>')
    body = embed_images(body, src.parent)
    has_mermaid = bool(blocks)
    script = ('<script src="https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.min.js"></script>'
              '<script>mermaid.initialize({startOnLoad:true,theme:"neutral",securityLevel:"strict",flowchart:{htmlLabels:true}});</script>') if has_mermaid else ""
    doc = f'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>{html.escape(title)}</title><style>{CSS}</style></head><body>{body}{script}</body></html>'
    tmp = out.with_suffix(".html"); tmp.write_text(doc, encoding="utf-8")
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--no-pdf-header-footer", "--run-all-compositor-stages-before-draw",
                    "--virtual-time-budget=15000", f"--print-to-pdf={out}", tmp.as_uri()], check=True,
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    print("wrote", out)

if __name__ == "__main__":
    main()
