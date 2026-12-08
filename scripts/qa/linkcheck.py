import os, re, sys
dist, base = sys.argv[1], sys.argv[2].rstrip('/')
bad = set(); n = 0
for root, _, files in os.walk(dist):
    for f in files:
        if not f.endswith('.html'): continue
        html = open(os.path.join(root, f), encoding='utf8').read()
        urls = re.findall(r'(?:href|src|action)="([^"]+)"', html) + [u.strip().split(' ')[0] for s in re.findall(r'srcset="([^"]+)"', html) for u in s.split(',')] + re.findall(r'url=([^"]+)"', html) + re.findall(r"url\('([^']+)'\)", html)
        for u in urls:
            if not u.startswith('/') or u.startswith('//'): continue
            n += 1
            if base and not u.startswith(base + '/'): bad.add((f, u, 'outside base')); continue
            p = u[len(base):].split('#')[0].split('?')[0]
            t = os.path.join(dist, p.lstrip('/'))
            if not (os.path.isfile(t) or os.path.isfile(os.path.join(t, 'index.html'))): bad.add((os.path.relpath(os.path.join(root, f), dist), u, 'missing'))
print(n, 'links checked;', len(bad), 'bad'); [print(' ', b) for b in sorted(bad)[:20]]
