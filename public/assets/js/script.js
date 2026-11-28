// ===== PORTFOLIO APPLICATION =====
class PortfolioApp {
    constructor() {
        this.canvas = document.getElementById('dotsCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.animationFrameId = null;
        this.dots = [];
        this.mouse = { x: 0, y: 0, radius: 150, active: false };
        this.colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57', '#ff9ff3', '#54a0ff'];
        
        this.init();
    }

    init() {
        this.setupCanvas();
        this.setupNavigation();
        this.setupScrollEffects();
        this.setupProjectModals();
        this.setupProfileEffects();
        this.setupAnimations();
    }

    // ===== CANVAS BACKGROUND =====
    setupCanvas() {
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
        this.createDots(80);
        this.animate();
        
        // Mouse interactions
        this.canvas.addEventListener('mousemove', (e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
            this.mouse.active = true;
        });

        this.canvas.addEventListener('mouseleave', () => {
            this.mouse.active = false;
        });

        // Performance optimization
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                cancelAnimationFrame(this.animationFrameId);
            } else {
                this.animate();
            }
        });
    }

    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    createDots(count) {
        for (let i = 0; i < count; i++) {
            this.dots.push(new Dot(this.canvas, this.colors));
        }
    }

    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Update and draw dots
        this.dots.forEach(dot => {
            dot.update(this.mouse);
            dot.draw(this.ctx);
        });
        
        this.drawLines();
        this.animationFrameId = requestAnimationFrame(() => this.animate());
    }

    drawLines() {
        for (let i = 0; i < this.dots.length; i++) {
            for (let j = i + 1; j < this.dots.length; j++) {
                const dx = this.dots[i].x - this.dots[j].x;
                const dy = this.dots[i].y - this.dots[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < 100) {
                    this.ctx.beginPath();
                    this.ctx.strokeStyle = `rgba(255, 255, 255, ${1 - distance/100})`;
                    this.ctx.lineWidth = 0.5;
                    this.ctx.moveTo(this.dots[i].x, this.dots[i].y);
                    this.ctx.lineTo(this.dots[j].x, this.dots[j].y);
                    this.ctx.stroke();
                }
            }
        }
    }

    // ===== NAVIGATION =====
    setupNavigation() {
        this.mobileMenuBtn = document.querySelector('.mobile-menu-btn');
        this.navLinks = document.querySelector('.nav-links');
        this.menuIcon = this.mobileMenuBtn.querySelector('i');

        this.mobileMenuBtn.addEventListener('click', () => this.toggleMobileMenu());
        
        // Close mobile menu when clicking on links
        document.querySelectorAll('.nav-links a').forEach(link => {
            link.addEventListener('click', () => this.closeMobileMenu());
        });

        // Smooth scrolling for navigation links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
    }

    toggleMobileMenu() {
        this.navLinks.classList.toggle('active');
        const isActive = this.navLinks.classList.contains('active');
        
        this.menuIcon.className = isActive ? 'fas fa-times' : 'fas fa-bars';
        document.body.style.overflow = isActive ? 'hidden' : '';
    }

    closeMobileMenu() {
        this.navLinks.classList.remove('active');
        this.menuIcon.className = 'fas fa-bars';
        document.body.style.overflow = '';
    }

    // ===== SCROLL EFFECTS =====
    setupScrollEffects() {
        // Scroll to top button
        this.scrollToTopBtn = document.getElementById('scrollToTopBtn');
        
        window.addEventListener('scroll', () => {
            this.handleScroll();
            this.updateActiveNavLink();
        });

        this.scrollToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    handleScroll() {
        const scrollY = window.scrollY;
        
        // Scroll to top button
        if (scrollY > 100) {
            this.scrollToTopBtn.classList.add('visible');
        } else {
            this.scrollToTopBtn.classList.remove('visible');
        }

        // Header background
        const header = document.querySelector('header');
        if (scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    }

    updateActiveNavLink() {
        const sections = document.querySelectorAll('section');
        const navLinks = document.querySelectorAll('.nav-links a');
        
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (window.scrollY >= sectionTop - 100) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href').slice(1) === current) {
                link.classList.add('active');
            }
        });
    }

    // ===== PROJECT MODALS =====
    setupProjectModals() {
        this.modal = document.getElementById('projectModal');
        this.modalImg = document.getElementById('modalImg');
        this.modalTitle = document.getElementById('modalTitle');
        this.modalTech = document.getElementById('modalTech');
        this.modalDetails = document.getElementById('modalDetails');
        this.modalLiveLink = document.getElementById('modalLiveLink');
        this.modalRepoLink = document.getElementById('modalRepoLink');
        this.closeBtn = document.querySelector('.close-btn');

        // Populate tech tags on project cards
        this.populateProjectTechTags();
        
        // Setup modal event listeners
        this.setupModalEvents();
    }

    populateProjectTechTags() {
        document.querySelectorAll('.project-card').forEach(card => {
            const techContainer = card.querySelector('.project-tech');
            const techs = card.dataset.tech.split(',');
            
            techContainer.innerHTML = '';
            techs.forEach(tech => {
                const span = document.createElement('span');
                span.className = 'tech-tag';
                span.textContent = tech.trim();
                techContainer.appendChild(span);
            });
        });
    }

    setupModalEvents() {
        // View details buttons
        document.querySelectorAll('.view-details-btn').forEach(button => {
            button.addEventListener('click', () => {
                const card = button.closest('.project-card');
                this.openProjectModal(card);
            });
        });

        // Close modal events
        this.closeBtn.addEventListener('click', () => this.closeModal());
        window.addEventListener('click', (event) => {
            if (event.target === this.modal) {
                this.closeModal();
            }
        });

        // Escape key to close modal
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.modal.style.display === 'block') {
                this.closeModal();
            }
        });
    }

    openProjectModal(card) {
        this.modalTitle.textContent = card.dataset.title;
        this.modalImg.src = card.dataset.img;
        this.modalImg.alt = `Image of ${card.dataset.title}`;
        this.modalDetails.textContent = card.dataset.details;
        this.modalLiveLink.href = card.dataset.liveLink;
        this.modalRepoLink.href = card.dataset.repoLink;

        // Populate tech tags in modal
        this.modalTech.innerHTML = '';
        const techs = card.dataset.tech.split(',');
        techs.forEach(tech => {
            const span = document.createElement('span');
            span.className = 'tech-tag';
            span.textContent = tech.trim();
            this.modalTech.appendChild(span);
        });

        this.modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }

    closeModal() {
        this.modal.style.display = 'none';
        document.body.style.overflow = '';
    }

    // ===== PROFILE EFFECTS =====
    setupProfileEffects() {
        this.profileContainer = document.querySelector('.profile-container');
        this.profileImage = document.querySelector('.profile-image');
        
        if (this.profileContainer && this.profileImage) {
            this.setupProfileHoverEffects();
            this.setupProfileClickEffects();
        }
    }

    setupProfileHoverEffects() {
        this.profileContainer.addEventListener('mouseenter', () => {
            this.enhanceGlow();
        });
        
        this.profileContainer.addEventListener('mouseleave', () => {
            this.reduceGlow();
        });
    }

    setupProfileClickEffects() {
        this.profileImage.addEventListener('click', () => {
            this.createRippleEffect();
        });
    }

    enhanceGlow() {
        const outerGlow = document.querySelector('.profile-outer-glow');
        const innerGlow = document.querySelector('.profile-inner-glow');
        
        if (outerGlow) outerGlow.style.opacity = '0.6';
        if (innerGlow) innerGlow.style.opacity = '0.5';
    }

    reduceGlow() {
        const outerGlow = document.querySelector('.profile-outer-glow');
        const innerGlow = document.querySelector('.profile-inner-glow');
        
        if (outerGlow) outerGlow.style.opacity = '0.4';
        if (innerGlow) innerGlow.style.opacity = '0.3';
    }

    createRippleEffect() {
        const ripple = document.createElement('div');
        ripple.style.cssText = `
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 100%;
            height: 100%;
            border: 2px solid rgba(59, 130, 246, 0.8);
            border-radius: 50%;
            animation: rippleExpand 1s ease-out forwards;
            pointer-events: none;
            z-index: 10;
        `;
        
        this.profileContainer.appendChild(ripple);
        
        setTimeout(() => {
            ripple.remove();
        }, 1000);
    }

    // ===== ANIMATIONS =====
    setupAnimations() {
        // Intersection Observer for fade-in animations
        this.sections = document.querySelectorAll('.fade-in-section');
        
        this.sectionObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, { threshold: 0.1 });

        this.sections.forEach(section => this.sectionObserver.observe(section));

        // Add ripple animation to CSS
        this.addRippleAnimation();
    }

    addRippleAnimation() {
        const rippleStyle = document.createElement('style');
        rippleStyle.textContent = `
            @keyframes rippleExpand {
                0% {
                    transform: translate(-50%, -50%) scale(1);
                    opacity: 1;
                }
                100% {
                    transform: translate(-50%, -50%) scale(1.2);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(rippleStyle);
    }
}

// ===== DOT CLASS =====
class Dot {
    constructor(canvas, colors) {
        this.canvas = canvas;
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.vx = (Math.random() - 0.5) * 2;
        this.vy = (Math.random() - 0.5) * 2;
        this.radius = Math.random() * 3 + 1;
        this.color = colors[Math.floor(Math.random() * colors.length)];
        this.originalColor = this.color;
    }
    
    update(mouse) {
        // Move the dot
        this.x += this.vx;
        this.y += this.vy;
        
        // Bounce off walls
        if (this.x < 0 || this.x > this.canvas.width) this.vx *= -1;
        if (this.y < 0 || this.y > this.canvas.height) this.vy *= -1;
        
        // Keep within bounds
        this.x = Math.max(0, Math.min(this.canvas.width, this.x));
        this.y = Math.max(0, Math.min(this.canvas.height, this.y));
        
        // Mouse interaction
        this.handleMouseInteraction(mouse);
    }
    
    handleMouseInteraction(mouse) {
        const dx = this.x - mouse.x;
        const dy = this.y - mouse.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < mouse.radius && mouse.active) {
            const force = (mouse.radius - distance) / mouse.radius;
            this.vx += (dx / distance) * force * 0.5;
            this.vy += (dy / distance) * force * 0.5;
            
            // Limit velocity
            const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
            if (speed > 3) {
                this.vx = (this.vx / speed) * 3;
                this.vy = (this.vy / speed) * 3;
            }
            
            this.color = '#ffffff';
        } else {
            this.color = this.originalColor;
            
            // Gradually return to normal movement
            const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
            if (speed > 1) {
                this.vx *= 0.98;
                this.vy *= 0.98;
            }
        }
    }
    
    draw(ctx) {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
    }
}

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', () => {
    new PortfolioApp();
});

// Error handling
window.addEventListener('error', (e) => {
    console.error('Portfolio error:', e.error);
});



// ===== WELCOME INTRO + SHARED COMMUNITY PRESENCE =====
function setupWelcomeAndCommunity() {
    const intro = document.getElementById('welcome-screen');
    const enterButton = document.getElementById('enter-portfolio');
    const skipButton = document.getElementById('skip-intro');
    let introDismissed = false;

    function dismissIntro() {
        if (!intro || introDismissed) return;
        introDismissed = true;
        intro.classList.add('is-leaving');
        try { sessionStorage.setItem('joshuaPortfolioIntroSeenV2', '1'); } catch (_) {}
        window.setTimeout(() => intro.remove(), 900);
    }

    if (intro) {
        let alreadySeen = false;
        try { alreadySeen = sessionStorage.getItem('joshuaPortfolioIntroSeenV2') === '1'; } catch (_) {}
        if (alreadySeen) {
            intro.remove();
            introDismissed = true;
        } else {
            enterButton?.addEventListener('click', dismissIntro);
            skipButton?.addEventListener('click', dismissIntro);
            window.addEventListener('scroll', () => {
                if (window.scrollY > 6) dismissIntro();
            }, { passive: true });
            window.addEventListener('wheel', (event) => {
                if (Math.abs(event.deltaY) > 1) dismissIntro();
            }, { passive: true });
            let touchStartY = 0;
            window.addEventListener('touchstart', (event) => {
                touchStartY = event.touches[0]?.clientY || 0;
            }, { passive: true });
            window.addEventListener('touchmove', (event) => {
                const currentY = event.touches[0]?.clientY || touchStartY;
                if (touchStartY - currentY > 8) dismissIntro();
            }, { passive: true });
            document.addEventListener('keydown', (event) => {
                if (['ArrowDown', 'PageDown', ' '].includes(event.key)) dismissIntro();
            });
        }
    }

    const palette = ['#38bdf8', '#a78bfa', '#34d399', '#fb7185', '#fbbf24', '#f472b6', '#2dd4bf', '#c084fc', '#60a5fa'];
    function randomId() {
        if (window.crypto?.getRandomValues) {
            const bytes = new Uint8Array(16);
            window.crypto.getRandomValues(bytes);
            return Array.from(bytes, value => value.toString(16).padStart(2, '0')).join('');
        }
        return Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
    }
    function readStorage(key, fallback = '') {
        try { return localStorage.getItem(key) ?? fallback; } catch (_) { return fallback; }
    }
    function writeStorage(key, value) {
        try { localStorage.setItem(key, value); } catch (_) {}
    }

    let visitorId = readStorage('joshuaPortfolioVisitorId');
    if (!/^[a-f0-9]{32}$/i.test(visitorId)) {
        visitorId = randomId();
        writeStorage('joshuaPortfolioVisitorId', visitorId);
    }
    const colorIndex = parseInt(visitorId.slice(0, 8), 16) % palette.length;
    const visitorColor = palette[colorIndex];
    const defaultName = 'Guest-' + visitorId.slice(-4).toUpperCase();
    let displayName = readStorage('joshuaPortfolioDisplayName', defaultName);
    let shareCursor = readStorage('joshuaPortfolioShareCursor', 'true') !== 'false';
    let liked = readStorage('joshuaPortfolioLiked', 'false') === 'true';
    let pointer = { x: 0.5, y: 0.5, active: false };
    let lastOnline = [];

    const monthlyVisitors = document.getElementById('monthly-visitors');
    const currentViewers = document.getElementById('current-viewers');
    const communityStatus = document.getElementById('community-status');
    const onlineList = document.getElementById('online-visitors');
    const communityPanel = document.getElementById('community-panel');
    const communityToggle = document.getElementById('community-toggle');
    const visitorNameInput = document.getElementById('visitor-name');
    const shareCursorInput = document.getElementById('share-cursor');
    const heartButton = document.getElementById('portfolio-heart');
    const heartCount = document.getElementById('heart-count');
    const remoteRoot = document.getElementById('remote-cursors');
    const localCursor = document.getElementById('local-cursor');
    const trailRoot = document.getElementById('cursor-trail');
    const remoteElements = new Map();

    if (visitorNameInput) visitorNameInput.value = displayName;
    if (shareCursorInput) shareCursorInput.checked = shareCursor;
    if (localCursor) localCursor.style.setProperty('--cursor-color', visitorColor);

    function updateHeartVisual(count) {
        if (!heartButton) return;
        heartButton.classList.toggle('is-liked', liked);
        heartButton.setAttribute('aria-pressed', String(liked));
        const icon = heartButton.querySelector('i');
        if (icon) icon.className = liked ? 'fas fa-heart' : 'far fa-heart';
        if (heartCount && Number.isFinite(count)) heartCount.textContent = count.toLocaleString();
    }
    updateHeartVisual(0);

    communityToggle?.addEventListener('click', () => {
        const willOpen = communityPanel.hidden;
        communityPanel.hidden = !willOpen;
        communityToggle.setAttribute('aria-expanded', String(willOpen));
    });

    visitorNameInput?.addEventListener('change', () => {
        const safeName = visitorNameInput.value.replace(/[<>]/g, '').trim().slice(0, 18);
        displayName = safeName || defaultName;
        visitorNameInput.value = displayName;
        writeStorage('joshuaPortfolioDisplayName', displayName);
        syncCommunity();
    });

    shareCursorInput?.addEventListener('change', () => {
        shareCursor = shareCursorInput.checked;
        writeStorage('joshuaPortfolioShareCursor', String(shareCursor));
        syncCommunity();
    });

    heartButton?.addEventListener('click', () => {
        liked = !liked;
        writeStorage('joshuaPortfolioLiked', String(liked));
        updateHeartVisual();
        syncCommunity();
    });

    let lastSparkAt = 0;
    window.addEventListener('pointermove', (event) => {
        if (event.pointerType === 'touch') return;
        pointer = {
            x: Math.max(0, Math.min(1, event.clientX / Math.max(1, window.innerWidth))),
            y: Math.max(0, Math.min(1, event.clientY / Math.max(1, window.innerHeight))),
            active: true
        };
        if (localCursor) {
            localCursor.style.display = 'block';
            localCursor.style.left = event.clientX + 'px';
            localCursor.style.top = event.clientY + 'px';
        }
        const now = performance.now();
        if (trailRoot && now - lastSparkAt > 75) {
            lastSparkAt = now;
            const spark = document.createElement('span');
            spark.className = 'cursor-spark';
            spark.style.left = event.clientX + 'px';
            spark.style.top = event.clientY + 'px';
            spark.style.setProperty('--spark-color', visitorColor);
            trailRoot.appendChild(spark);
            window.setTimeout(() => spark.remove(), 700);
        }
    }, { passive: true });

    function renderOnline(people) {
        if (!onlineList) return;
        onlineList.replaceChildren();
        if (!people.length) {
            const empty = document.createElement('li');
            empty.className = 'online-empty';
            empty.textContent = 'No active visitors detected yet.';
            onlineList.appendChild(empty);
            return;
        }
        people.forEach((person) => {
            const item = document.createElement('li');
            item.className = 'online-person';
            const dot = document.createElement('span');
            dot.className = 'online-color';
            dot.style.backgroundColor = person.color;
            dot.style.color = person.color;
            const name = document.createElement('span');
            name.className = 'online-person-name';
            name.textContent = person.name;
            const state = document.createElement('span');
            state.className = 'online-person-state';
            state.textContent = person.id === visitorId ? 'You' : (person.showCursor ? 'Moving around' : 'Viewing');
            item.append(dot, name, state);
            onlineList.appendChild(item);
        });
    }

    function renderRemoteCursors(people) {
        if (!remoteRoot) return;
        const activeIds = new Set();
        people.forEach((person) => {
            if (person.id === visitorId || !person.showCursor ||
                !Number.isFinite(person.x) || !Number.isFinite(person.y)) return;
            activeIds.add(person.id);
            let cursor = remoteElements.get(person.id);
            if (!cursor) {
                cursor = document.createElement('div');
                cursor.className = 'remote-cursor';
                const arrow = document.createElement('span');
                arrow.className = 'remote-cursor-icon';
                const label = document.createElement('span');
                label.className = 'remote-cursor-label';
                cursor.append(arrow, label);
                remoteRoot.appendChild(cursor);
                remoteElements.set(person.id, cursor);
            }
            const nextX = person.x * window.innerWidth;
            const nextY = person.y * window.innerHeight;
            const previousX = Number(cursor.dataset.x);
            const previousY = Number(cursor.dataset.y);
            const didMove = !Number.isFinite(previousX) || !Number.isFinite(previousY) ||
                Math.abs(nextX - previousX) > 3 || Math.abs(nextY - previousY) > 3;
            cursor.style.setProperty('--cursor-color', person.color);
            cursor.style.left = nextX + 'px';
            cursor.style.top = nextY + 'px';
            cursor.dataset.x = String(nextX);
            cursor.dataset.y = String(nextY);
            cursor.querySelector('.remote-cursor-label').textContent = person.name;
            if (didMove) {
                const pulse = document.createElement('span');
                pulse.className = 'remote-cursor-pulse';
                cursor.insertBefore(pulse, cursor.firstChild);
                window.setTimeout(() => pulse.remove(), 760);
            }
        });
        for (const [id, element] of remoteElements.entries()) {
            if (!activeIds.has(id)) {
                element.remove();
                remoteElements.delete(id);
            }
        }
    }

    function updateCommunity(data) {
        if (monthlyVisitors) monthlyVisitors.textContent = Number(data.monthlyVisitors || 0).toLocaleString();
        if (currentViewers) currentViewers.textContent = Number(data.currentViewers || 0).toLocaleString();
        updateHeartVisual(Number(data.hearts || 0));
        lastOnline = Array.isArray(data.online) ? data.online : [];
        renderOnline(lastOnline);
        renderRemoteCursors(lastOnline);
        if (communityStatus) communityStatus.textContent = 'Live · ' + (data.month || 'this month');
    }

    let syncing = false;
    async function syncCommunity() {
        if (syncing || document.visibilityState === 'hidden') return;
        syncing = true;
        try {
            const response = await fetch('/.netlify/functions/community', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                cache: 'no-store',
                body: JSON.stringify({
                    visitorId,
                    displayName,
                    color: visitorColor,
                    x: pointer.active ? pointer.x : null,
                    y: pointer.active ? pointer.y : null,
                    showCursor: shareCursor && pointer.active,
                    liked
                })
            });
            if (!response.ok) throw new Error('Community endpoint returned ' + response.status);
            updateCommunity(await response.json());
        } catch (_) {
            if (communityStatus) communityStatus.textContent = 'Community sync unavailable';
        } finally {
            syncing = false;
        }
    }

    window.addEventListener('resize', () => renderRemoteCursors(lastOnline), { passive: true });
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') syncCommunity();
    });
    syncCommunity();
    window.setInterval(syncCommunity, 2500);
}

document.addEventListener('DOMContentLoaded', setupWelcomeAndCommunity);
