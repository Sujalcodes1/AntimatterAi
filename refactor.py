import os
import re

with open('index.html', 'r', encoding='utf-8') as f:
    html = f.read()

# 1. CSS
style_match = re.search(r'<style>([\s\S]*?)</style>', html)
if style_match:
    css_content = style_match.group(1).strip()
    with open('style.css', 'w', encoding='utf-8') as f:
        f.write(css_content)
    html = html[:style_match.start()] + '<link rel="stylesheet" href="style.css">' + html[style_match.end():]

# 2. JS
script_matches = list(re.finditer(r'<script>([\s\S]*?)</script>', html))
if script_matches:
    js_content = ""
    for m in script_matches:
        js_content += m.group(1).strip() + "\n\n"
    with open('script.js', 'w', encoding='utf-8') as f:
        f.write(js_content)
    
    first = script_matches[0]
    html = html[:first.start()] + '<script src="script.js"></script>' + html[first.end():]
    
    # remove others backwards
    for m in reversed(script_matches[1:]):
        html = html[:m.start()] + html[m.end():]

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(html)

print("Refactoring complete.")
