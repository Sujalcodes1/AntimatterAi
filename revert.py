import re

with open('index.html', 'r', encoding='utf-8', errors='surrogateescape') as f:
    content = f.read()

# Restore CSS
css_old = r"/\* ===== HERO ===== \*/[\s\S]*?#hero-model-container\s*\{\s*width:\s*100%;\s*height:\s*100%;\s*\}"
css_new = r'''/* ===== HERO ===== */
        .hero {
            position: relative;
            height: 100vh;
            display: flex;
            flex-direction: column;
            justify-content: center;
            padding: 0 5%;
            z-index: 10;
            /* above canvas */
        }

        .hero-content {
            max-width: 580px;
        }

        .hero h1 {
            font-size: clamp(2.8rem, 5vw, 5rem);
            line-height: 1.1;
            margin-bottom: 22px;
            font-weight: 400;
        }

        .hero h1 .italic-bold {
            font-weight: 700;
            font-style: italic;
        }

        .hero p {
            font-size: 1.05rem;
            line-height: 1.65;
            color: var(--muted);
            margin-bottom: 36px;
        }

        .ghost {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            font-size: clamp(6rem, 14vw, 18rem);
            font-weight: 800;
            color: rgba(255, 255, 255, 0.025);
            pointer-events: none;
            white-space: nowrap;
            z-index: -1;
            user-select: none;
        }

        .stats-bar {
            position: absolute;
            bottom: 38px;
            left: 5%;
            display: flex;
            gap: 0;
            font-size: .78rem;
            color: var(--muted);
            text-transform: uppercase;
            letter-spacing: 1.2px;
        }

        .stats-bar span {
            padding-right: 28px;
            margin-right: 28px;
            border-right: 1px solid rgba(255, 255, 255, 0.15);
        }

        .stats-bar span:last-child {
            border-right: none;
        }'''
content = re.sub(css_old, css_new, content)

# Restore HTML
html_old = r"<!-- HERO -->[\s\S]*?</section>"
html_new = r'''<!-- HERO -->
    <section class="hero" id="home">
        <div class="ghost">ANTIMATTER</div>
        <div class="hero-content">
            <h1>Building <br><span class="italic-bold">Digital Solutions</span><br>That Matter</h1>
            <p>We construct state-of-the-art AI applications, immersive web platforms,<br>and intelligent systems to
                propel your business forward.</p>
            <a href="mailto:hello@antimatter.ai" class="btn-pill">Start Your Project</a>
        </div>
        <div class="stats-bar">
            <span>50+ Projects Delivered</span>
            <span>100% Client Satisfaction</span>
            <span>24/7 Support Available</span>
        </div>
    </section>'''
content = re.sub(html_old, html_new, content, count=1)

# Remove script at the end
script_old = r"<!-- NEW HERO THREE\.JS SCRIPT -->[\s\S]*?</script>"
content = re.sub(script_old, "", content)

with open('index.html', 'w', encoding='utf-8', errors='surrogateescape') as f:
    f.write(content)

print("Revert done.")
