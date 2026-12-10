document.addEventListener('DOMContentLoaded', () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isDesktopMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches && window.innerWidth > 768;

    // -----------------------------------------
    // 1. Cyber-AI Boot Sequence (Guaranteed Dismissal)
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
        }, 550);
    }

    if (bootScreen && bootText) {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%';
        const targetLabel = 'INITIALIZING_SYSTEM...';
        let iter = 0;

        const scrambleTimer = setInterval(() => {
            bootText.textContent = targetLabel
                .split('')
                .map((char, idx) => (idx < iter ? targetLabel[idx] : chars[Math.floor(Math.random() * chars.length)]))
                .join('');

            const pct = Math.min(100, Math.round((iter / targetLabel.length) * 100));
            if (bootBarFill) bootBarFill.style.width = `${pct}%`;

            if (iter >= targetLabel.length) {
                clearInterval(scrambleTimer);
                setTimeout(hideBootScreen, 220);
            }
            iter += 1.2; // ~0.65s snappy boot reveal
        }, 28);

        // Hard fail-safe even if timers/GSAP stall
        setTimeout(hideBootScreen, 1800);
    }

    // -----------------------------------------
    // 2. Custom Cursor (Hidden until mousemove)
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
                cursorX += (mouseX - cursorX) * 0.22;
                cursorY += (mouseY - cursorY) * 0.22;
                cursor.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
                cursorGlow.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0) translate(-50%, -50%)`;
            }
            requestAnimationFrame(renderCursor);
        }
        requestAnimationFrame(renderCursor);
    }

    // -----------------------------------------
    // 3. Magnetic Buttons (Pointer Fine Only)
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
    }

    // -----------------------------------------
    // 4. Smart Priority Canvas Scrubbing Engine
    // -----------------------------------------
    const scrubSections = Array.from(document.querySelectorAll('.scrub-section'));
    const loadedImages = {};   // feature -> Image[]
    const loadedCount = {};    // feature -> count of completed frames
    const queueSet = new Set(); // features already queued for full preload
    const loadQueue = [];
    let activeLoads = 0;
    const MAX_CONCURRENT_LOADS = 6;

    const sectionStates = new Map();
    const hudModuleLabel = document.getElementById('hudModuleLabel');
    const hudFrameCounter = document.getElementById('hudFrameCounter');
    const heroPreviewCanvas = document.getElementById('heroPreviewCanvas');
    const heroPreviewCtx = heroPreviewCanvas ? heroPreviewCanvas.getContext('2d', { alpha: false }) : null;

    // Crop 48px on left to cleanly eliminate baked-in Feedback pill while preserving top/red HUD edges
    function drawCleanFrame(ctx, canvas, img) {
        if (!ctx || !canvas || !img || !img.complete || img.naturalWidth === 0) return;

        const sx = 48;
        const sy = 0;
        const sw = img.naturalWidth - sx;
        const sh = Math.round((sw * 9) / 16); // Keep exact 16:9 (1872x1053)

        if (canvas.width !== sw || canvas.height !== sh) {
            canvas.width = sw;
            canvas.height = sh;
        }
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
    }

    function pumpQueue() {
        while (activeLoads < MAX_CONCURRENT_LOADS && loadQueue.length > 0) {
            const job = loadQueue.shift();
            if (!job || job.img.src) continue;
            activeLoads++;
            const onDone = () => {
                activeLoads--;
                if (job.onReady) job.onReady();
                pumpQueue();
            };
            job.img.onload = onDone;
            job.img.onerror = onDone;
            job.img.src = job.src;
        }
    }

    function enqueueFeatureFrames(feature, priorityFront = false) {
        if (typeof frameConfig === 'undefined' || queueSet.has(feature)) return;
        const totalFrames = frameConfig[feature];
        if (!totalFrames) return;
        queueSet.add(feature);

        const images = loadedImages[feature];
        const jobs = [];
        // Load frame 1 was already kicked off; enqueue remaining frames evenly (keyframes first, then fill)
        for (let i = 2; i <= totalFrames; i++) {
            const frameNum = String(i).padStart(4, '0');
            jobs.push({
                img: images[i - 1],
                src: `frames/${feature}/frame_${frameNum}.jpg`,
                onReady: () => {
                    loadedCount[feature] = (loadedCount[feature] || 1) + 1;
                }
            });
        }

        if (priorityFront) {
            loadQueue.unshift(...jobs);
        } else {
            loadQueue.push(...jobs);
        }
        pumpQueue();
    }

    // Initialize every section canvas and immediately fetch Frame 1 of every section
    scrubSections.forEach((section, idx) => {
        const canvas = section.querySelector('.scrub-canvas');
        const feature = canvas ? canvas.getAttribute('data-feature') : null;
        const ctx = canvas ? canvas.getContext('2d', { alpha: false }) : null;
        const textPanel = section.querySelector('.text-panel');
        const featureNum = section.querySelector('.feature-num-bg');
        const placeholder = canvas ? canvas.nextElementSibling : null;

        sectionStates.set(section, {
            index: idx,
            feature,
            canvas,
            ctx,
            textPanel,
            featureNum,
            current: 0,
            target: 0,
            lastDrawnFrame: -1
        });

        if (feature && typeof frameConfig !== 'undefined' && frameConfig[feature]) {
            const total = frameConfig[feature];
            const arr = new Array(total);
            for (let i = 0; i < total; i++) {
                arr[i] = new Image();
            }
            loadedImages[feature] = arr;
            loadedCount[feature] = 0;

            // Immediately load Frame 0001 so no section EVER opens black
            const firstImg = arr[0];
            firstImg.onload = () => {
                loadedCount[feature] = (loadedCount[feature] || 0) + 1;
                if (placeholder && placeholder.classList.contains('video-placeholder')) {
                    placeholder.style.display = 'none';
                }
                const st = sectionStates.get(section);
                if (st && st.lastDrawnFrame === -1) {
                    drawCleanFrame(ctx, canvas, firstImg);
                    st.lastDrawnFrame = 0;
                }
                if (feature === '01-drowsy' && heroPreviewCtx) {
                    drawCleanFrame(heroPreviewCtx, heroPreviewCanvas, firstImg);
                }
            };
            firstImg.src = `frames/${feature}/frame_0001.jpg`;
        }
    });

    // Prioritize first two modules right away, lazy-queue others as user approaches
    enqueueFeatureFrames('01-drowsy', true);
    enqueueFeatureFrames('02-yawn', false);

    if ('IntersectionObserver' in window) {
        const preloadObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    const st = sectionStates.get(entry.target);
                    if (!st) return;
                    enqueueFeatureFrames(st.feature, true);
                    const nextSection = scrubSections[st.index + 1];
                    if (nextSection) {
                        const nextSt = sectionStates.get(nextSection);
                        if (nextSt) enqueueFeatureFrames(nextSt.feature, false);
                    }
                });
            },
            { rootMargin: '2200px 0px' }
        );
        scrubSections.forEach((sec) => preloadObserver.observe(sec));
    } else {
        scrubSections.forEach((sec) => {
            const st = sectionStates.get(sec);
            if (st) enqueueFeatureFrames(st.feature, false);
        });
    }

    // -----------------------------------------
    // 5. Chapter Rail & Global Progress Tracking
    // -----------------------------------------
    const progressBar = document.querySelector('.progress-bar');
    const railDots = Array.from(document.querySelectorAll('.rail-dot'));
    const allChapters = [
        document.getElementById('hero'),
        ...scrubSections,
        document.getElementById('footerSection')
    ].filter(Boolean);

    function scrollToChapter(selector) {
        const targetEl = document.querySelector(selector);
        if (!targetEl) return;
        const rect = targetEl.getBoundingClientRect();
        const absTop = rect.top + (window.scrollY || document.documentElement.scrollTop);
        // Land past the crossfade overlap on scrub-sections so the module is at full opacity
        const offset = targetEl.classList.contains('scrub-section') && targetEl.previousElementSibling
            ? window.innerHeight * 0.75
            : 0;
        window.scrollTo({ top: absTop + offset, behavior: 'smooth' });
    }

    railDots.forEach((dot) => {
        dot.addEventListener('click', () => {
            scrollToChapter(dot.getAttribute('data-target'));
        });
    });

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener('click', (e) => {
            const href = anchor.getAttribute('href');
            if (!href || href === '#') return;
            e.preventDefault();
            scrollToChapter(href);
        });
    });

    function updateProgressAndRail() {
        const winScroll = window.scrollY || document.documentElement.scrollTop;
        const maxDocScroll = document.documentElement.scrollHeight - window.innerHeight;
        if (progressBar && maxDocScroll > 0) {
            const pct = Math.max(0, Math.min(100, (winScroll / maxDocScroll) * 100));
            progressBar.style.width = `${pct}%`;
        }

        let activeIdx = 0;
        allChapters.forEach((sec, idx) => {
            const rect = sec.getBoundingClientRect();
            const isOverlappingModule = sec.classList.contains('scrub-section') && idx > 1;
            const triggerY = isOverlappingModule ? -window.innerHeight * 0.1 : window.innerHeight * 0.35;
            if (rect.top <= triggerY && rect.bottom >= window.innerHeight * 0.25) {
                activeIdx = idx;
            }
        });

        railDots.forEach((dot, idx) => {
            dot.classList.toggle('active', idx === activeIdx);
        });
    }

    window.addEventListener('scroll', updateProgressAndRail, { passive: true });
    updateProgressAndRail();

    // -----------------------------------------
    // 6. GSAP GTA-Style Choreography
    // -----------------------------------------
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);

        // Initial Hero Entrance (staggered)
        if (!prefersReducedMotion) {
            gsap.timeline()
                .from('.hero-badge', { y: 18, opacity: 0, duration: 0.65, ease: 'power3.out' })
                .from('.hero-title .word', { y: 36, opacity: 0, duration: 0.85, stagger: 0.1, ease: 'power3.out' }, '-=0.4')
                .from('.hero-subtitle', { y: 18, opacity: 0, duration: 0.75, ease: 'power3.out' }, '-=0.5')
                .from('.hero-actions', { y: 16, opacity: 0, duration: 0.65, ease: 'power3.out' }, '-=0.5')
                .from('.scroll-indicator', { y: 12, opacity: 0, duration: 0.5 }, '-=0.4');
        }

        // GTA 6 Sequence: Hero Copy Exit -> Wordmark Portal Zoom -> Radial Manifesto -> Section 01
        const heroPortalScale = window.innerWidth <= 768 ? 14 : 22;
        const tlHero = gsap.timeline({
            scrollTrigger: {
                trigger: '#hero',
                start: 'top top',
                end: '+=190%',
                scrub: 1.2,
                pin: true,
                anticipatePin: 1
            }
        });

        tlHero
            // 1. Fade out initial hero copy cleanly BEFORE wordmark enters (zero collision)
            .to('#heroContent', { y: -45, opacity: 0, scale: 0.96, duration: 0.22, ease: 'power2.in' })
            // 2. Reveal portal preview & SafeDriveAI wordmark strictly AFTER heroContent is gone
            .to('#heroPortalScene', { opacity: 1, duration: 0.24, ease: 'power1.out' }, 0.25)
            .fromTo('#heroMaskStage', { opacity: 0 }, { opacity: 1, duration: 0.18, ease: 'power2.out' }, 0.27)
            .fromTo('#heroWordmarkWrap', { scale: 0.88 }, { scale: 1.05, duration: 0.2, ease: 'power1.out' }, 0.27)
            // 3. Portal Zoom through the logo while gracefully fading before edges clip
            .to('#heroWordmarkWrap', { scale: heroPortalScale, opacity: 0, duration: 0.32, ease: 'power2.in' }, 0.46)
            .to('#heroMaskStage', { opacity: 0, duration: 0.16 }, 0.62)
            // 4. GTA-style Radial Wipe Reveal of System Manifesto
            .to('#heroEntrance', {
                opacity: 1,
                maskImage: 'radial-gradient(circle at 50% 50%, black 65%, transparent 100%)',
                webkitMaskImage: 'radial-gradient(circle at 50% 50%, black 65%, transparent 100%)',
                duration: 0.24,
                ease: 'power2.out'
            }, 0.62)
            // 5. Fade Manifesto gently as Section 01 takes over
            .to('#heroEntrance', { opacity: 0, scale: 1.04, duration: 0.16, ease: 'power1.in' }, 0.86)
            .to('#heroPortalScene', { opacity: 0, duration: 0.15 }, 0.88);

        // Global HUD visibility across modules only
        if (scrubSections.length > 0) {
            ScrollTrigger.create({
                trigger: scrubSections[0],
                start: 'top 35%',
                endTrigger: scrubSections[scrubSections.length - 1],
                end: 'bottom 45%',
                onEnter: () => gsap.to('#globalHud', { opacity: 1, duration: 0.4 }),
                onLeave: () => gsap.to('#globalHud', { opacity: 0, duration: 0.4 }),
                onEnterBack: () => gsap.to('#globalHud', { opacity: 1, duration: 0.4 }),
                onLeaveBack: () => gsap.to('#globalHud', { opacity: 0, duration: 0.4 })
            });
        }

        // Smooth Full-Screen Crossfade Between Overlapping Feature Sections (Zero horizontal seam)
        scrubSections.forEach((section, index) => {
            const nextSection = scrubSections[index + 1];
            if (!nextSection) return;

            const currentVisual = section.querySelector('.visual-panel');
            const nextVisual = nextSection.querySelector('.visual-panel');

            if (currentVisual) {
                gsap.to(currentVisual, {
                    scale: 0.96,
                    opacity: 0.2,
                    ease: 'none',
                    scrollTrigger: {
                        trigger: nextSection,
                        start: 'top top',
                        end: '+=65%',
                        scrub: true
                    }
                });
            }

            if (nextVisual) {
                gsap.set(nextVisual, { scale: 1.04, opacity: 0 });
                gsap.to(nextVisual, {
                    scale: 1,
                    opacity: 1,
                    ease: 'none',
                    scrollTrigger: {
                        trigger: nextSection,
                        start: 'top top',
                        end: '+=65%',
                        scrub: true
                    }
                });
            }
        });

        // 3D Tilt on Text Panels (Desktop Fine Pointer)
        if (isDesktopMouse && !prefersReducedMotion) {
            scrubSections.forEach((section) => {
                const textPanel = section.querySelector('.text-panel');
                if (!textPanel) return;

                textPanel.addEventListener('mousemove', (e) => {
                    const rect = textPanel.getBoundingClientRect();
                    const x = (e.clientX - rect.left) / rect.width - 0.5;
                    const y = (e.clientY - rect.top) / rect.height - 0.5;
                    gsap.to(textPanel, {
                        rotateX: y * -10,
                        rotateY: x * 10,
                        transformPerspective: 900,
                        duration: 0.35,
                        ease: 'power2.out'
                    });
                });

                textPanel.addEventListener('mouseleave', () => {
                    gsap.to(textPanel, {
                        rotateX: 0,
                        rotateY: 0,
                        duration: 0.6,
                        ease: 'elastic.out(1, 0.35)',
                        onComplete: () => gsap.set(textPanel, { clearProps: 'transform' })
                    });
                });
            });
        }

        // Centered GTA-Style Footer Reveal (Never overlaps navbar or terminal text)
        const footer = document.getElementById('footerSection');
        if (footer) {
            gsap.set(['.footer-eyebrow', '.footer-logo', '.terminal-text', '.footer-specs', '.footer-actions'], {
                opacity: 0,
                y: 28
            });
            gsap.set('.footer-glow-bg', { scale: 0.55, opacity: 0 });

            gsap.timeline({
                scrollTrigger: {
                    trigger: footer,
                    start: 'top 72%',
                    end: 'top 15%',
                    scrub: 1
                }
            })
                .to('.footer-glow-bg', { scale: 1.15, opacity: 1, duration: 0.7, ease: 'power2.out' })
                .to('.footer-eyebrow', { opacity: 1, y: 0, duration: 0.35 }, 0.05)
                .to('.footer-logo', { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: 'power2.out' }, 0.15)
                .to('.terminal-text', { opacity: 1, y: 0, duration: 0.35 }, 0.28)
                .to('.footer-specs', { opacity: 1, y: 0, duration: 0.35 }, 0.38)
                .to('.footer-actions', { opacity: 1, y: 0, duration: 0.4 }, 0.45);
        }
    }

    // -----------------------------------------
    // 7. Continuous Momentum Frame Scrubbing Loop
    // -----------------------------------------
    let windowHeight = window.innerHeight;
    window.addEventListener('resize', () => {
        windowHeight = window.innerHeight;
    });

    function renderLoop() {
        for (let i = 0; i < scrubSections.length; i++) {
            const section = scrubSections[i];
            const rect = section.getBoundingClientRect();
            const st = sectionStates.get(section);
            if (!st) continue;

            const isVisible = rect.top <= windowHeight && rect.bottom >= 0;

            if (isVisible) {
                const scrollPixels = -rect.top;
                const maxScroll = Math.max(1, rect.height - windowHeight);
                const targetProgress = Math.max(0, Math.min(1, scrollPixels / maxScroll));
                st.target = targetProgress;

                // Update HUD Telemetry label only after crossfade begins taking over viewport
                const hudTriggerTop = i === 0 ? windowHeight * 0.25 : -windowHeight * 0.1;
                if (rect.top <= hudTriggerTop && rect.bottom >= windowHeight * 0.3) {
                    const title = section.getAttribute('data-title');
                    if (hudModuleLabel && title && hudModuleLabel.textContent !== title) {
                        hudModuleLabel.textContent = title;
                    }
                    if (hudFrameCounter && st.feature && loadedImages[st.feature]) {
                        const total = loadedImages[st.feature].length;
                        const activeFrame = Math.min(total, Math.max(1, Math.round(st.current * (total - 1)) + 1));
                        hudFrameCounter.textContent = `FRAME ${String(activeFrame).padStart(3, '0')}/${total}`;
                    }
                }
            }

            // Smooth momentum interpolation
            const delta = st.target - st.current;
            if (Math.abs(delta) > 0.0002) {
                st.current += delta * 0.12;
            } else {
                st.current = st.target;
            }

            // Redraw canvas ONLY if target frame index actually changed (or fallback to nearest loaded frame)
            if (st.feature && loadedImages[st.feature]) {
                const imageArray = loadedImages[st.feature];
                const frameIndex = Math.round(st.current * (imageArray.length - 1));

                if (frameIndex !== st.lastDrawnFrame) {
                    let imgToDraw = imageArray[frameIndex];
                    // If scrubbing fast ahead of network, pick nearest already-loaded frame so canvas never flashes blank
                    if (!imgToDraw || !imgToDraw.complete || imgToDraw.naturalWidth === 0) {
                        for (let offset = 1; offset < 25; offset++) {
                            const prev = imageArray[frameIndex - offset];
                            if (prev && prev.complete && prev.naturalWidth > 0) {
                                imgToDraw = prev;
                                break;
                            }
                        }
                    }
                    if (imgToDraw && imgToDraw.complete && imgToDraw.naturalWidth > 0) {
                        drawCleanFrame(st.ctx, st.canvas, imgToDraw);
                        st.lastDrawnFrame = frameIndex;
                    }
                }
            }

            // Text panel active visibility (synced to actual next-section fade position across all screen sizes)
            if (st.textPanel) {
                const isFirst = i === 0;
                const isLast = i === scrubSections.length - 1;
                const entered = rect.top <= (isFirst ? windowHeight * 0.2 : -windowHeight * 0.35);
                let notLeaving = true;
                if (!isLast) {
                    const nextRect = scrubSections[i + 1].getBoundingClientRect();
                    notLeaving = nextRect.top > windowHeight * 0.28;
                } else {
                    notLeaving = rect.bottom >= windowHeight * 0.55;
                }
                st.textPanel.classList.toggle('active', entered && notLeaving);
            }

            // Subtle parallax on background feature number
            if (st.featureNum && isVisible) {
                const parallaxY = (st.current - 0.5) * 32;
                st.featureNum.style.transform = `translateY(${parallaxY}px)`;
            }
        }

        requestAnimationFrame(renderLoop);
    }

    requestAnimationFrame(renderLoop);
});
