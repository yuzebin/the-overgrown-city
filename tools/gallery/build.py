# 把数据注入模板，写出最终的 作品库.html。用法：python3 -I build.py template.html games.json out.html
import json, sys
tpl = open(sys.argv[1], encoding='utf-8').read()
data = json.dumps(json.load(open(sys.argv[2], encoding='utf-8')), ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
assert tpl.count('__GAMES__') == 1 and tpl.count('__UPDATED__') == 1
out = tpl.replace('__GAMES__', data).replace('__UPDATED__', sys.argv[4])
open(sys.argv[3], 'w', encoding='utf-8').write(out)
print('built', sys.argv[3], len(out.encode('utf-8')), 'bytes')
