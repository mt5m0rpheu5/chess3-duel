#!/usr/bin/env python3
"""Move inline card faces (data: URIs in <script id="cimg">) into cards/*.webp files.

The cimg JSON keeps the same shape, with file paths in place of data URIs, so the
game code is unchanged. Re-run after any patch that pastes new data-URI faces.
Usage: python3 tools/split-cards.py index.html
"""
import base64, hashlib, json, os, re, sys

path = sys.argv[1] if len(sys.argv) > 1 else 'index.html'
root = os.path.dirname(os.path.abspath(path))
s = open(path, encoding='utf8').read()
m = re.search(r'(<script type="application/json" id="cimg">)(.*?)(</script>)', s, re.S)
data = json.loads(m.group(2))
os.makedirs(os.path.join(root, 'cards'), exist_ok=True)
n = 0
def put(name, uri):
    global n
    if not uri.startswith('data:image/webp;base64,'):
        return uri
    raw = base64.b64decode(uri.split(',', 1)[1])
    h = hashlib.sha1(raw).hexdigest()[:8]          # content hash in the name: browsers can cache forever
    rel = f'cards/{name}.{h}.webp'
    open(os.path.join(root, rel), 'wb').write(raw); n += 1
    return rel
for k, v in data.items():
    if isinstance(v, str): data[k] = put(k, v)
    else:
        for r in v: v[r] = put(f'{k}-{r}', v[r])
s = s[:m.start(2)] + json.dumps(data, separators=(',', ':')) + s[m.end(2):]
open(path, 'w', encoding='utf8').write(s)
print(f'wrote {n} card files; index.html is now {len(s.encode())} bytes')
