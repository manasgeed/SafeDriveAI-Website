document.addEventListener('DOMContentLoaded', async () => {

    // --- Cyber-AI Boot Sequence ---
    const bootScreen = document.getElementById('bootScreen');
    const bootText = document.getElementById('bootText');
    if (bootScreen && bootText && typeof gsap !== 'undefined') {
        let chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*';
        let originalText = 'INITIALIZING_SYSTEM...';
        let iter = 0;
        let interval = setInterval(() => {
            bootText.innerText = originalText.split('').map((char, index) => {
                if (index < iter) return originalText[index];
                return chars[Math.floor(Math.random() * chars.length)];
            }).join('');
            if (iter >= originalText.length) {
                clearInterval(interval);
                setTimeout(() => {
                    gsap.to(bootScreen, { opacity: 0, duration: 0.8, ease: 'power2.inOut', onComplete: () => bootScreen.style.display = 'none' });
                }, 400);
            }
            iter += 1/3;
        }, 30);
    }

    // --- Custom Cursor ---
    const cursor = document.querySelector('.custom-cursor');
    const cursorGlow = document.querySelector('.custom-cursor-glow');
    let mouseX = 0, mouseY = 0, cursorX = 0, cursorY = 0;

    if (cursor && cursorGlow) {
        // Only apply custom cursor on non-touch devices
        if (window.matchMedia("(pointer: fine)").matches) {
            document.body.classList.add('has-custom-cursor');
            
            document.addEventListener('mousemove', (e) => {
                mouseX = e.clientX;
                mouseY = e.clientY;
            });

            const interactables = document.querySelectorAll('a, button, .btn, .text-panel');
            interactables.forEach(el => {
                el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
                el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
            });

            function renderCursor() {
                // Smooth cursor glow following
                cursorX += (mouseX - cursorX) * 0.2;
                cursorY += (mouseY - cursorY) * 0.2;
                
                cursor.style.transform = `translate(calc(${mouseX}px - 50%), calc(${mouseY}px - 50%))`;
                cursorGlow.style.transform = `translate(calc(${cursorX}px - 50%), calc(${cursorY}px - 50%))`;
                
                requestAnimationFrame(renderCursor);
            }
            requestAnimationFrame(renderCursor);
        }
    }

    // --- True Magnetic Buttons ---
    const magneticBtns = document.querySelectorAll('.btn-magnetic');
    // Only apply on non-touch devices
    if (window.matchMedia("(pointer: fine)").matches) {
        magneticBtns.forEach(btn => {
            if (typeof gsap !== 'undefined') {
                btn.addEventListener('mousemove', (e) => {
                    const rect = btn.getBoundingClientRect();
                    const x = e.clientX - rect.left - rect.width / 2;
                    const y = e.clientY - rect.top - rect.height / 2;
                    gsap.to(btn, { x: x * 0.4, y: y * 0.4, duration: 0.3, ease: 'power2.out' });
                });
                btn.addEventListener('mouseleave', () => {
                    gsap.to(btn, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.3)' });
                });
            }
        });
    }

    // --- Global Scroll Progress ---
    window.addEventListener('scroll', () => {
        const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (winScroll / height) * 100;
        document.querySelector('.progress-bar').style.width = scrolled + '%';
    });

    // --- GSAP Hero Animations & Mask Zoom ---
    if (typeof gsap !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);

        // Initial load animation
        const tlLoad = gsap.timeline();
        tlLoad.from('.hero-title .word', { y: 40, opacity: 0, duration: 1, stagger: 0.15, ease: 'power3.out' })
              .from('.hero-subtitle', { y: 20, opacity: 0, duration: 1, ease: 'power3.out' }, '-=0.5')
              .from('.scroll-indicator', { y: 20, opacity: 0, duration: 0.5 }, '-=0.5');

        // GTA 6 style Mask Zoom ScrollTrigger
        const tlScroll = gsap.timeline({
            scrollTrigger: {
                trigger: '#hero',
                start: 'top top',
                end: '+=200%', // Pin for 200% of viewport height
                scrub: 1.5,    // Smooth scrubbing
                pin: true,     // Pin the hero section
            }
        });

        tlScroll.to('.hero-giant-logo', {
            scale: 50, 
            opacity: 0,
            ease: 'power2.in'
        })
        .to('.hero-content', { opacity: 0, scale: 1.5, duration: 0.4, ease: 'power1.in' }, 0); // Fade out inner text quickly

        // Global HUD visibility
        const allScrubSections = document.querySelectorAll('.scrub-section');
        if (allScrubSections.length > 0) {
            ScrollTrigger.create({
                trigger: allScrubSections[0],
                start: 'top center',
                endTrigger: allScrubSections[allScrubSections.length - 1],
                end: 'bottom center',
                onEnter: () => gsap.to('.global-hud', { opacity: 1, duration: 0.5 }),
                onLeave: () => gsap.to('.global-hud', { opacity: 0, duration: 0.5 }),
                onEnterBack: () => gsap.to('.global-hud', { opacity: 1, duration: 0.5 }),
                onLeaveBack: () => gsap.to('.global-hud', { opacity: 0, duration: 0.5 })
            });
        }
    }

    // --- Canvas Scroll Scrubbing Engine ---
    const scrubSections = document.querySelectorAll('.scrub-section');
    let windowHeight = window.innerHeight;
    
    window.addEventListener('resize', () => {
        windowHeight = window.innerHeight;
    });

    // Load Configuration
    // frameConfig is now loaded globally from js/frames_config.js to bypass file:// CORS restrictions
    const loadedImages = {}; // loadedImages["01-drowsy"] = [Image, Image, ...]

    if (typeof frameConfig !== 'undefined') {
        preloadImages();
    } else {
        console.warn("frameConfig is missing. Did you include frames_config.js?");
    }

    function preloadImages() {
        document.querySelectorAll('.scrub-canvas').forEach(canvas => {
            const feature = canvas.getAttribute('data-feature');
            const totalFrames = frameConfig[feature];
            
            if (totalFrames) {
                loadedImages[feature] = [];
                // Preload all frames for this feature
                for (let i = 1; i <= totalFrames; i++) {
                    const img = new Image();
                    // Pad with 4 zeros: 0001, 0002, etc.
                    const frameNum = String(i).padStart(4, '0');
                    img.src = `frames/${feature}/frame_${frameNum}.jpg`;
                    loadedImages[feature].push(img);
                }
                
                // We will dynamically set the canvas resolution in the render loop 
                // to perfectly match the image's exact dimensions, ensuring ZERO cropping.
                
                // Hide placeholder since we have frames
                const placeholder = canvas.nextElementSibling;
                if(placeholder && placeholder.classList.contains('video-placeholder')) {
                    placeholder.style.display = 'none';
                }
            }
        });
    }

    // Initialize momentum tracking & 3D Tilt for each section
    const sectionProgress = new Map();
    scrubSections.forEach((section, index) => {
        sectionProgress.set(section, { current: 0, target: 0 });
        
        // 3D Tilt interaction for text panels
        const textPanel = section.querySelector('.text-panel');
        if (textPanel && typeof gsap !== 'undefined') {
            textPanel.addEventListener('mousemove', (e) => {
                const rect = textPanel.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;
                const rotateX = ((y - centerY) / centerY) * -10;
                const rotateY = ((x - centerX) / centerX) * 10;
                
                gsap.to(textPanel, {
                    rotateX: rotateX, rotateY: rotateY, 
                    transformPerspective: 1000,
                    duration: 0.5, ease: 'power2.out'
                });
            });
            textPanel.addEventListener('mouseleave', () => {
                gsap.to(textPanel, { rotateX: 0, rotateY: 0, duration: 0.8, ease: 'elastic.out(1, 0.3)', onComplete: () => {
                    gsap.set(textPanel, { clearProps: 'transform' });
                }});
            });
        }
        
        // --- Cinematic 3D Section Transitions ---
        // We apply a parallax scale & blur crossfade between this section and the next
        if (typeof gsap !== 'undefined' && scrubSections[index + 1]) {
            const nextSection = scrubSections[index + 1];
            const currentVisual = section.querySelector('.visual-panel');
            const nextVisual = nextSection.querySelector('.visual-panel');
            
            if (currentVisual && nextVisual) {
                // Old video falls back and blurs out
                gsap.to(currentVisual, {
                    scale: 0.8,
                    opacity: 0,
                    filter: 'blur(20px)',
                    scrollTrigger: {
                        trigger: nextSection,
                        start: 'top bottom', // when next section enters viewport
                        end: 'top top',      // when next section hits the top
                        scrub: true
                    }
                });

                // New video flies in from the camera and snaps into focus
                gsap.fromTo(nextVisual, 
                    { scale: 1.4, opacity: 0, filter: 'blur(20px)' },
                    { 
                        scale: 1, opacity: 1, filter: 'blur(0px)',
                        scrollTrigger: {
                            trigger: nextSection,
                            start: 'top bottom',
                            end: 'top top',
                            scrub: true
                        }
                    }
                );
            }
        }
    });

    // --- Epic Footer Exit Animation ---
    if (typeof gsap !== 'undefined') {
        const footer = document.getElementById('footerSection');
        if (footer) {
            const tlFooter = gsap.timeline({
                scrollTrigger: {
                    trigger: footer,
                    start: 'top top', 
                    end: '+=100%', // shorter pin for just a nice final screen
                    pin: true,
                    scrub: 1.5
                }
            });

            // Calculate movement for nav-brand to reach center of screen (slightly above center to leave room for desc)
            const navBrand = document.querySelector('.nav-brand');
            let moveX = 0;
            let moveY = 0;
            if (navBrand) {
                const rect = navBrand.getBoundingClientRect();
                const centerX = window.innerWidth / 2;
                const centerY = window.innerHeight / 2 - 100;
                moveX = centerX - (rect.left + rect.width / 2);
                moveY = centerY - (rect.top + rect.height / 2);
            }

            // Initially hide the description text and button
            gsap.set(['.terminal-text', '.btn-mega'], { opacity: 0, y: 30 });
            gsap.set('.footer-glow-bg', { scale: 0.2, opacity: 0 });

            // Responsive scale for logo
            const finalScale = window.innerWidth <= 768 ? 2.5 : 5;

            // Move the nav-brand to become the giant title, and fade in the description!
            tlFooter.to('.nav-brand', { x: moveX, y: moveY, scale: finalScale, duration: 1, ease: 'power2.out' })
                    .to('.footer-glow-bg', { scale: 1.5, opacity: 1, duration: 1 }, '<')
                    .to(['.terminal-text', '.btn-mega'], { opacity: 1, y: 0, duration: 0.5, stagger: 0.2 }, '<0.5');
        }
    }

    // The core render loop (runs continuously for momentum)
    function renderLoop() {
        scrubSections.forEach(section => {
            const rect = section.getBoundingClientRect();
            const canvas = section.querySelector('.scrub-canvas');
            const p = sectionProgress.get(section);
            
            // Calculate Target Progress based on scroll
            if (rect.top <= windowHeight && rect.bottom >= 0) {
                let scrollPixels = -rect.top;
                let maxScroll = rect.height - windowHeight;
                let targetProgress = scrollPixels / maxScroll;
                p.target = Math.max(0, Math.min(1, targetProgress));
            }
            
            // LERP: Move current towards target smoothly (Momentum Effect)
            // 0.08 dictates the "friction". Lower = softer, Higher = snappier
            p.current += (p.target - p.current) * 0.08;
            
            // Optimization: Only redraw if there is a meaningful change
            if (Math.abs(p.target - p.current) > 0.0001) {
                // Draw Canvas Frame
                if (canvas) {
                    const feature = canvas.getAttribute('data-feature');
                    const imageArray = loadedImages[feature];
                    
                    if (imageArray && imageArray.length > 0) {
                        // Calculate which frame to show using the smooth current progress
                        let frameIndex = Math.floor(p.current * (imageArray.length - 1));
                        
                        const img = imageArray[frameIndex];
                        if (img && img.complete) {
                            const ctx = canvas.getContext('2d');
                            // Dynamically match canvas resolution to exact image resolution to prevent any cropping/stretching
                            if (canvas.width !== img.naturalWidth && img.naturalWidth > 0) {
                                canvas.width = img.naturalWidth;
                                canvas.height = img.naturalHeight;
                            }
                            // Clear and draw
                            ctx.clearRect(0, 0, canvas.width, canvas.height);
                            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                        }
                    }
                }
                
                // Update text panel visibility
                const textPanel = section.querySelector('.text-panel');
                if (textPanel) {
                    if (p.current > 0.05 && p.current < 0.95) {
                        textPanel.classList.add('active');
                    } else {
                        textPanel.classList.remove('active');
                    }
                    textPanel.style.transition = ''; // Let CSS handle it
                }

                // Parallax effect on giant feature number
                const featureNum = section.querySelector('.feature-num-bg');
                if (featureNum) {
                    // Parallax moves it slightly based on progress (from -100px to 100px)
                    const parallaxY = (p.current - 0.5) * 200;
                    featureNum.style.transform = `translateY(${parallaxY}px)`;
                }
            }
        });
        
        requestAnimationFrame(renderLoop);
    }

    // Start the render loop
    requestAnimationFrame(renderLoop);
});
