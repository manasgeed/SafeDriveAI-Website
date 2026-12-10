document.addEventListener('DOMContentLoaded', () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isDesktopMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches && window.innerWidth > 768;

    const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

    // -----------------------------------------
    // 1. Cyber-AI Boot Sequence (Guaranteed Fast Dismissal)
    // -----------------------------------------
    const bootScreen = document.getElementById('bootScreen');
    const bootText = document.getElementById('bootText');
    const bootBarFill = document.getElementById('bootBarFill');

    function hideBootScreen() {
        if (!bootScreen || bootScreen.classList.contains('is-hidden')) return;
        if (bootBarFill) bootBarFill.style.width = '100%';
        bootScreen.classList.add('is-hidden');
        setTimeout(() => {
            bootScreen.style.display = 'none';
        }, 480);
    }

    if (bootScreen && bootText) {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%';
        const targetLabel = 'INITIALIZING_SYSTEM...';
        let iter = 0;

        const scrambleTimer = setInterval(() => {
            bootText.textContent = targetLabel
                .split('')
                .map((_, idx) => (idx < iter ? targetLabel[idx] : chars[Math.floor(Math.random() * chars.length)]))
                .join('');

            const pct = Math.min(100, Math.round((iter / targetLabel.length) * 100));
            if (bootBarFill) bootBarFill.style.width = `${pct}%`;

            if (iter >= targetLabel.length) {
                clearInterval(scrambleTimer);
                setTimeout(hideBootScreen, 180);
            }
            iter += 1.4;
        }, 26);

        setTimeout(hideBootScreen, 1600);
    }

    // -----------------------------------------
    // 2. Custom Cursor (Desktop fine pointer only)
    // -----------------------------------------
    const cursor = document.querySelector('.custom-cursor');
    const cursorGlow = document.querySelector('.custom-cursor-glow');

    if (cursor && cursorGlow && isDesktopMouse) {
        let mouseX = -100;
        let mouseY = -100;
        let cursorX = -100;
        let cursorY = -100;
        let cursorActivated = false;

        document.addEventListener('touchstart', () => {
            cursorActivated = false;
            document.body.classList.remove('has-custom-cursor', 'cursor-visible');
        }, { passive: true });

        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            if (!cursorActivated) {
                cursorActivated = true;
                cursorX = mouseX;
                cursorY = mouseY;
                document.body.classList.add('has-custom-cursor', 'cursor-visible');
            }
        });

        document.addEventListener('mouseleave', () => {
            document.body.classList.remove('cursor-visible');
        });

        document.addEventListener('mouseenter', () => {
            if (cursorActivated) document.body.classList.add('cursor-visible');
        });

        document.querySelectorAll('a, button, .btn, .text-panel, .rail-dot').forEach((el) => {
            el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
            el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
        });

        function renderCursor() {
            if (cursorActivated) {
                cursorX += (mouseX - cursorX) * 0.24;
                cursorY += (mouseY - cursorY) * 0.24;
                cursor.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
                cursorGlow.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0) translate(-50%, -50%)`;
            }
            requestAnimationFrame(renderCursor);
        }
        requestAnimationFrame(renderCursor);
    }

    // -----------------------------------------
    // 3. Magnetic Buttons & 3D Card Tilt (Desktop Hover Only)
    // -----------------------------------------
    if (isDesktopMouse && typeof gsap !== 'undefined' && !prefersReducedMotion) {
        document.querySelectorAll('.btn-magnetic').forEach((btn) => {
            btn.addEventListener('mousemove', (e) => {
                const rect = btn.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;
                gsap.to(btn, { x: x * 0.3, y: y * 0.3, duration: 0.3, ease: 'power2.out' });
            });
            btn.addEventListener('mouseleave', () => {
                gsap.to(btn, { x: 0, y: 0, duration: 0.65, ease: 'elastic.out(1, 0.35)' });
            });
        });

        document.querySelectorAll('.text-panel').forEach((panel) => {
            panel.addEventListener('mousemove', (e) => {
                const rect = panel.getBoundingClientRect();
                const x = (e.clientX - rect.left) / rect.width - 0.5;
                const y = (e.clientY - rect.top) / rect.height - 0.5;
                gsap.to(panel, {
                    rotateX: y * -9,
                    rotateY: x * 9,
                    transformPerspective: 900,
                    duration: 0.3,
                    ease: 'power2.out'
                });
            });
            panel.addEventListener('mouseleave', () => {
                gsap.to(panel, {
                    rotateX: 0,
                    rotateY: 0,
                    duration: 0.55,
                    ease: 'elastic.out(1, 0.35)',
                    onComplete: () => gsap.set(panel, { clearProps: 'transform' })
                });
            });
        });

        // Initial Hero Stagger
        gsap.timeline()
            .from('.hero-badge', { y: 16, opacity: 0, duration: 0.6, ease: 'power3.out' })
            .from('.hero-title .word', { y: 30, opacity: 0, duration: 0.75, stagger: 0.09, ease: 'power3.out' }, '-=0.35')
            .from('.hero-subtitle', { y: 16, opacity: 0, duration: 0.65, ease: 'power3.out' }, '-=0.45')
            .from('.hero-actions', { y: 14, opacity: 0, duration: 0.55, ease: 'power3.out' }, '-=0.45')
            .from('.scroll-indicator', { y: 10, opacity: 0, duration: 0.45 }, '-=0.35');
    }

    // -----------------------------------------
    // 4. Off-Main-Thread ImageBitmap LRU Cache + Priority Loader
    // -----------------------------------------
    const scrubSections = Array.from(document.querySelectorAll('.scrub-section'));
    const featureOrder = scrubSections.map((s) => s.getAttribute('data-feature'));
    const featureTitles = scrubSections.map((s) => s.getAttribute('data-title'));

    const stageCanvas = document.getElementById('stageCanvas');
    const stageCtx = stageCanvas ? stageCanvas.getContext('2d', { alpha: false }) : null;
    const cinemaStage = document.getElementById('cinemaStage');

    const TARGET_W = window.innerWidth <= 768 ? 854 : 1280;
    const TARGET_H = window.innerWidth <= 768 ? 480 : 720;
    if (stageCanvas) {
        stageCanvas.width = TARGET_W;
        stageCanvas.height = TARGET_H;
    }

    const MAX_LRU_BITMAPS = window.innerWidth <= 768 ? 190 : 380;
    const pinnedFirstFrames = new Map(); // feature -> ImageBitmap | HTMLImageElement (never evicted)
    const bitmapCache = new Map();       // `${feature}:${idx}` -> ImageBitmap | HTMLImageElement
    const pendingJobs = new Map();       // key -> { feature, idx, priority }
    const inFlightKeys = new Set();
    let activeLoads = 0;
    const MAX_CONCURRENT_LOADS = 6;
    let activeFocusFeatureIdx = 0;

    function getCachedFrame(feature, idx) {
        if (idx === 0 && pinnedFirstFrames.has(feature)) {
            return pinnedFirstFrames.get(feature);
        }
        const key = `${feature}:${idx}`;
        if (bitmapCache.has(key)) {
            const val = bitmapCache.get(key);
            // Refresh LRU order
            bitmapCache.delete(key);
            bitmapCache.set(key, val);
            return val;
        }
        return null;
    }

    function storeDecodedFrame(feature, idx, drawable) {
        if (idx === 0) {
            pinnedFirstFrames.set(feature, drawable);
            return;
        }
        const key = `${feature}:${idx}`;
        if (bitmapCache.has(key)) {
            bitmapCache.delete(key);
        }
        bitmapCache.set(key, drawable);

        while (bitmapCache.size > MAX_LRU_BITMAPS) {
            const oldestKey = bitmapCache.keys().next().value;
            const oldestVal = bitmapCache.get(oldestKey);
            bitmapCache.delete(oldestKey);
            if (oldestVal && typeof oldestVal.close === 'function') {
                try { oldestVal.close(); } catch (_) {}
            }
        }
    }

    function decodeCroppedFrame(img) {
        if (typeof createImageBitmap === 'function') {
            try {
                // Crop 48px on left cleanly to remove baked-in Feedback badge while preserving top/red borders
                const sx = 48;
                const sw = Math.max(1, img.naturalWidth - sx);
                const sh = Math.min(img.naturalHeight, Math.round((sw * 9) / 16));
                return createImageBitmap(img, sx, 0, sw, sh, {
                    resizeWidth: TARGET_W,
                    resizeHeight: TARGET_H,
                    resizeQuality: 'medium'
                });
            } catch (_) {
                return Promise.resolve(img);
            }
        }
        return Promise.resolve(img);
    }

    function pumpLoaderQueue() {
        while (activeLoads < MAX_CONCURRENT_LOADS && pendingJobs.size > 0) {
            // Pick highest-priority job closest to currently viewed module
            let bestKey = null;
            let bestScore = Infinity;
            for (const [key, job] of pendingJobs) {
                const featIdx = featureOrder.indexOf(job.feature);
                const dist = Math.abs(featIdx - activeFocusFeatureIdx);
                // Prioritize current & adjacent modules; within same module load keyframes (step 4) before intermediates
                const isKeyframe = job.idx % 4 === 0 ? 0 : 0.4;
                const score = dist * 10 + isKeyframe + job.idx * 0.001;
                if (score < bestScore) {
                    bestScore = score;
                    bestKey = key;
                }
            }
            if (!bestKey) break;

            const job = pendingJobs.get(bestKey);
            pendingJobs.delete(bestKey);
            if (getCachedFrame(job.feature, job.idx) || inFlightKeys.has(bestKey)) continue;

            inFlightKeys.add(bestKey);
            activeLoads++;

            const img = new Image();
            const frameNum = String(job.idx + 1).padStart(4, '0');
            const finish = () => {
                inFlightKeys.delete(bestKey);
                activeLoads--;
                pumpLoaderQueue();
            };

            img.onload = () => {
                decodeCroppedFrame(img)
                    .then((drawable) => {
                        storeDecodedFrame(job.feature, job.idx, drawable);
                    })
                    .catch(() => {
                        storeDecodedFrame(job.feature, job.idx, img);
                    })
                    .finally(finish);
            };
            img.onerror = finish;
            img.src = `frames/${job.feature}/frame_${frameNum}.jpg`;
        }
    }

    function queueFeatureSequence(feature) {
        if (typeof frameConfig === 'undefined' || !frameConfig[feature]) return;
        const total = frameConfig[feature];
        for (let i = 0; i < total; i++) {
            const key = `${feature}:${i}`;
            if (!getCachedFrame(feature, i) && !inFlightKeys.has(key) && !pendingJobs.has(key)) {
                pendingJobs.set(key, { feature, idx: i });
            }
        }
        pumpLoaderQueue();
    }

    // Immediately load Frame 0001 of every module + full first two modules
    if (typeof frameConfig !== 'undefined') {
        featureOrder.forEach((feature) => {
            if (feature && frameConfig[feature]) {
                pendingJobs.set(`${feature}:0`, { feature, idx: 0 });
            }
        });
        pumpLoaderQueue();
        if (featureOrder[0]) queueFeatureSequence(featureOrder[0]);
        if (featureOrder[1]) queueFeatureSequence(featureOrder[1]);
    }

    function ensureNeighborhoodLoaded(centerIdx) {
        activeFocusFeatureIdx = centerIdx;
        [centerIdx, centerIdx + 1, centerIdx - 1].forEach((idx) => {
            if (idx >= 0 && idx < featureOrder.length) {
                queueFeatureSequence(featureOrder[idx]);
            }
        });
    }

    // Find best already-decoded drawable for (feature, targetIdx) so canvas NEVER flashes blank
    function getBestDrawable(feature, targetIdx) {
        const exact = getCachedFrame(feature, targetIdx);
        if (exact) return exact;

        const total = (typeof frameConfig !== 'undefined' && frameConfig[feature]) || 152;
        for (let offset = 1; offset <= 32; offset++) {
            if (targetIdx - offset >= 0) {
                const prev = getCachedFrame(feature, targetIdx - offset);
                if (prev) return prev;
            }
            if (targetIdx + offset < total) {
                const next = getCachedFrame(feature, targetIdx + offset);
                if (next) return next;
            }
        }
        return pinnedFirstFrames.get(feature) || null;
    }

    function drawDrawable(drawable, alpha = 1) {
        if (!stageCtx || !stageCanvas || !drawable) return;
        stageCtx.save();
        stageCtx.globalAlpha = alpha;
        if (typeof HTMLImageElement !== 'undefined' && drawable instanceof HTMLImageElement) {
            const sx = 48;
            const sw = Math.max(1, drawable.naturalWidth - sx);
            const sh = Math.min(drawable.naturalHeight, Math.round((sw * 9) / 16));
            stageCtx.drawImage(drawable, sx, 0, sw, sh, 0, 0, stageCanvas.width, stageCanvas.height);
        } else {
            stageCtx.drawImage(drawable, 0, 0, stageCanvas.width, stageCanvas.height);
        }
        stageCtx.restore();
    }

    // -----------------------------------------
    // 5. Cached Layout Measurement (Zero Per-Frame Reflow)
    // -----------------------------------------
    const heroTrack = document.getElementById('hero');
    const heroContent = document.getElementById('heroContent');
    const heroAurora = document.getElementById('heroAurora');
    const heroMaskStage = document.getElementById('heroMaskStage');
    const heroWordmarkWrap = document.getElementById('heroWordmarkWrap');
    const heroEntrance = document.getElementById('heroEntrance');
    const footerSection = document.getElementById('footerSection');
    const globalHud = document.getElementById('globalHud');
    const hudModuleLabel = document.getElementById('hudModuleLabel');
    const hudFrameCounter = document.getElementById('hudFrameCounter');
    const progressBar = document.getElementById('progressBar');
    const railDots = Array.from(document.querySelectorAll('.rail-dot'));

    const sectionPanels = scrubSections.map((sec) => ({
        el: sec,
        panel: sec.querySelector('.text-panel'),
        numBg: sec.querySelector('.feature-num-bg')
    }));

    let layout = {
        winH: window.innerHeight,
        docH: document.documentElement.scrollHeight,
        maxDocScroll: 1,
        heroTop: 0,
        heroHeight: 1,
        footerTop: 0,
        sections: []
    };

    function docTop(el) {
        if (!el) return 0;
        return el.getBoundingClientRect().top + (window.scrollY || document.documentElement.scrollTop || 0);
    }

    function measureLayout() {
        const winH = window.innerHeight;
        const docH = document.documentElement.scrollHeight;
        const maxDocScroll = Math.max(1, docH - winH);
        const heroTop = docTop(heroTrack);
        const heroHeight = heroTrack ? heroTrack.offsetHeight : winH;
        const footerTop = footerSection ? docTop(footerSection) : maxDocScroll;

        const sections = scrubSections.map((sec, idx) => ({
            idx,
            top: docTop(sec),
            height: sec.offsetHeight,
            feature: featureOrder[idx],
            title: featureTitles[idx]
        }));

        layout = { winH, docH, maxDocScroll, heroTop, heroHeight, footerTop, sections };
    }

    measureLayout();
    window.addEventListener('resize', measureLayout);
    window.addEventListener('load', measureLayout);

    // Chapter Rail & Smooth Interruptible Anchor Navigation
    let navAnimId = null;

    function cancelNavScroll() {
        if (navAnimId !== null) {
            cancelAnimationFrame(navAnimId);
            navAnimId = null;
        }
    }

    window.addEventListener('wheel', cancelNavScroll, { passive: true });
    window.addEventListener('touchstart', cancelNavScroll, { passive: true });

    function scrollToChapter(selector) {
        const targetEl = document.querySelector(selector);
        if (!targetEl) return;
        measureLayout();
        let targetY = docTop(targetEl);
        if (targetEl.classList.contains('scrub-section')) {
            targetY = docTop(targetEl) + layout.winH * 0.08;
        }
        targetY = clamp(targetY, 0, layout.maxDocScroll);

        cancelNavScroll();
        const startY = window.scrollY || document.documentElement.scrollTop || 0;
        const dist = targetY - startY;
        const duration = Math.min(480, Math.max(220, Math.abs(dist) * 0.04));
        const startTime = performance.now();

        function stepScroll(now) {
            const elapsed = Math.max(0, now - startTime);
            const t = clamp(elapsed / duration, 0, 1);
            const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
            const nextY = startY + dist * eased;
            window.scrollTo(0, nextY);
            targetScrollY = nextY;
            smoothScrollY = nextY;
            renderScene(nextY, nextY);
            if (t < 1) {
                navAnimId = requestAnimationFrame(stepScroll);
            } else {
                navAnimId = null;
            }
        }
        navAnimId = requestAnimationFrame(stepScroll);
    }

    railDots.forEach((dot) => {
        dot.addEventListener('click', () => scrollToChapter(dot.getAttribute('data-target')));
    });

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener('click', (e) => {
            const href = anchor.getAttribute('href');
            if (!href || href === '#') return;
            e.preventDefault();
            scrollToChapter(href);
        });
    });

    // -----------------------------------------
    // 6. Unified 60FPS Bidirectional Scroll Renderer
    // -----------------------------------------
    let targetScrollY = window.scrollY || 0;
    let smoothScrollY = targetScrollY;
    let lastTickTime = performance.now();
    let lastDrawA = null;
    let lastDrawB = null;
    let lastBlendKey = '';
    let lastPreloadIdx = -1;

    window.addEventListener('scroll', () => {
        targetScrollY = window.scrollY || document.documentElement.scrollTop || 0;
        // If browser jumped directly (e.g. scrollTo / scrollbar drag / hash), catch up immediately
        if (navAnimId === null && Math.abs(targetScrollY - smoothScrollY) > 180) {
            smoothScrollY = targetScrollY - Math.sign(targetScrollY - smoothScrollY) * 180;
            renderScene(smoothScrollY, targetScrollY);
        }
    }, { passive: true });

    function tick(now) {
        const currentNow = now || performance.now();
        const dt = clamp((currentNow - lastTickTime) / 1000, 0.001, 0.05);
        lastTickTime = currentNow;

        // Always read live window.scrollY so targetScrollY can never drift behind browser scroll
        targetScrollY = window.scrollY || document.documentElement.scrollTop || 0;

        let diff = targetScrollY - smoothScrollY;
        if (Math.abs(diff) > 180) {
            smoothScrollY = targetScrollY - Math.sign(diff) * 180;
            diff = targetScrollY - smoothScrollY;
        }
        if (Math.abs(diff) > 0.5) {
            const factor = 1 - Math.exp(-22 * dt);
            smoothScrollY += diff * factor;
        } else {
            smoothScrollY = targetScrollY;
        }

        renderScene(smoothScrollY, targetScrollY);
        requestAnimationFrame(tick);
    }

    function renderScene(sy, liveY) {
        if (window.innerHeight !== layout.winH || document.documentElement.scrollHeight !== layout.docH) {
            measureLayout();
        }
        const { winH, maxDocScroll, heroHeight, footerTop, sections } = layout;

        // 1. Top Scroll Progress Bar
        if (progressBar) {
            progressBar.style.width = `${clamp((liveY / maxDocScroll) * 100, 0, 100)}%`;
        }

        // 2. Hero Sticky Sequence (0 -> heroHeight - winH)
        const heroPinSpan = Math.max(1, heroHeight - winH);
        const hp = clamp(sy / heroPinSpan, 0, 1);

        if (heroContent) {
            const contentOut = clamp(hp / 0.24, 0, 1);
            const contentOpacity = 1 - contentOut;
            heroContent.style.opacity = contentOpacity.toFixed(3);
            heroContent.style.transform = `translate3d(0, ${(-38 * contentOut).toFixed(1)}px, 0) scale(${(1 - 0.04 * contentOut).toFixed(4)})`;
            heroContent.style.pointerEvents = contentOpacity > 0.15 ? 'auto' : 'none';
        }

        if (heroMaskStage && heroWordmarkWrap) {
            let wordOpacity = 0;
            if (hp >= 0.22 && hp < 0.34) {
                wordOpacity = (hp - 0.22) / 0.12;
            } else if (hp >= 0.34 && hp <= 0.46) {
                wordOpacity = 1;
            } else if (hp > 0.46 && hp <= 0.60) {
                wordOpacity = 1 - (hp - 0.46) / 0.14;
            }
            const zoomT = clamp((hp - 0.22) / 0.38, 0, 1);
            // GPU-safe scale <= 3.1 (eliminates main-thread rasterization stall)
            const wordScale = 0.9 + Math.pow(zoomT, 1.8) * 2.2;
            heroMaskStage.style.opacity = clamp(wordOpacity, 0, 1).toFixed(3);
            heroWordmarkWrap.style.transform = `scale(${wordScale.toFixed(3)})`;
        }

        if (heroEntrance) {
            let entOpacity = 0;
            if (hp >= 0.54 && hp < 0.68) {
                entOpacity = (hp - 0.54) / 0.14;
            } else if (hp >= 0.68 && hp <= 0.84) {
                entOpacity = 1;
            } else if (hp > 0.84 && hp <= 0.96) {
                entOpacity = 1 - (hp - 0.84) / 0.12;
            }
            const entScale = 0.94 + clamp((hp - 0.54) / 0.42, 0, 1) * 0.08;
            heroEntrance.style.opacity = clamp(entOpacity, 0, 1).toFixed(3);
            heroEntrance.style.transform = `scale(${entScale.toFixed(3)})`;
        }

        if (heroAurora) {
            const auroraOpacity = 1 - clamp((hp - 0.45) / 0.45, 0, 1);
            heroAurora.style.opacity = auroraOpacity.toFixed(3);
        }

        // 3. Determine Active Module, Scrub Progress, and Crossfade Blend
        let stageAlpha = 0;
        let primaryIdx = 0;
        let primaryFrame = 0;
        let secondaryIdx = -1;
        let secondaryFrame = 0;
        let crossfadeBlend = 0;
        let hudActiveIdx = -1;

        const modulesStart = sections.length > 0 ? sections[0].top : heroHeight;

        if (sy < modulesStart) {
            // Inside Hero: smoothly bring up 01-drowsy Frame 0001 behind Manifesto & hold solid across unstick gap
            stageAlpha = clamp((hp - 0.28) / 0.52, 0, 1);
            primaryIdx = 0;
            primaryFrame = 0;
        } else if (sy < footerTop) {
            // Inside Modules: find owning section
            let currentSec = sections[sections.length - 1];
            for (let i = 0; i < sections.length; i++) {
                const s = sections[i];
                if (sy >= s.top && sy < s.top + s.height) {
                    currentSec = s;
                    break;
                }
            }

            primaryIdx = currentSec.idx;
            const localY = sy - currentSec.top;
            const scrubSpan = Math.max(1, currentSec.height - winH);
            const totalFramesA = (typeof frameConfig !== 'undefined' && frameConfig[currentSec.feature]) || 152;
            const fp = clamp(localY / scrubSpan, 0, 1);
            primaryFrame = Math.round(fp * (totalFramesA - 1));

            // Seamless crossfade to next module across the unstick transition zone (last winH of section)
            if (localY > scrubSpan && currentSec.idx < sections.length - 1) {
                crossfadeBlend = clamp((localY - scrubSpan) / winH, 0, 1);
                secondaryIdx = currentSec.idx + 1;
                secondaryFrame = 0;
            }

            // Dim smoothly right as Footer scrolls up over the bottom
            const footerOverlap = clamp((sy - (footerTop - winH * 0.9)) / (winH * 0.8), 0, 1);
            stageAlpha = 1 - footerOverlap;

            hudActiveIdx = crossfadeBlend >= 0.5 && secondaryIdx !== -1 ? secondaryIdx : primaryIdx;
        } else {
            stageAlpha = 0;
            hudActiveIdx = -1;
        }

        // Preload around current focus module
        const focusIdx = hudActiveIdx >= 0 ? hudActiveIdx : 0;
        if (focusIdx !== lastPreloadIdx) {
            lastPreloadIdx = focusIdx;
            ensureNeighborhoodLoaded(focusIdx);
        }

        // 4. Render Cinema Canvas (Only redraw when state or newly decoded bitmap warrants it)
        if (cinemaStage) {
            cinemaStage.style.opacity = stageAlpha.toFixed(3);
        }

        if (stageAlpha > 0.01 && stageCtx) {
            const featA = featureOrder[primaryIdx];
            const drawA = getBestDrawable(featA, primaryFrame);
            const featB = secondaryIdx >= 0 ? featureOrder[secondaryIdx] : null;
            const drawB = featB ? getBestDrawable(featB, secondaryFrame) : null;

            const blendKey = crossfadeBlend.toFixed(2);
            if (drawA !== lastDrawA || drawB !== lastDrawB || blendKey !== lastBlendKey) {
                lastDrawA = drawA;
                lastDrawB = drawB;
                lastBlendKey = blendKey;
                stageCtx.fillStyle = '#050508';
                stageCtx.fillRect(0, 0, stageCanvas.width, stageCanvas.height);
                if (drawA) drawDrawable(drawA, 1 - crossfadeBlend * 0.35);
                if (drawB && crossfadeBlend > 0.01) drawDrawable(drawB, crossfadeBlend);
            }
        }

        // 5. Update Global HUD & Telemetry
        if (globalHud) {
            const showHud = sy >= modulesStart - winH * 0.25 && sy < footerTop - winH * 0.45;
            globalHud.classList.toggle('visible', showHud);
        }

        if (hudActiveIdx >= 0) {
            const activeTitle = featureTitles[hudActiveIdx];
            if (hudModuleLabel && activeTitle && hudModuleLabel.textContent !== activeTitle) {
                hudModuleLabel.textContent = activeTitle;
            }
            const activeFeat = featureOrder[hudActiveIdx];
            const totalF = (typeof frameConfig !== 'undefined' && frameConfig[activeFeat]) || 152;
            const displayFrame = hudActiveIdx === primaryIdx ? primaryFrame + 1 : 1;
            if (hudFrameCounter) {
                hudFrameCounter.textContent = `FRAME ${String(displayFrame).padStart(3, '0')}/${totalF}`;
            }
        }

        // 6. Toggle Glass Cards Cleanly (strictly clear before leaving sticky zone)
        for (let i = 0; i < sectionPanels.length; i++) {
            const item = sectionPanels[i];
            const s = sections[i];
            if (!item.panel || !s) continue;
            const localY = sy - s.top;
            const scrubSpan = Math.max(1, s.height - winH);
            const isActive = localY >= -winH * 0.25 && localY <= scrubSpan - winH * 0.08;
            item.panel.classList.toggle('active', isActive);

            if (item.numBg && isActive) {
                const progress = clamp(localY / scrubSpan, 0, 1);
                item.numBg.style.transform = `translateY(${((progress - 0.5) * 26).toFixed(1)}px)`;
            }
        }

        // 7. Update Chapter Rail Active Dot
        let activeRailIdx = 0;
        if (sy >= footerTop - winH * 0.45) {
            activeRailIdx = railDots.length - 1;
        } else if (hudActiveIdx >= 0) {
            activeRailIdx = hudActiveIdx + 1;
        }
        railDots.forEach((dot, idx) => dot.classList.toggle('active', idx === activeRailIdx));
    }

    renderScene(smoothScrollY, targetScrollY);
    requestAnimationFrame(tick);
});
