#!/usr/bin/env python3
"""把公共组件（GK）展开进单文件游戏 HTML。

用法:
  build.py --all                        把 src/ 下的每个源文件构建到项目根目录的同名文件（默认）
  build.py <游戏.html> [...]            原地展开（可重复执行）
  build.py <源.html> -o <输出.html>     输出到另一个文件

游戏源文件里用注释占位，构建时被替换成公共组件：
  <!--GK:HEAD-->   报错守护脚本（放在 <head> 里最前面）
  <!--GK:CSS-->    公共样式
  <!--GK:LIB-->    Three.js r160（仅 3D 游戏需要）
  <!--GK:JS-->     公共外壳 kit.js（3D 游戏再追加 kit3d.js）

展开后的内容被 <!--GK:名字:START--> … <!--GK:名字:END--> 包住，再次构建时先还原成占位符再重新展开，
所以对已经展开过的文件重复运行也是安全的。
"""
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
BLOCKS = ["HEAD", "CSS", "LIB", "JS"]


def read(name):
    with open(os.path.join(HERE, name), encoding="utf-8") as f:
        return f.read().rstrip("\n")


def expand(name, use3d):
    if name == "HEAD":
        return "<script>\n" + read("head.js") + "\n</script>"
    if name == "CSS":
        return "<style>\n" + read("kit.css") + "\n</style>"
    if name == "LIB":
        lib = read(os.path.join("lib", "three.min.js"))
        if "</script" in lib.lower():
            raise SystemExit("three.min.js 里含有 </script，不能内联")
        return '<script>\n' + lib + "\n</script>"
    if name == "JS":
        out = "<script>\n" + read("kit.js") + "\n</script>"
        if use3d:
            out += "\n<script>\n" + read("kit3d.js") + "\n</script>"
        return out
    raise SystemExit("未知块: " + name)


def build(src, dst=None):
    html = open(src, encoding="utf-8").read()
    use3d = "<!--GK:LIB-->" in html or "<!--GK:LIB:START-->" in html
    for name in BLOCKS:
        # 1) 还原上次展开的内容
        html, n = re.subn(
            r"<!--GK:%s:START-->.*?<!--GK:%s:END-->" % (name, name),
            "<!--GK:%s-->" % name, html, flags=re.S)
        # 2) 重新展开
        ph = "<!--GK:%s-->" % name
        if ph in html:
            html = html.replace(ph, "<!--GK:%s:START-->\n%s\n<!--GK:%s:END-->" % (name, expand(name, use3d), name), 1)
    out = dst or src
    with open(out, "w", encoding="utf-8") as f:
        f.write(html)
    return out, os.path.getsize(out), use3d


ROOT = os.path.normpath(os.path.join(HERE, "..", ".."))   # 游戏复刻-教学/


def main():
    args = sys.argv[1:]
    if not args or args == ["--all"]:
        # 默认：把 src/ 下每个源文件构建到项目根目录的同名文件
        srcdir = os.path.join(HERE, "src")
        names = sorted(n for n in os.listdir(srcdir) if n.lower().endswith(".html") and not n.startswith("_"))
        if not names:
            raise SystemExit("src/ 下没有游戏源文件")
        bad = 0
        for n in names:
            out, size, is3d = build(os.path.join(srcdir, n), os.path.join(ROOT, n))
            print("%s  %s  (%.0f KB)" % (n, "3D" if is3d else "2D", size / 1024))
        return
    dst = None
    if "-o" in args:
        i = args.index("-o"); dst = args[i + 1]; args = args[:i] + args[i + 2:]
    for src in args:
        out, size, is3d = build(src, dst)
        print("%s  %s  (%.0f KB, %s)" % (os.path.basename(out), "3D" if is3d else "2D", size / 1024, out))


if __name__ == "__main__":
    main()
