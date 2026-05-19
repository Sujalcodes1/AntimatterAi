import os

with open('index.html', 'r', encoding='utf-8') as f:
    html = f.read()

idx = html.find('ScrollTrigger.min.js"></script>')
if idx != -1:
    html = html[:idx + 32] + '\n</body>\n</html>'
    with open('index.html', 'w', encoding='utf-8') as f:
        f.write(html)
    print("Fixed!")
else:
    print("Not found")
