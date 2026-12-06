"""Собирает apps-script/Code.gs из apps-script/server.gs и index.html.

Запуск из корня репозитория:  python tools/build_code_gs.py
Нужно только если вы поменяли index.html или server.gs.
"""
import json
from pathlib import Path

root = Path(__file__).resolve().parent.parent
server = (root / "apps-script" / "server.gs").read_text(encoding="utf-8")
html = (root / "index.html").read_text(encoding="utf-8")
lines = ",\n".join(json.dumps(line, ensure_ascii=False) for line in html.split("\n"))
code = server + "var PAGE_HTML = [\n" + lines + '\n].join("\\n");\n'
(root / "apps-script" / "Code.gs").write_text(code, encoding="utf-8")
print("apps-script/Code.gs собран:", len(code), "символов")
