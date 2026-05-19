import re

with open('index.html', 'r', encoding='utf-8', errors='surrogateescape') as f:
    content = f.read()

# Replace CSS
css_old = r"/\* ===== HERO ===== \*/[\s\S]*?\.stats-bar span:last-child\s*\{\s*border-right:\s*none;\s*\}"
css_new = r'''/* ===== HERO ===== */
        .hero {
            position: relative;
            height: 100vh;
            display: flex;
            align-items: center;
            padding: 0 5%;
            z-index: 10;
        }

        .hero-split {
            display: flex;
            align-items: center;
            justify-content: space-between;
            width: 100%;
            max-width: 1400px;
            margin: 0 auto;
        }

        .hero-left {
            max-width: 500px;
            z-index: 2;
        }

        .hero-subheading {
            font-size: 1.5rem;
            font-weight: 300;
            color: var(--white);
            margin-bottom: 0px;
            letter-spacing: 0.5px;
        }

        .hero h1 {
            font-size: clamp(4rem, 6vw, 7rem);
            line-height: 1.1;
            margin-bottom: 40px;
            font-weight: 700;
            font-style: italic;
        }

        .hero-btns {
            display: flex;
            align-items: center;
            gap: 30px;
        }

        .btn-primary {
            background: linear-gradient(135deg, var(--accent), var(--accent2));
            color: var(--white);
            padding: 16px 36px;
            border-radius: 40px;
            text-decoration: none;
            font-weight: 500;
            font-size: 1rem;
            transition: transform 0.3s ease, box-shadow 0.3s ease;
            box-shadow: 0 10px 30px rgba(75, 94, 252, 0.3);
        }

        .btn-primary:hover {
            transform: translateY(-2px);
            box-shadow: 0 15px 40px rgba(75, 94, 252, 0.5);
        }

        .btn-link {
            color: var(--white);
            text-decoration: none;
            font-weight: 500;
            font-size: 1rem;
            position: relative;
        }

        .btn-link::after {
            content: '';
            position: absolute;
            bottom: -4px;
            left: 0;
            width: 100%;
            height: 1px;
            background: var(--white);
            transform: scaleX(0);
            transform-origin: right;
            transition: transform 0.3s ease;
        }

        .btn-link:hover::after {
            transform: scaleX(1);
            transform-origin: left;
        }

        .hero-right {
            width: 55%;
            height: 100vh;
            position: absolute;
            right: 0;
            top: 0;
            z-index: 1;
            pointer-events: none;
        }
        
        #hero-model-container {
            width: 100%;
            height: 100%;
        }'''
content = re.sub(css_old, css_new, content)

# Replace HTML
html_old = r"<!-- HERO -->[\s\S]*?</section>"
html_new = r'''<!-- HERO -->
    <section class="hero" id="home">
        <div class="hero-split">
            <div class="hero-left">
                <p class="hero-subheading">Let's Create Something</p>
                <h1>That Matters</h1>
                <div class="hero-btns">
                    <a href="mailto:hello@antimatter.ai" class="btn-primary">Start a Project</a>
                    <a href="#work" class="btn-link">Explore Our Work &rarr;</a>
                </div>
            </div>
            <div class="hero-right" id="hero-model-container"></div>
        </div>
    </section>'''
content = re.sub(html_old, html_new, content, count=1)

# Add script at the end
script_new = r'''
    <!-- NEW HERO THREE.JS SCRIPT -->
    <script>
    (function() {
        var container = document.getElementById('hero-model-container');
        if (!container) return;

        var scene = new THREE.Scene();
        var camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 1000);
        camera.position.z = 5;

        var renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setSize(container.clientWidth, container.clientHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        container.appendChild(renderer.domElement);

        var textureLoader = new THREE.TextureLoader();
        textureLoader.load('assets/shuttle.png', function(texture) {
            var geometry = new THREE.PlaneGeometry(8, 8 * (texture.image.height / texture.image.width));
            var material = new THREE.MeshBasicMaterial({ 
                map: texture, 
                transparent: true, 
                blending: THREE.AdditiveBlending,
                depthWrite: false
            });
            var plane = new THREE.Mesh(geometry, material);
            scene.add(plane);

            var mouseX = 0;
            var mouseY = 0;
            var targetX = 0;
            var targetY = 0;

            document.addEventListener('mousemove', function(e) {
                mouseX = (e.clientX - window.innerWidth / 2) * 0.0005;
                mouseY = (e.clientY - window.innerHeight / 2) * 0.0005;
            });

            function animate() {
                requestAnimationFrame(animate);
                
                targetX = mouseX * 2;
                targetY = mouseY * 2;
                
                plane.rotation.y += 0.05 * (targetX - plane.rotation.y);
                plane.rotation.x += 0.05 * (targetY - plane.rotation.x);
                
                // Float animation
                var time = Date.now() * 0.001;
                plane.position.y = Math.sin(time) * 0.1;

                renderer.render(scene, camera);
            }
            animate();
        });

        window.addEventListener('resize', function() {
            camera.aspect = container.clientWidth / container.clientHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(container.clientWidth, container.clientHeight);
        });
    })();
    </script>
</body>'''
content = content.replace("</body>", script_new)

with open('index.html', 'w', encoding='utf-8', errors='surrogateescape') as f:
    f.write(content)

print("Replacement done.")
