// ─── BACKGROUND CANVAS: Aurora / Grid / Nebula ───
        (function () {
            const cv = document.getElementById('bg-canvas');
            const ctx = cv.getContext('2d');
            let W, H;
            function resize() { W = cv.width = window.innerWidth; H = cv.height = window.innerHeight; }
            resize();
            window.addEventListener('resize', resize);
            const orbs = Array.from({ length: 7 }, (_, i) => ({
                x: Math.random(), y: Math.random(),
                r: .18 + Math.random() * .24,
                vx: (Math.random() - .5) * .00009, vy: (Math.random() - .5) * .00009,
                hue: i % 2 === 0 ? 238 + Math.random() * 18 : 265 + Math.random() * 20,
                a: .05 + Math.random() * .06
            }));
            const shootingStars = [];
            let t = 0;
            (function loop() {
                requestAnimationFrame(loop);
                t += .003;
                ctx.clearRect(0, 0, W, H);
                // Base deep space gradient
                const g = ctx.createRadialGradient(W * .5, H * .38, 0, W * .5, H * .38, W * .95);
                g.addColorStop(0, 'rgba(4,2,16,1)'); g.addColorStop(1, 'rgba(0,0,0,1)');
                ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
                // Aurora blobs
                orbs.forEach(o => {
                    o.x += o.vx; o.y += o.vy;
                    if (o.x < -.3 || o.x > 1.3) o.vx *= -1;
                    if (o.y < -.3 || o.y > 1.3) o.vy *= -1;
                    const g2 = ctx.createRadialGradient(o.x * W, o.y * H, 0, o.x * W, o.y * H, o.r * W);
                    g2.addColorStop(0, `hsla(${o.hue},80%,55%,${o.a})`);
                    g2.addColorStop(1, 'transparent');
                    ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H);
                });
                // Perspective grid
                const vx = W / 2, vy = H * .42;
                // Horizontal lines (fade toward top)
                for (let i = 0; i <= 20; i++) {
                    const fy = i / 20, y = vy + (H - vy) * fy;
                    const a = (fy * .08);
                    if (a < .004) continue;
                    ctx.strokeStyle = `rgba(75,94,252,${a})`; ctx.lineWidth = .6;
                    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
                }
                // Vertical lines (converge to vanishing point)
                for (let i = 0; i <= 24; i++) {
                    const fx = i / 24, bx = fx * W;
                    const a = .012 + .025 * (1 - Math.abs(fx - .5) * 2);
                    ctx.strokeStyle = `rgba(123,94,251,${a})`; ctx.lineWidth = .5;
                    ctx.beginPath();
                    ctx.moveTo(vx + (bx - vx) * .05, vy);
                    ctx.lineTo(bx, H);
                    ctx.stroke();
                }
                // Star field
                if (!cv._stars) {
                    cv._stars = Array.from({ length: 180 }, () => ({
                        x: Math.random(), y: Math.random(),
                        r: .4 + Math.random() * .8,
                        a: .2 + Math.random() * .6,
                        ph: Math.random() * Math.PI * 2
                    }));
                }
                cv._stars.forEach(s => {
                    // Very subtle natural shimmer — only ±12% brightness, slow
                    const blink = s.a * .88 + s.a * .12 * Math.sin(t * 0.4 + s.ph);
                    ctx.fillStyle = `rgba(255,255,255,${blink})`;
                    ctx.beginPath(); ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2); ctx.fill();
                });

                // Shooting Stars Effect
                if (Math.random() < 0.015) { // occasional shooting star
                    shootingStars.push({
                        x: Math.random() * W, y: -50,
                        vx: -15 - (Math.random() * 15), vy: 15 + (Math.random() * 15), // steep diagonal
                        l: 80 + Math.random() * 150, // tail length
                        life: 1
                    });
                }
                for (let i = shootingStars.length - 1; i >= 0; i--) {
                    let s = shootingStars[i];
                    s.x += s.vx; s.y += s.vy; s.life -= 0.02;
                    if (s.life <= 0 || s.y > H) { shootingStars.splice(i, 1); continue; }

                    const grad = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * (s.l / 20), s.y - s.vy * (s.l / 20));
                    grad.addColorStop(0, `rgba(255,255,255,${s.life})`);
                    grad.addColorStop(1, 'rgba(123,94,251,0)');
                    ctx.strokeStyle = grad;
                    ctx.lineWidth = 1.5;
                    ctx.beginPath();
                    ctx.moveTo(s.x, s.y);
                    ctx.lineTo(s.x - s.vx * (s.l / 20), s.y - s.vy * (s.l / 20));
                    ctx.stroke();
                }
            })();
        })();

// ─────────────────────────────────────────
        // CURSOR
        // ─────────────────────────────────────────
        const cur = document.querySelector('.cursor');
        const curD = document.querySelector('.cursor-dot');
        let mx = 0, my = 0;
        window.addEventListener('mousemove', e => {
            mx = e.clientX; my = e.clientY;
            cur.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%)`;
            curD.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%)`;
        });
        document.querySelectorAll('a,.service-card,.case-item').forEach(el => {
            el.addEventListener('mouseenter', () => { cur.style.width = '38px'; cur.style.height = '38px'; });
            el.addEventListener('mouseleave', () => { cur.style.width = '20px'; cur.style.height = '20px'; });
        });

        // ─────────────────────────────────────────
        // THREE.JS SETUP
        // ─────────────────────────────────────────
        const N = 6000;
        const wrap = document.getElementById('canvas-wrap');

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
        camera.position.set(3, 0, 9);   // starts on RIGHT side (hero text is on left)

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
        renderer.setSize(window.innerWidth, window.innerHeight);
        wrap.appendChild(renderer.domElement);

        window.addEventListener('resize', () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        });

        // ─────────────────────────────────────────
        // SHAPE GENERATORS
        // ─────────────────────────────────────────
        function sphere(n) {
            const a = new Float32Array(n * 3);
            for (let i = 0; i < n; i++) {
                const u = Math.random() * Math.PI * 2, v = Math.acos(2 * Math.random() - 1);
                const r = 2.2 * (Math.random() > .15 ? 1 : Math.random());  // tighter radius
                a[i * 3] = r * Math.sin(v) * Math.cos(u);
                a[i * 3 + 1] = r * Math.sin(v) * Math.sin(u);
                a[i * 3 + 2] = r * Math.cos(v);
            }
            return a;
        }
        function cube(n) {
            const a = new Float32Array(n * 3);
            for (let i = 0; i < n; i++) {
                const f = Math.floor(Math.random() * 6), u = (Math.random() - .5) * 4, v = (Math.random() - .5) * 4, d = 2;
                let x, y, z;
                switch (f) { case 0: x = d; y = u; z = v; break; case 1: x = -d; y = u; z = v; break; case 2: x = u; y = d; z = v; break; case 3: x = u; y = -d; z = v; break; case 4: x = u; y = v; z = d; break; default: x = u; y = v; z = -d; }
                a[i * 3] = x + (Math.random() - .5) * .18; a[i * 3 + 1] = y + (Math.random() - .5) * .18; a[i * 3 + 2] = z + (Math.random() - .5) * .18;
            }
            return a;
        }
        function codeText(n) {
            const cv = document.createElement('canvas'); cv.width = cv.height = 400;
            const ct = cv.getContext('2d');
            ct.font = 'bold 200px Courier New'; ct.textAlign = 'center'; ct.textBaseline = 'middle'; ct.fillStyle = '#fff';
            ct.fillText('</>', 200, 200);
            const d = ct.getImageData(0, 0, 400, 400).data, pts = [];
            for (let i = 0; i < d.length; i += 4)if (d[i] > 80) { const idx = i / 4; pts.push({ x: (idx % 400) - 200, y: -(Math.floor(idx / 400) - 200) }); }
            const a = new Float32Array(n * 3);
            for (let i = 0; i < n; i++) {
                const p = pts[Math.floor(Math.random() * pts.length)] || { x: 0, y: 0 };
                a[i * 3] = p.x * .015 + (Math.random() - .5) * .08; a[i * 3 + 1] = p.y * .015 + (Math.random() - .5) * .08; a[i * 3 + 2] = (Math.random() - .5) * .4;
            }
            return a;
        }
        function dna(n) {
            const a = new Float32Array(n * 3);
            for (let i = 0; i < n; i++) {
                const t = (i / n) * Math.PI * 7, r = 1.15, y = (i / n) * 7.5 - 3.75;
                const s = Math.random() > .8;
                if (s) { const lk = Math.random(), si = Math.random() > .5 ? 1 : -1; a[i * 3] = Math.sin(t) * r * si * lk + (Math.random() - .5) * .1; a[i * 3 + 1] = y; a[i * 3 + 2] = Math.cos(t) * r * si * lk + (Math.random() - .5) * .1; }
                else { const si = Math.random() > .5 ? 0 : Math.PI; a[i * 3] = Math.sin(t + si) * r + (Math.random() - .5) * .18; a[i * 3 + 1] = y + (Math.random() - .5) * .18; a[i * 3 + 2] = Math.cos(t + si) * r + (Math.random() - .5) * .18; }
            }
            return a;
        }
        function neuralNet(n) {
            // 4-layer neural network: 4 → 5 → 5 → 3 nodes
            const lp = (a, b, t) => a + (b - a) * t;
            const layers = [
                { x: -3.0, nodes: [-2.1, -0.7, 0.7, 2.1] },
                { x: -1.0, nodes: [-2.8, -1.4, 0.0, 1.4, 2.8] },
                { x:  1.0, nodes: [-2.8, -1.4, 0.0, 1.4, 2.8] },
                { x:  3.0, nodes: [-1.4, 0.0, 1.4] }
            ];

            // Build all connections between adjacent layers
            const connections = [];
            for (let li = 0; li < layers.length - 1; li++) {
                const lA = layers[li], lB = layers[li + 1];
                for (const ay of lA.nodes) {
                    for (const by of lB.nodes) {
                        connections.push([lA.x, ay, lB.x, by]);
                    }
                }
            }

            // Build all node positions
            const nodes = [];
            for (const l of layers) for (const ny of l.nodes) nodes.push([l.x, ny]);

            const a = new Float32Array(n * 3);
            // 60% of particles on connections, 40% on nodes
            const connCount = Math.floor(n * 0.60);
            const nodeCount = n - connCount;

            for (let i = 0; i < connCount; i++) {
                const c = connections[Math.floor(Math.random() * connections.length)];
                const t = Math.random();
                a[i * 3]     = lp(c[0], c[2], t) + (Math.random() - .5) * .12;
                a[i * 3 + 1] = lp(c[1], c[3], t) + (Math.random() - .5) * .12;
                a[i * 3 + 2] = (Math.random() - .5) * .3;
            }
            for (let i = 0; i < nodeCount; i++) {
                const nd = nodes[Math.floor(Math.random() * nodes.length)];
                const angle = Math.random() * Math.PI * 2;
                const r = Math.random() * 0.22;
                a[(connCount + i) * 3]     = nd[0] + Math.cos(angle) * r;
                a[(connCount + i) * 3 + 1] = nd[1] + Math.sin(angle) * r;
                a[(connCount + i) * 3 + 2] = (Math.random() - .5) * .2;
            }
            return a;
        }
        function chart(n) {
            const a = new Float32Array(n * 3);
            const bars = [
                { x: -2.0, h: 1.0 },
                { x: -0.5, h: 2.0 },
                { x:  1.0, h: 3.5 },
                { x:  2.5, h: 5.0 }
            ];
            for (let i = 0; i < n; i++) {
                const type = Math.random();
                let x, y, z;
                if (type > 0.3) { // Bar
                    const b = bars[Math.floor(Math.random() * bars.length)];
                    x = b.x + (Math.random() - 0.5) * 0.8;
                    y = -2.5 + Math.random() * b.h;
                    z = (Math.random() - 0.5) * 0.8;
                } else { // Upward line
                    const t = Math.random();
                    x = -2.5 + t * 5.0;
                    y = -1.5 + t * 4.0 + (Math.random() - 0.5) * 0.2;
                    z = (Math.random() - 0.5) * 0.4;
                    if (t > 0.9) { x += (Math.random() - 0.5) * 0.5; y += (Math.random() - 0.5) * 0.5; }
                }
                a[i*3] = x; a[i*3+1] = y; a[i*3+2] = z;
            }
            return a;
        }
        function iotNetwork(n) {
            const a = new Float32Array(n * 3);
            const hubs = [];
            for (let i = 0; i < 20; i++) {
                const u = Math.random() * Math.PI * 2, v = Math.acos(2 * Math.random() - 1);
                hubs.push([2.2 * Math.sin(v) * Math.cos(u), 2.2 * Math.sin(v) * Math.sin(u), 2.2 * Math.cos(v)]);
            }
            for (let i = 0; i < n; i++) {
                if (Math.random() < 0.3) {
                    const h = hubs[Math.floor(Math.random() * hubs.length)];
                    a[i*3] = h[0] + (Math.random() - 0.5) * 0.4; a[i*3+1] = h[1] + (Math.random() - 0.5) * 0.4; a[i*3+2] = h[2] + (Math.random() - 0.5) * 0.4;
                } else {
                    const h1 = hubs[Math.floor(Math.random() * hubs.length)];
                    const h2 = hubs[Math.floor(Math.random() * hubs.length)];
                    const t = Math.random(), r = 2.2 + (Math.random() - 0.5) * 0.2;
                    let vx = h1[0]*t + h2[0]*(1-t), vy = h1[1]*t + h2[1]*(1-t), vz = h1[2]*t + h2[2]*(1-t);
                    const len = Math.sqrt(vx*vx + vy*vy + vz*vz) || 1;
                    a[i*3] = (vx/len)*r + (Math.random() - 0.5) * 0.1; a[i*3+1] = (vy/len)*r + (Math.random() - 0.5) * 0.1; a[i*3+2] = (vz/len)*r + (Math.random() - 0.5) * 0.1;
                }
            }
            return a;
        }
        function blob(n) {
            const a = new Float32Array(n * 3);
            for (let i = 0; i < n; i++) {
                const u = Math.random() * Math.PI * 2, v = Math.acos(2 * Math.random() - 1);
                const r = 1.6 + Math.sin(u * 4) * .45 + Math.cos(v * 3) * .45 + (Math.random() - .5) * .35;
                a[i * 3] = r * Math.sin(v) * Math.cos(u); a[i * 3 + 1] = r * Math.sin(v) * Math.sin(u); a[i * 3 + 2] = r * Math.cos(v);
            }
            return a;
        }

        // Hero (0), Product (1), Dev (2), GTM (3), Healthcare (4), AI (5), IoT (6)
        const SHAPES = [sphere(N), cube(N), codeText(N), chart(N), dna(N), neuralNet(N), iotNetwork(N)];

        // Pre-compute spherical blast positions for a wide area coverage
        const blastDir = new Float32Array(N * 3);
        for (let i = 0; i < N * 3; i += 3) {
            // Spread them widely across the screen, pushing them safely DEEP backwards (-z)
            // The camera is at z=9, so z between -15 and -45 guarantees they are tiny and distant.
            blastDir[i]   = (Math.random() - 0.5) * 60;
            blastDir[i + 1] = (Math.random() - 0.5) * 60;
            blastDir[i + 2] = -15.0 - Math.random() * 30.0;
        }

        // ─────────────────────────────────────────
        // POINTS OBJECT
        // ─────────────────────────────────────────
        const geo = new THREE.BufferGeometry();
        const pos = new Float32Array(SHAPES[0]);          // live positions
        const sz = new Float32Array(N);
        const rnd = new Float32Array(N);
        for (let i = 0; i < N; i++) { sz[i] = Math.random() * 2 + .5; rnd[i] = Math.random(); }
        geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        geo.setAttribute('size', new THREE.BufferAttribute(sz, 1));
        geo.setAttribute('aRnd', new THREE.BufferAttribute(rnd, 1));

        const mat = new THREE.ShaderMaterial({
            uniforms: {
                uTime: { value: 0 },
                uColor: { value: new THREE.Color(0xffffff) },
                uGlow: { value: new THREE.Color(0x7B5EFB) },
                uBlast: { value: 0 }   // 0=normal, 1=full blast
            },
            vertexShader: `
        uniform float uTime;
        attribute float size;
        attribute float aRnd;
        varying float vOp;
        void main(){
            vOp = .45 + .55*sin(uTime*1.8 + aRnd*9.);
            vec4 mv = modelViewMatrix * vec4(position,1.);
            gl_PointSize = size*(32./-mv.z);
            gl_Position  = projectionMatrix * mv;
        }`,
            fragmentShader: `
        uniform vec3 uColor;
        uniform vec3 uGlow;
        uniform float uBlast;
        varying float vOp;
        void main(){
            float d = length(gl_PointCoord-.5);
            if(d>.5) discard;
            
            // Keep the exact same elegant glow and core, even during blast
            float core = exp(-d*7.0);
            float glow = exp(-d*3.0)*0.5;
            
            // Keep the exact same beautiful purple/white base color
            vec3 col = mix(uGlow, uColor, core);
            
            // Dim the particles significantly during the blast so they don't look "too shining"
            float blastFade = mix(1.0, 0.35, uBlast);
            
            gl_FragColor = vec4(col, (core+glow) * vOp * blastFade);
        }`,
            transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
        });

        const pts = new THREE.Points(geo, mat);
        pts.scale.set(0.78, 0.78, 0.78); // Scaled up slightly as requested
        scene.add(pts);

        // ─────────────────────────────────────────
        // STATE
        // ─────────────────────────────────────────
        let morphTarget = 0;
        let morphSmooth = 0;
        // particles slide LEFT/RIGHT on the screen via mesh X position
        let ptsPosTarget = 2.8;   // hero: right side
        let ptsPosSmooth = 2.8;
        // blast state — driven by case-studies scroll
        let blastProgress = 0;    // 0 = normal, 1 = fully blasted
        let blastSmooth = 0;
        const mouse = new THREE.Vector2(-10, -10);
        const raycaster = new THREE.Raycaster();
        const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
        const hit = new THREE.Vector3();

        window.addEventListener('mousemove', e => {
            mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
            mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
        });

        let targetCardShape = -1;
        let scrollShapeTarget = 0;
        // Card hover → shape morph
        document.querySelectorAll('.service-card').forEach((card, i) => {
            card.addEventListener('mouseenter', () => { targetCardShape = i + 1; });
            card.addEventListener('mouseleave', () => { targetCardShape = -1; });
        });

        // ─────────────────────────────────────────
        // SCROLL → pin + horizontal + particle pan
        // ─────────────────────────────────────────
        gsap.registerPlugin(ScrollTrigger);

        const track = document.getElementById('services-track');

        // Horizontal scroll - precisely lands the LAST card's center on the panel's center
        const rightPanel = document.getElementById('services-right');
        const allCards = document.querySelectorAll('.service-card');
        const lastCard = allCards[allCards.length - 1];

        const getMaxX = () => {
            // How far left to pull the track so last card center = panel center
            const lastCardCenter = lastCard.offsetLeft + lastCard.offsetWidth / 2;
            const panelCenter = rightPanel.offsetWidth / 2;
            return -(lastCardCenter - panelCenter);
        };

        gsap.to(track, {
            x: getMaxX,
            ease: 'none',
            scrollTrigger: {
                trigger: '.services-section',
                start: 'top top',
                // 3× the actual X travel so each card gets plenty of dwell time
                end: () => '+=' + (Math.abs(getMaxX()) * 3),
                scrub: 0.8,
                pin: true,
                anticipatePin: 1,
                invalidateOnRefresh: true,
                onUpdate(self) {
                    ptsPosTarget = -4.5;

                    // Use scroll progress directly to determine which card is active.
                    // Divide the 0→1 range into equal segments, one per card.
                    const cards = document.querySelectorAll('.service-card');
                    const n = cards.length;
                    // Clamp to last segment at end so final card stays active
                    const idx = Math.min(Math.floor(self.progress * n), n - 1);

                    cards.forEach((c, i) => {
                        if (i === idx) {
                            c.classList.add('active');
                            targetCardShape = parseInt(c.dataset.shape || '0') + 1;
                        } else {
                            c.classList.remove('active');
                        }
                    });
                }
            }
        });

        // Approach from hero side
        ScrollTrigger.create({
            trigger: '.services-section',
            start: 'top bottom',
            end: 'top top',
            onUpdate(self) {
                ptsPosTarget = 3.2 - self.progress * 7.7;
                scrollShapeTarget = self.progress;
            },
            // When scrolling BACK to hero, reset card shape so sphere returns
            onLeaveBack() {
                targetCardShape = -1;
                scrollShapeTarget = 0;
            }
        });

        // ── SERVICES ENTRANCE ANIMATION ──
        // Header: starts large on the left side, sweeps to top right corner
        gsap.fromTo('.services-header',
            {
                opacity: 0,
                x: "-40vw",
                y: "30vh",
                scale: 1.4,
                transformOrigin: "left center"
            },
            {
                opacity: 1,
                x: 0,
                y: 0,
                scale: 1,
                duration: 1.4,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: '.services-section',
                    start: 'top 75%',
                    toggleActions: 'play none none none'
                }
            }
        );

        // Cards: staggered slide-up + fade-in
        gsap.to('.service-card', {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.75,
            ease: 'power3.out',
            stagger: 0.12,
            scrollTrigger: {
                trigger: '.services-section',
                start: 'top 65%',
                toggleActions: 'play none none none'
            }
        });

        // ── BLAST on Case Studies ──
        ScrollTrigger.create({
            trigger: '.case-studies',
            start: 'top 65%',
            end: 'bottom bottom',
            scrub: 1.2, // smoother scrub
            onUpdate(self) {
                blastProgress = self.progress;

                // As it blasts, shift particles back to dead center (0) so they fill the screen
                ptsPosTarget = lerp(-4.5, 0.0, blastProgress);
            }
        });



        // ─────────────────────────────────────────
        // ANIMATION LOOP
        // ─────────────────────────────────────────
        const clock = new THREE.Clock();

        function lerp(a, b, t) { return a + (b - a) * t; }
        function ease3(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
        function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

        (function animate() {
            requestAnimationFrame(animate);
            const t = clock.getElapsedTime();
            mat.uniforms.uTime.value = t;

            // Smooth blast progress
            blastSmooth = lerp(blastSmooth, blastProgress, 0.06);
            mat.uniforms.uBlast.value = blastSmooth;

            // Move MESH (particles) left/right on screen
            ptsPosSmooth = lerp(ptsPosSmooth, ptsPosTarget, 0.05);
            pts.position.x = ptsPosSmooth;

            // Camera stays fixed at origin — mouse parallax only
            camera.position.x = mouse.x * 0.3;
            camera.position.y = -mouse.y * 0.3;
            camera.lookAt(0, 0, 0);

            // Rotation stopped — particles hold their shape

            // Determine target shape based on user interaction vs scroll
            const activeTarget = (targetCardShape !== -1) ? targetCardShape : scrollShapeTarget;
            morphTarget = lerp(morphTarget, activeTarget, 0.08);

            // morph smoothing
            morphSmooth = lerp(morphSmooth, morphTarget, 0.07);
            const bi = Math.min(Math.floor(morphSmooth), SHAPES.length - 2);
            const ni = bi + 1;
            const lam = ease3(morphSmooth - bi);

            const shapeA = SHAPES[bi];
            const shapeB = SHAPES[ni];

            // raycaster mouse repulsion
            raycaster.setFromCamera(mouse, camera);
            let hx = 0, hy = 0;
            if (raycaster.ray.intersectPlane(plane, hit)) {
                const loHit = hit.clone().sub(pts.position).applyQuaternion(pts.quaternion.clone().invert());
                hx = loHit.x; hy = loHit.y;
            }

            const bl = easeOut(blastSmooth);  // eased blast weight (0→1)

            for (let i = 0; i < N * 3; i += 3) {
                const ax = shapeA[i], ay = shapeA[i + 1], az = shapeA[i + 2];
                const bx = shapeB[i], by = shapeB[i + 1], bz = shapeB[i + 2];
                let tx = ax + (bx - ax) * lam;
                let ty = ay + (by - ay) * lam;
                let tz = az + (bz - az) * lam;

                // ── PREMIUM BLAST: swirl toward galaxy position ──
                // use an S-curve on `bl` so the core holds together longer before blowing out
                const smBl = bl * bl * (3 - 2 * bl);

                tx = lerp(tx, blastDir[i], smBl);
                ty = lerp(ty, blastDir[i + 1], smBl);
                tz = lerp(tz, blastDir[i + 2], smBl);

                // Mouse vortex repulsion (swirl effect)
                if (bl < 0.2) {
                    const dx = pos[i] - hx;
                    const dy = pos[i + 1] - hy;
                    const dSq = dx * dx + dy * dy;
                    if (dSq < 2.5 && dSq > 0.0001) {
                        const force = (2.5 - dSq) * .15 * (1 - bl);
                        // By adding dy to tx, and subtracting dx from ty, we get a swirl/vortex
                        tx += (dx + dy * 1.5) * force;
                        ty += (dy - dx * 1.5) * force;
                    }
                }

                pos[i] = lerp(pos[i], tx, .1);
                pos[i + 1] = lerp(pos[i + 1], ty, .1);
                pos[i + 2] = lerp(pos[i + 2], tz, .1);
            }
            geo.attributes.position.needsUpdate = true;

            renderer.render(scene, camera);
        })();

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

document.addEventListener("DOMContentLoaded", () => {
            const forwardVid = document.getElementById("fcv-forward");
            const reverseVid = document.getElementById("fcv-reverse");
            
            if (forwardVid && reverseVid) {
                forwardVid.addEventListener("ended", () => {
                    forwardVid.classList.remove("fcv-vid-visible");
                    forwardVid.classList.add("fcv-vid-hidden");
                    reverseVid.classList.remove("fcv-vid-hidden");
                    reverseVid.classList.add("fcv-vid-visible");
                    reverseVid.currentTime = 0;
                    reverseVid.play().catch(e => console.error(e));
                });

                reverseVid.addEventListener("ended", () => {
                    reverseVid.classList.remove("fcv-vid-visible");
                    reverseVid.classList.add("fcv-vid-hidden");
                    forwardVid.classList.remove("fcv-vid-hidden");
                    forwardVid.classList.add("fcv-vid-visible");
                    forwardVid.currentTime = 0;
                    forwardVid.play().catch(e => console.error(e));
                });
            }
        });

