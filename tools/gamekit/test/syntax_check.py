#!/usr/bin/env python3
"""对单文件游戏做真实检查：抽取所有内联 <script>，逐个 node --check，按真实退出码报告。
用法: check.py <game.html> [...]"""
import re, subprocess, sys, tempfile, os
def check(path):
    html = open(path, encoding="utf-8").read()
    scripts = re.findall(r"<script(?![^>]*\bsrc=)[^>]*>(.*?)</script>", html, re.S)
    res = []
    for i, js in enumerate(scripts):
        with tempfile.NamedTemporaryFile("w", suffix=".js", delete=False, encoding="utf-8") as f:
            f.write(js); tmp = f.name
        try:
            p = subprocess.run(["node", "--check", tmp], capture_output=True, text=True)
        finally:
            os.unlink(tmp)
        res.append((i, p.returncode, (p.stderr or "").strip()[:400]))
    return res
bad = 0
for path in sys.argv[1:]:
    r = check(path)
    ok = all(rc == 0 for _, rc, _ in r)
    bad += 0 if ok else 1
    print(("PASS " if ok else "FAIL ") + os.path.basename(path) + f"  ({len(r)} 个内联脚本)")
    for i, rc, err in r:
        if rc != 0:
            print(f"   脚本#{i} 退出码 {rc}:\n   " + err.replace("\n", "\n   "))
sys.exit(1 if bad else 0)
