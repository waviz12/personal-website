#!/usr/bin/env python3
"""Assemble docs/report/01_Report.md from the individual task documents (T1–T8), with diagrams
(Mermaid sources inlined) and wireframes, then 03_AI_Evidence.md from the prompts and session logs.
Usage: python3 docs/report/assemble.py   (run from the repository root)"""
import pathlib, re, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
DOCS = ROOT / "docs"
REPORT = DOCS / "report"

def read(rel):
    return (ROOT / rel).read_text(encoding="utf-8")

def demote(md):
    """Shift headings one level down so each task document becomes a section of the report."""
    return re.sub(r"^(#{1,5}) ", lambda m: "#" + m.group(1) + " ", md, flags=re.M)

def mermaid(rel, caption):
    return f"\n**{caption}** (editable source: `{rel}`)\n\n```mermaid\n{read(rel).strip()}\n```\n"

def commit():
    try:
        return subprocess.check_output(["git", "-C", str(ROOT), "rev-parse", "--short", "HEAD"], text=True).strip()
    except Exception:
        return "n/a"

def report():
    parts = [f"""<div class="cover">

# Software Engineering — TSIS #01: Vibe-Coded Personal Website

**Student:** Sakenuly Daniyar · KBTU, Information Systems, 3rd year
**Vibe-coding platform:** Claude Code (CLI, model `claude-opus-5-5`) · **Repository:** https://github.com/waviz12/personal-website
**Report built from commit:** `{commit()}` · **Date:** 6 December 2026

</div>

**Contents:** 1 Requirements and Agile plan · 2 Content, privacy and ethics · 3 Design and UML ·
4 Vibe-coded implementation · 5 Three-language experience · 6 Testing, security and quality ·
7 AI workflow and agentic review · 8 Deployment, launch and reflection
"""]
    parts.append(demote(read("docs/01-requirements.md")))
    parts.append('<div class="pb"></div>\n\n' + demote(read("docs/02-content-privacy.md")))
    design = demote(read("docs/03-design.md"))
    design += "\n### 8. Wireframes (low fidelity)\n\n"
    design += ('<div class="grid2"><figure><img src="../wireframes/desktop-home.svg" alt="Desktop home wireframe"><figcaption>Desktop — Home</figcaption></figure>'
               '<figure><img src="../wireframes/desktop-section.svg" alt="Desktop section page wireframe"><figcaption>Desktop — section page (Projects)</figcaption></figure></div>\n\n'
               '<div class="grid2"><figure><img src="../wireframes/mobile-home.svg" alt="Mobile home wireframe" style="max-width:70%"><figcaption>Mobile — Home</figcaption></figure>'
               '<figure><img src="../wireframes/mobile-contact-menu.svg" alt="Mobile contact wireframe" style="max-width:70%"><figcaption>Mobile — menu open, Contact form</figcaption></figure></div>\n')
    design += "\n### 9. UML and architecture diagrams\n"
    design += mermaid("docs/diagrams/sequence-language-and-contact.mmd", "Sequence diagram — language selection, switching and contact form")
    design += mermaid("docs/diagrams/component-diagram.mmd", "Component diagram — build pipeline, hosting and browser")
    design += mermaid("docs/diagrams/class-diagram.mmd", "Class diagram — content model and modules")
    design += mermaid("docs/diagrams/sitemap.mmd", "Sitemap")
    design += "\n**Use-case diagram** (PlantUML source `docs/diagrams/use-case.puml`):\n\n```\n" + read("docs/diagrams/use-case.puml").strip() + "\n```\n"
    parts.append('<div class="pb"></div>\n\n' + design)
    for rel in ["docs/04-implementation.md", "docs/05-multilingual.md", "docs/06-testing.md", "docs/07-ai-workflow.md", "docs/08-launch.md"]:
        p = ROOT / rel
        if p.exists():
            parts.append('<div class="pb"></div>\n\n' + demote(p.read_text(encoding="utf-8")))
    md = "\n\n".join(parts)
    # relative links inside docs/ point one level up from docs/report/
    md = md.replace('src="screenshots/', 'src="../screenshots/')
    (REPORT / "01_Report.md").write_text(md, encoding="utf-8")
    print("wrote", REPORT / "01_Report.md")

def evidence():
    ev = (DOCS / "ai-evidence" / "evidence.md")
    if not ev.exists():
        print("no evidence.md yet", file=sys.stderr); return
    md = ev.read_text(encoding="utf-8")
    def include_prompt(m):
        return "```text\n" + read(m.group(1)).strip() + "\n```"
    def include_log(m):
        log = ROOT / m.group(1)
        if not log.exists():
            return f"_log {m.group(1)} missing_"
        return subprocess.check_output([sys.executable, str(REPORT / "render_ai_log.py"), str(log)], text=True)
    md = re.sub(r"\{\{prompt:([^}]+)\}\}", include_prompt, md)
    md = re.sub(r"\{\{log:([^}]+)\}\}", include_log, md)
    (REPORT / "03_AI_Evidence.md").write_text(md, encoding="utf-8")
    print("wrote", REPORT / "03_AI_Evidence.md")

if __name__ == "__main__":
    report()
    evidence()
