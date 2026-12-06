#!/usr/bin/env python3
"""Render a Claude Code stream-json session log (docs/ai-evidence/raw/NN-*.jsonl) as Markdown:
model, timing, every assistant text block in full, every tool call (name + main argument) and the
final result. Usage: python3 render_ai_log.py <log.jsonl>  (prints Markdown to stdout)."""
import json, pathlib, sys

HOME = str(pathlib.Path.home())

def short(value, limit=220):
    s = value if isinstance(value, str) else json.dumps(value, ensure_ascii=False)
    s = s.replace(HOME, "~")
    return s if len(s) <= limit else s[:limit] + f" … [{len(s) - limit} more chars]"

def tool_summary(name, inp):
    if name in ("Write",):
        return f"`Write` {short(inp.get('file_path',''))} ({len(inp.get('content',''))} chars)"
    if name in ("Edit",):
        return f"`Edit` {short(inp.get('file_path',''))}: replace {len(inp.get('old_string',''))} chars with {len(inp.get('new_string',''))} chars"
    if name == "Read":
        return f"`Read` {short(inp.get('file_path',''))}"
    if name == "Bash":
        return f"`Bash` `{short(inp.get('command',''), 300)}`"
    return f"`{name}` {short(inp)}"

def main():
    path = pathlib.Path(sys.argv[1])
    model = version = None
    out, result, cost, turns, dur = [], None, None, None, None
    for line in path.read_text(encoding="utf-8").splitlines():
        try:
            d = json.loads(line)
        except json.JSONDecodeError:
            continue
        t = d.get("type")
        if t == "system" and d.get("subtype") == "init":
            model, version = d.get("model"), d.get("claude_code_version")
        elif t == "assistant":
            for c in d["message"].get("content", []):
                if c.get("type") == "text" and c["text"].strip():
                    out.append("**Assistant:**\n\n" + c["text"].replace(HOME, "~").strip())
                elif c.get("type") == "tool_use":
                    out.append("- tool call: " + tool_summary(c["name"], c.get("input", {})))
        elif t == "result":
            result, cost, turns, dur = d.get("result"), d.get("total_cost_usd"), d.get("num_turns"), d.get("duration_ms")
    print(f"*Tool:* Claude Code CLI {version} (headless `claude -p`) · *Model:* `{model}` · "
          f"*Turns:* {turns} · *Duration:* {round((dur or 0)/60000, 1)} min\n")
    print("#### Session transcript (assistant messages in full, tool calls summarised)\n")
    print("\n\n".join(out))
    if result:
        print("\n#### Final response (complete)\n")
        print(result.replace(HOME, "~"))

if __name__ == "__main__":
    main()
