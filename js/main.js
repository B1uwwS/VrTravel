// ===== Language Switcher (EN / RU) =====
const LANG_STORAGE_KEY = 'vrtravel_lang';
let currentLang = localStorage.getItem(LANG_STORAGE_KEY) || 'en';
if (typeof TRANSLATIONS !== 'undefined' && !TRANSLATIONS[currentLang]) {
    currentLang = 'en';
}

function t(key) {
    if (typeof TRANSLATIONS === 'undefined') return '';
    return (TRANSLATIONS[currentLang] && TRANSLATIONS[currentLang][key]) || TRANSLATIONS.en[key] || '';
}

function applyTranslations(lang) {
    if (typeof TRANSLATIONS === 'undefined' || !TRANSLATIONS[lang]) return;
    currentLang = lang;
    localStorage.setItem(LANG_STORAGE_KEY, lang);
    document.documentElement.lang = lang;

    const titleKey = document.body.dataset.titleI18n;
    if (titleKey && t(titleKey)) {
        document.title = t(titleKey);
    }

    document.querySelectorAll('[data-i18n]').forEach(el => {
        const value = t(el.dataset.i18n);
        if (value) el.textContent = value;
    });

    document.querySelectorAll('[data-i18n-html]').forEach(el => {
        const value = t(el.dataset.i18nHtml);
        if (value) el.innerHTML = value;
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const value = t(el.dataset.i18nPlaceholder);
        if (value) el.setAttribute('placeholder', value);
    });

    document.querySelectorAll('.lang-btn').forEach(btn => {
        const isActive = btn.dataset.lang === lang;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-pressed', String(isActive));
    });
}

document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        applyTranslations(btn.dataset.lang);
    });
});

applyTranslations(currentLang);

// ===== Navbar Scroll =====
const navbar = document.getElementById('navbar');
if (navbar && !navbar.classList.contains('navbar-solid')) {
    window.addEventListener('scroll', () => {
        navbar.classList.toggle('scrolled', window.scrollY > 60);
    });
}

// ===== Mobile Nav Toggle =====
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');

if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
        navLinks.classList.toggle('open');
        navToggle.classList.toggle('active');
    });

    // Close on link click
    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('open');
            navToggle.classList.remove('active');
        });
    });
}

// ===== Gallery Carousel =====
const track = document.getElementById('galleryTrack');
const prevBtn = document.getElementById('carouselPrev');
const nextBtn = document.getElementById('carouselNext');
const dotsContainer = document.getElementById('carouselDots');

if (track && prevBtn && nextBtn && dotsContainer) {
    const slides = track.querySelectorAll('.gallery-slide');
    let currentSlide = 0;
    let autoplayTimer;

    // Create dots
    slides.forEach((_, i) => {
        const dot = document.createElement('button');
        dot.classList.add('carousel-dot');
        if (i === 0) dot.classList.add('active');
        dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
        dot.addEventListener('click', () => goToSlide(i));
        dotsContainer.appendChild(dot);
    });

    const dots = dotsContainer.querySelectorAll('.carousel-dot');

    function goToSlide(index) {
        currentSlide = index;
        track.style.transform = `translateX(-${currentSlide * 100}%)`;
        dots.forEach((d, i) => d.classList.toggle('active', i === currentSlide));
        resetAutoplay();
    }

    function nextSlide() {
        goToSlide((currentSlide + 1) % slides.length);
    }

    function prevSlide() {
        goToSlide((currentSlide - 1 + slides.length) % slides.length);
    }

    function resetAutoplay() {
        clearInterval(autoplayTimer);
        autoplayTimer = setInterval(nextSlide, 5000);
    }

    nextBtn.addEventListener('click', nextSlide);
    prevBtn.addEventListener('click', prevSlide);

    // Start autoplay
    autoplayTimer = setInterval(nextSlide, 5000);

    // Swipe support
    let touchStartX = 0;
    track.addEventListener('touchstart', (e) => {
        touchStartX = e.touches[0].clientX;
    }, { passive: true });

    track.addEventListener('touchend', (e) => {
        const diff = touchStartX - e.changedTouches[0].clientX;
        if (Math.abs(diff) > 50) {
            diff > 0 ? nextSlide() : prevSlide();
        }
    });
}

// ===== Destination Filter (destinations page) =====
const filterBtns = document.querySelectorAll('.filter-btn');
const destCards = document.querySelectorAll('.dest-full-card');

function applyRegionFilter(filter) {
    filterBtns.forEach(b => b.classList.toggle('active', b.dataset.filter === filter));
    destCards.forEach(card => {
        const region = card.dataset.region;
        if (filter === 'all' || region === filter) {
            card.classList.remove('hidden');
            card.style.animation = 'fadeUp 0.5s ease forwards';
        } else {
            card.classList.add('hidden');
        }
    });
}

if (filterBtns.length > 0 && destCards.length > 0) {
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => applyRegionFilter(btn.dataset.filter));
    });

    const initialRegion = new URLSearchParams(window.location.search).get('region');
    if (initialRegion && document.querySelector(`.filter-btn[data-filter="${initialRegion}"]`)) {
        applyRegionFilter(initialRegion);
    }
}

// ===== Pre-fill Contact Form from Destination CTA =====
const contactFormEl = document.getElementById('contactForm');
if (contactFormEl) {
    const destKey = new URLSearchParams(window.location.search).get('dest');
    const messageField = document.getElementById('message');
    const subjectField = document.getElementById('subject');

    function prefillDestinationInquiry() {
        if (!destKey || !messageField) return;
        const placeName = t(destKey);
        const template = t('dest.prefillTemplate');
        if (placeName && template && !messageField.dataset.userEdited) {
            messageField.value = template.replace('{place}', placeName);
        }
    }

    if (destKey) {
        if (subjectField) subjectField.value = 'general';
        if (messageField) {
            messageField.addEventListener('input', () => {
                messageField.dataset.userEdited = 'true';
            });
        }
        prefillDestinationInquiry();
        document.querySelectorAll('.lang-btn').forEach(btn => {
            btn.addEventListener('click', prefillDestinationInquiry);
        });
    }
}

// ===== Travel Blog Story Modal =====
const storyModal = document.getElementById('storyModal');
if (storyModal) {
    const STORIES_DATA = {
        s1: {
            img: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=1200&q=80',
            alt: 'Bali temple',
            catKey: 'blog.cat.sea',
            dateKey: 'blog.s1.date',
            readKey: 'blog.s1.read',
            titleKey: 'blog.s1.title',
            bodyKey: 'blog.s1.body'
        },
        s2: {
            img: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=1200&q=80',
            alt: 'Northern Lights',
            catKey: 'blog.cat.scandi',
            dateKey: 'blog.s2.date',
            readKey: 'blog.s2.read',
            titleKey: 'blog.s2.title',
            bodyKey: 'blog.s2.body'
        },
        s3: {
            img: 'https://images.unsplash.com/photo-1501594907352-04cda38ebc29?w=1200&q=80',
            alt: 'Pacific Coast Highway',
            catKey: 'blog.cat.na',
            dateKey: 'blog.s3.date',
            readKey: 'blog.s3.read',
            titleKey: 'blog.s3.title',
            bodyKey: 'blog.s3.body'
        }
    };

    const modalImg = document.getElementById('storyModalImg');
    const modalCat = document.getElementById('storyModalCategory');
    const modalDate = document.getElementById('storyModalDate');
    const modalRead = document.getElementById('storyModalRead');
    const modalTitle = document.getElementById('storyModalTitle');
    const modalBody = document.getElementById('storyModalBody');
    const modalClose = document.getElementById('storyModalClose');
    let activeStoryId = null;

    function renderStoryModal(storyId) {
        const story = STORIES_DATA[storyId];
        if (!story) return;
        activeStoryId = storyId;
        modalImg.src = story.img;
        modalImg.alt = story.alt;
        modalCat.textContent = t(story.catKey);
        modalDate.textContent = t(story.dateKey);
        modalRead.textContent = t(story.readKey);
        modalTitle.textContent = t(story.titleKey);
        modalBody.innerHTML = t(story.bodyKey);
    }

    function openStoryModal(storyId) {
        renderStoryModal(storyId);
        storyModal.classList.add('open');
        document.body.style.overflow = 'hidden';
    }

    function closeStoryModal() {
        storyModal.classList.remove('open');
        document.body.style.overflow = '';
        activeStoryId = null;
        modalImg.removeAttribute('src');
    }

    document.querySelectorAll('[data-story-trigger]').forEach(trigger => {
        trigger.addEventListener('click', (e) => {
            e.preventDefault();
            openStoryModal(trigger.dataset.storyTrigger);
        });
    });

    if (modalClose) {
        modalClose.addEventListener('click', closeStoryModal);
    }

    storyModal.addEventListener('click', (e) => {
        if (e.target === storyModal) closeStoryModal();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && storyModal.classList.contains('open')) {
            closeStoryModal();
        }
    });

    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            if (activeStoryId) renderStoryModal(activeStoryId);
        });
    });
}

// ===== Scroll Reveal =====
function setupReveal() {
    const revealElements = document.querySelectorAll(
        '.dest-card, .story-card, .dest-full-card, .value-card, .stat-item, .about-text, .about-image, .contact-info, .contact-form-wrap'
    );

    revealElements.forEach(el => el.classList.add('reveal'));

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    revealElements.forEach(el => observer.observe(el));
}

setupReveal();

// ===== Stat Counter Animation =====
const statNumbers = document.querySelectorAll('.stat-number');

if (statNumbers.length > 0) {
    const countObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                const target = parseInt(el.dataset.count);
                let current = 0;
                const increment = target / 50;
                const timer = setInterval(() => {
                    current += increment;
                    if (current >= target) {
                        el.textContent = target + '+';
                        clearInterval(timer);
                    } else {
                        el.textContent = Math.floor(current) + '+';
                    }
                }, 30);
                countObserver.unobserve(el);
            }
        });
    }, { threshold: 0.5 });

    statNumbers.forEach(el => countObserver.observe(el));
}

// ===== Contact Form =====
const contactForm = document.getElementById('contactForm');
if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const btn = contactForm.querySelector('button[type="submit"]');
        const sentLabel = t('form.sent') || 'Message Sent!';
        const submitLabel = t('form.submit') || 'Send Message';
        btn.innerHTML = `<i class="fas fa-check"></i> ${sentLabel}`;
        btn.style.background = '#27ae60';
        btn.disabled = true;
        setTimeout(() => {
            btn.innerHTML = `<span data-i18n="form.submit">${t('form.submit') || submitLabel}</span> <i class="fas fa-paper-plane"></i>`;
            btn.style.background = '';
            btn.disabled = false;
            contactForm.reset();
        }, 3000);
    });
}

// ===== Newsletter Form =====
const newsletterForm = document.getElementById('newsletterForm');
if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const btn = newsletterForm.querySelector('button[type="submit"]');
        const input = newsletterForm.querySelector('input');
        btn.textContent = t('newsletter.subscribed') || '✓ Subscribed!';
        input.value = '';
        setTimeout(() => {
            btn.textContent = t('newsletter.btn') || 'Subscribe';
        }, 3000);
    });
}
