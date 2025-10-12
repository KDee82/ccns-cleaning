#!/usr/bin/env python3
import re
import sys
from pathlib import Path
from urllib.parse import unquote, quote

root = Path(__file__).resolve().parent
index_path = root / 'index.html'

html = index_path.read_text(encoding='utf-8')

# Regex to find any /_next/image?url=... token (until a delimiter like space, comma, quote, or closing paren)
pattern = re.compile(r"/_next/image\?url=([^\s\"'>,)]+)[^\s\"'>,)]*")

count = 0

def repl(m):
    global count
    url_param = m.group(1)
    # decode twice (Next encodes the URL then stringifies again in some cases)
    decoded = unquote(unquote(url_param))
    # re-encode safely for HTTP (keep slashes and common safe chars)
    fixed = quote(decoded, safe='/._-~() ')
    # collapse spaces to %20
    fixed = fixed.replace(' ', '%20')
    count += 1
    return fixed

new_html = pattern.sub(repl, html)

if new_html != html:
    # Backup original
    bak = root / 'index.html.nextimg.bak'
    bak.write_text(html, encoding='utf-8')
    index_path.write_text(new_html, encoding='utf-8')
    print(f"[ok] Rewrote {count} Next.js image URL(s) to direct asset paths. Backup: {bak}")
else:
    print('[noop] No /_next/image URLs found to rewrite')
