import re

with open('index.html', 'r', encoding='utf-8', errors='surrogateescape') as f:
    content = f.read()

# ─── 1. Replace the CDN block to add GLTFLoader + post-processing ─────────────
old_cdn = '<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>'
new_cdn = '''<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
    <!-- Three.js addons for GLB loading and post-processing -->
    <script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/postprocessing/EffectComposer.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/postprocessing/RenderPass.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/postprocessing/ShaderPass.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/shaders/LuminosityHighPassShader.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/postprocessing/UnrealBloomPass.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/shaders/CopyShader.js"></script>'''
content = content.replace(old_cdn, new_cdn, 1)

# ─── 2. Replace the entire Final CTA script block ────────────────────────────
old_script_pattern = r'<script>\s*// -- FINAL CTA: 3D ASTRONAUT[\s\S]*?</script>\s*\}\)\(\);\s*</script>'
new_script = r'''<script>
    (function () {
        'use strict';

        var ctaCanvas = document.getElementById('cta-three-canvas');
        if (!ctaCanvas) return;

        // ── Renderer ──────────────────────────────────────────────────────────
        var renderer = new THREE.WebGLRenderer({
            canvas: ctaCanvas,
            antialias: true,
            alpha: false,
            powerPreference: 'high-performance'
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.2;
        renderer.outputEncoding = THREE.sRGBEncoding;

        function getW() { return window.innerWidth * 0.58; }
        function getH() { return window.innerHeight; }
        renderer.setSize(getW(), getH());
        renderer.setClearColor(0x000000, 1);

        // ── Scene & Camera ────────────────────────────────────────────────────
        var scene = new THREE.Scene();
        scene.background = new THREE.Color(0x000000);
        scene.fog = new THREE.FogExp2(0x000000, 0.018);

        var camera = new THREE.PerspectiveCamera(45, getW() / getH(), 0.1, 500);
        camera.position.set(0, 0.5, 14);
        camera.lookAt(0, 0, 0);

        // ── Post-processing: Bloom ────────────────────────────────────────────
        var composer = new THREE.EffectComposer(renderer);
        var renderPass = new THREE.RenderPass(scene, camera);
        composer.addPass(renderPass);

        var bloomPass = new THREE.UnrealBloomPass(
            new THREE.Vector2(getW(), getH()),
            0.6,   // strength
            0.55,  // radius
            0.75   // threshold
        );
        composer.addPass(bloomPass);

        // ── Lighting ──────────────────────────────────────────────────────────
        // Deep space ambient – very low
        scene.add(new THREE.AmbientLight(0x0a0a14, 2.0));

        // Primary sunlight from upper right
        var sunLight = new THREE.DirectionalLight(0xfff5e0, 5.0);
        sunLight.position.set(10, 12, 8);
        sunLight.castShadow = true;
        sunLight.shadow.mapSize.set(2048, 2048);
        sunLight.shadow.camera.near = 0.5;
        sunLight.shadow.camera.far = 100;
        sunLight.shadow.camera.left = -15;
        sunLight.shadow.camera.right = 15;
        sunLight.shadow.camera.top = 15;
        sunLight.shadow.camera.bottom = -15;
        sunLight.shadow.bias = -0.0005;
        scene.add(sunLight);

        // Blue rim / Earth-glow from lower left
        var rimLight = new THREE.DirectionalLight(0x4466ff, 2.5);
        rimLight.position.set(-12, -6, -8);
        scene.add(rimLight);

        // Soft blue fill to lift shadows from black
        var fillLight = new THREE.PointLight(0x2233aa, 3.0, 80);
        fillLight.position.set(-8, 4, 12);
        scene.add(fillLight);

        // Warm engine glow (behind shuttle)
        var engineGlow = new THREE.PointLight(0x4B5EFC, 4.0, 30);
        engineGlow.position.set(-6, -1, -2);
        scene.add(engineGlow);

        // ── Stars / Particles ─────────────────────────────────────────────────
        (function buildStars() {
            var N = 3000;
            var positions = new Float32Array(N * 3);
            var sizes = new Float32Array(N);
            for (var i = 0; i < N; i++) {
                positions[i * 3]     = (Math.random() - 0.5) * 300;
                positions[i * 3 + 1] = (Math.random() - 0.5) * 300;
                positions[i * 3 + 2] = (Math.random() - 0.5) * 300;
                sizes[i] = Math.random() * 1.8 + 0.4;
            }
            var geo = new THREE.BufferGeometry();
            geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

            var mat = new THREE.PointsMaterial({
                color: 0xffffff,
                size: 0.08,
                sizeAttenuation: true,
                transparent: true,
                opacity: 0.85,
                depthWrite: false,
                blending: THREE.AdditiveBlending
            });
            scene.add(new THREE.Points(geo, mat));

            // Bluish nebula dust
            var N2 = 600;
            var p2 = new Float32Array(N2 * 3);
            for (var j = 0; j < N2; j++) {
                p2[j*3]   = (Math.random() - 0.5) * 60;
                p2[j*3+1] = (Math.random() - 0.5) * 60;
                p2[j*3+2] = (Math.random() - 0.5) * 60;
            }
            var g2 = new THREE.BufferGeometry();
            g2.setAttribute('position', new THREE.BufferAttribute(p2, 3));
            scene.add(new THREE.Points(g2, new THREE.PointsMaterial({
                color: 0x3344aa,
                size: 0.18,
                transparent: true,
                opacity: 0.3,
                depthWrite: false,
                blending: THREE.AdditiveBlending
            })));
        })();

        // ── Model state ───────────────────────────────────────────────────────
        var astronautModel = null;
        var shuttleModel   = null;
        var tetherLine     = null;
        var tetherGeo      = null;

        // Floating base positions
        var ASTRO_BASE  = new THREE.Vector3(-4.5, 0.8, 0);
        var SHUTTLE_BASE= new THREE.Vector3( 3.5, -0.5, -2);

        // Tether anchor points (world-space, updated per frame)
        var tetherStart = new THREE.Vector3();
        var tetherEnd   = new THREE.Vector3();

        // ── Tether Line ────────────────────────────────────────────────────────
        (function buildTether() {
            var curve = new THREE.CatmullRomCurve3([
                new THREE.Vector3(-3.2, 0.5, 0),
                new THREE.Vector3(-1.5, -0.8, 0.6),
                new THREE.Vector3( 0.5, -1.4, 0.4),
                new THREE.Vector3( 2.2, -0.8, 0)
            ]);
            var pts = curve.getPoints(80);
            tetherGeo = new THREE.BufferGeometry().setFromPoints(pts);
            var tetherMat = new THREE.LineBasicMaterial({
                color: 0xbbbbcc,
                transparent: true,
                opacity: 0.75,
                linewidth: 1
            });
            tetherLine = new THREE.Line(tetherGeo, tetherMat);
            scene.add(tetherLine);
        })();

        // ── Load GLB models ───────────────────────────────────────────────────
        var loader = new THREE.GLTFLoader();

        function applyPBR(model) {
            model.traverse(function(child) {
                if (child.isMesh) {
                    child.castShadow = true;
                    child.receiveShadow = true;
                    if (child.material) {
                        if (Array.isArray(child.material)) {
                            child.material.forEach(function(m) {
                                m.envMapIntensity = 0.8;
                            });
                        } else {
                            child.material.envMapIntensity = 0.8;
                        }
                    }
                }
            });
        }

        // Fit model to a target bounding size
        function fitModel(obj, targetSize) {
            var box = new THREE.Box3().setFromObject(obj);
            var size = box.getSize(new THREE.Vector3());
            var maxDim = Math.max(size.x, size.y, size.z);
            var scale = targetSize / maxDim;
            obj.scale.setScalar(scale);
            // Re-center at origin
            box.setFromObject(obj);
            var center = box.getCenter(new THREE.Vector3());
            obj.position.sub(center);
        }

        // Load astronaut
        loader.load('assets/models/astronaut.glb', function(gltf) {
            astronautModel = gltf.scene;
            applyPBR(astronautModel);
            fitModel(astronautModel, 3.0);  // 3 units tall

            // Wrap in group so floating offset doesn't fight centering
            var astroGroup = new THREE.Group();
            astroGroup.add(astronautModel);
            astroGroup.name = 'astroGroup';

            astroGroup.position.copy(ASTRO_BASE);
            astroGroup.rotation.set(0.1, 0.5, 0.2);
            scene.add(astroGroup);
        }, undefined, function(e) { console.error('Astronaut load error:', e); });

        // Load shuttle
        loader.load('assets/models/shuttle.glb', function(gltf) {
            shuttleModel = gltf.scene;
            applyPBR(shuttleModel);
            fitModel(shuttleModel, 7.0);   // 7 units wide

            var shuttleGroup = new THREE.Group();
            shuttleGroup.add(shuttleModel);
            shuttleGroup.name = 'shuttleGroup';

            shuttleGroup.position.copy(SHUTTLE_BASE);
            shuttleGroup.rotation.set(0.05, -0.4, -0.06);
            scene.add(shuttleGroup);
        }, undefined, function(e) { console.error('Shuttle load error:', e); });

        // ── Mouse parallax ────────────────────────────────────────────────────
        var mouse = { x: 0, y: 0 };
        var smoothMouse = { x: 0, y: 0 };
        window.addEventListener('mousemove', function(e) {
            mouse.x = (e.clientX / window.innerWidth  - 0.5) * 2;
            mouse.y = -(e.clientY / window.innerHeight - 0.5) * 2;
        });

        // ── Camera cinematic drift ────────────────────────────────────────────
        var camBasePos = new THREE.Vector3(0, 0.5, 14);

        // ── Animation loop ────────────────────────────────────────────────────
        var clock = new THREE.Clock();

        function lerp(a, b, t) { return a + (b - a) * t; }

        function updateTether(t) {
            if (!tetherGeo) return;
            var astroGroup = scene.getObjectByName('astroGroup');
            var shuttleGroup = scene.getObjectByName('shuttleGroup');

            var p0 = astroGroup
                ? astroGroup.position.clone().add(new THREE.Vector3(1.2, -0.4, 0))
                : new THREE.Vector3(-3.2, 0.4, 0);
            var p3 = shuttleGroup
                ? shuttleGroup.position.clone().add(new THREE.Vector3(-3.5, 0.2, 0))
                : new THREE.Vector3(1.5, -0.4, 0);

            // Natural catenary sag in zero-G (lazy S-curve)
            var mid = p0.clone().lerp(p3, 0.5);
            mid.y -= 1.6 + Math.sin(t * 0.4) * 0.15;
            mid.z += Math.sin(t * 0.3) * 0.3;

            var p1 = p0.clone().lerp(mid, 0.6);
            p1.y -= 0.4;
            var p2 = p3.clone().lerp(mid, 0.6);
            p2.y -= 0.4;

            var curve = new THREE.CubicBezierCurve3(p0, p1, p2, p3);
            var newPts = curve.getPoints(80);
            tetherGeo.setFromPoints(newPts);
            tetherGeo.computeBoundingSphere();
        }

        (function animate() {
            requestAnimationFrame(animate);
            var t = clock.getElapsedTime();

            // Smooth mouse
            smoothMouse.x = lerp(smoothMouse.x, mouse.x, 0.04);
            smoothMouse.y = lerp(smoothMouse.y, mouse.y, 0.04);

            // Camera cinematic slow drift + mouse parallax
            camera.position.x = lerp(camera.position.x, camBasePos.x + smoothMouse.x * 1.2 + Math.sin(t * 0.08) * 0.4, 0.03);
            camera.position.y = lerp(camera.position.y, camBasePos.y + smoothMouse.y * 0.8 + Math.cos(t * 0.06) * 0.3, 0.03);
            camera.position.z = camBasePos.z + Math.sin(t * 0.05) * 0.5;
            camera.lookAt(0, 0, 0);

            // Astronaut float
            var astroGroup = scene.getObjectByName('astroGroup');
            if (astroGroup) {
                astroGroup.position.x = ASTRO_BASE.x + smoothMouse.x * 0.5 + Math.sin(t * 0.35) * 0.18;
                astroGroup.position.y = ASTRO_BASE.y + smoothMouse.y * 0.3 + Math.sin(t * 0.55) * 0.22;
                astroGroup.position.z = ASTRO_BASE.z + Math.cos(t * 0.28) * 0.1;
                // Gentle tumble
                astroGroup.rotation.x = 0.1  + Math.sin(t * 0.22) * 0.04;
                astroGroup.rotation.y = 0.5  + Math.sin(t * 0.18) * 0.06 + smoothMouse.x * 0.1;
                astroGroup.rotation.z = 0.2  + Math.cos(t * 0.31) * 0.05;
            }

            // Shuttle float
            var shuttleGroup = scene.getObjectByName('shuttleGroup');
            if (shuttleGroup) {
                shuttleGroup.position.x = SHUTTLE_BASE.x + smoothMouse.x * 0.25;
                shuttleGroup.position.y = SHUTTLE_BASE.y + Math.sin(t * 0.45 + 1.3) * 0.14 + smoothMouse.y * 0.15;
                shuttleGroup.position.z = SHUTTLE_BASE.z + Math.sin(t * 0.2) * 0.08;
                // Subtle drift rotation
                shuttleGroup.rotation.x = 0.05  + Math.sin(t * 0.15) * 0.02;
                shuttleGroup.rotation.y = -0.4  + Math.sin(t * 0.12) * 0.04 + smoothMouse.x * 0.06;
                shuttleGroup.rotation.z = -0.06 + Math.cos(t * 0.18) * 0.02;
            }

            // Engine glow pulse
            engineGlow.intensity = 3.5 + Math.sin(t * 1.8) * 0.8;
            engineGlow.position.x = (shuttleGroup ? shuttleGroup.position.x - 4.5 : -6);
            engineGlow.position.y = (shuttleGroup ? shuttleGroup.position.y - 0.5 : -1);

            // Dynamic tether
            updateTether(t);

            // Render through bloom composer
            composer.render();
        })();

        // ── Resize ────────────────────────────────────────────────────────────
        window.addEventListener('resize', function() {
            var w = getW(), h = getH();
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
            composer.setSize(w, h);
            bloomPass.setSize(w, h);
        });

    })();
    </script>'''

# Find and replace ONLY the Final CTA script
match = re.search(r'<script>\s*// -- FINAL CTA: 3D ASTRONAUT[\s\S]*?</script>', content)
if match:
    content = content[:match.start()] + new_script + content[match.end():]
    print(f"Replaced CTA script at position {match.start()}")
else:
    print("ERROR: CTA script block not found! Searching for partial match...")
    # Fallback: look for just the opening
    idx = content.find("// -- FINAL CTA: 3D ASTRONAUT")
    if idx != -1:
        print(f"Found at char {idx}")
    else:
        print("Not found at all.")

# Remove duplicate outer IIFE wrapper (the old })(); </script> at the very end)
# The old file had:    })();
#     </script>
# right after the inner ctaLoop </script>. Clean up if present.
content = re.sub(r'\}\)\(\);\s*</script>\s*</body>', '</body>', content)

with open('index.html', 'w', encoding='utf-8', errors='surrogateescape') as f:
    f.write(content)

print("Done.")
