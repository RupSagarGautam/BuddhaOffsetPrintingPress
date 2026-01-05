/**
 * Buddha Offset Printing Press - Enhanced JavaScript
 * Handles navigation, language switching, and interactive features
 * Optimized for performance and accessibility
 */

// ============================================
// Global Variables
// ============================================

let currentLanguage = 'en';
let isScrolling = false;
let scrollTimeout;
const languageData = {
    en: {},
    np: {}
};

// ============================================
// DOM Elements
// ============================================

const navbar = document.getElementById('navbar');
const navMenu = document.getElementById('navMenu');
const hamburger = document.getElementById('hamburger');
const navLinks = document.querySelectorAll('.nav-link');
const langButtons = document.querySelectorAll('.lang-btn');
const sections = document.querySelectorAll('.section');
const callNowBtn = document.querySelector('.call-now-btn');

// ============================================
// Navigation Scroll Behavior
// ============================================

/**
 * Add scroll effect to navbar (throttled for performance)
 */
function handleNavbarScroll() {
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
}

// Throttled scroll handler for better performance
let lastScrollTop = 0;
window.addEventListener('scroll', () => {
    if (!isScrolling) {
        window.requestAnimationFrame(() => {
            handleNavbarScroll();
            isScrolling = false;
        });
        isScrolling = true;
    }
}, { passive: true });

/**
 * Smooth scrolling for navigation links (enhanced with accessibility)
 */
navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = link.getAttribute('href');
        const targetSection = document.querySelector(targetId);
        
        if (targetSection) {
            const navHeight = navbar.offsetHeight;
            const targetPosition = targetSection.offsetTop - navHeight;
            
            // Use requestAnimationFrame for smoother scrolling
            window.requestAnimationFrame(() => {
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            });
            
            // Close mobile menu if open
            if (navMenu.classList.contains('active')) {
                navMenu.classList.remove('active');
                hamburger.classList.remove('active');
                hamburger.setAttribute('aria-expanded', 'false');
            }
            
            // Update focus for accessibility
            targetSection.setAttribute('tabindex', '-1');
            targetSection.focus();
        }
    });
    
    // Keyboard navigation support
    link.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            link.click();
        }
    });
});

// ============================================
// IntersectionObserver for Active Navigation
// ============================================

/**
 * Set up IntersectionObserver to highlight active section in navigation
 * Optimized with better rootMargin for accurate detection
 */
const observerOptions = {
    root: null,
    rootMargin: '-20% 0px -70% 0px',
    threshold: [0, 0.1, 0.25, 0.5, 0.75, 1]
};

let activeSectionId = 'home';

const observerCallback = (entries) => {
    // Track all visible sections and their intersection ratios
    const visibleSections = [];
    
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            visibleSections.push({
                element: entry.target,
                ratio: entry.intersectionRatio,
                id: entry.target.getAttribute('id')
            });
        }
    });
    
    // If no sections are visible, check scroll position for home
    if (visibleSections.length === 0) {
        if (window.scrollY < 200) {
            // At top of page, highlight home
            navLinks.forEach(link => {
                link.classList.remove('active');
                link.setAttribute('aria-current', 'false');
                if (link.getAttribute('data-section') === 'home') {
                    link.classList.add('active');
                    link.setAttribute('aria-current', 'page');
                    activeSectionId = 'home';
                }
            });
        }
        return;
    }
    
    // Sort by intersection ratio (highest first)
    visibleSections.sort((a, b) => b.ratio - a.ratio);
    
    // Get the section with the highest intersection ratio
    const currentSection = visibleSections[0];
    
    if (currentSection && currentSection.ratio > 0.1) {
        const sectionId = currentSection.id;
        activeSectionId = sectionId;
        
        // Remove active class from all nav links
        navLinks.forEach(link => {
            link.classList.remove('active');
            link.setAttribute('aria-current', 'false');
        });
        
        // Add active class to corresponding nav link
        const activeLink = document.querySelector(`.nav-link[data-section="${sectionId}"]`);
        if (activeLink) {
            activeLink.classList.add('active');
            activeLink.setAttribute('aria-current', 'page');
        }
    }
};

// Create observer only if IntersectionObserver is supported
let sectionObserver;
if ('IntersectionObserver' in window) {
    sectionObserver = new IntersectionObserver(observerCallback, observerOptions);
    
    // Observe all sections
    sections.forEach(section => {
        sectionObserver.observe(section);
    });
    
    // Initial check on page load
    setTimeout(() => {
        if (window.scrollY < 200) {
            navLinks.forEach(link => {
                link.classList.remove('active');
                link.setAttribute('aria-current', 'false');
                if (link.getAttribute('data-section') === 'home') {
                    link.classList.add('active');
                    link.setAttribute('aria-current', 'page');
                    activeSectionId = 'home';
                }
            });
        }
    }, 100);
}

// ============================================
// Mobile Menu Toggle
// ============================================

/**
 * Toggle mobile menu (enhanced with accessibility)
 */
if (hamburger) {
    hamburger.setAttribute('aria-label', 'Toggle navigation menu');
    hamburger.setAttribute('aria-expanded', 'false');
    hamburger.setAttribute('aria-controls', 'navMenu');
    
    hamburger.addEventListener('click', () => {
        const isActive = navMenu.classList.contains('active');
        navMenu.classList.toggle('active');
        hamburger.classList.toggle('active');
        hamburger.setAttribute('aria-expanded', !isActive);
        
        // Prevent body scroll when menu is open
        if (!isActive) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
    });
    
    // Keyboard support for hamburger
    hamburger.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            hamburger.click();
        }
    });
}

/**
 * Close mobile menu when clicking outside or pressing ESC
 */
document.addEventListener('click', (e) => {
    const isClickInsideNav = navbar.contains(e.target);
    
    if (!isClickInsideNav && navMenu.classList.contains('active')) {
        navMenu.classList.remove('active');
        hamburger.classList.remove('active');
        hamburger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
    }
});

// Close menu on ESC key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navMenu.classList.contains('active')) {
        navMenu.classList.remove('active');
        hamburger.classList.remove('active');
        hamburger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
        hamburger.focus();
    }
});

// ============================================
// Language Toggle Functionality
// ============================================

/**
 * Switch language between English and Nepali (optimized)
 */
function switchLanguage(lang) {
    if (lang === currentLanguage) return;
    
    currentLanguage = lang;
    
    // Update language buttons
    langButtons.forEach(btn => {
        const btnLang = btn.getAttribute('data-lang');
        if (btnLang === lang) {
            btn.classList.add('active');
            btn.setAttribute('aria-pressed', 'true');
        } else {
            btn.classList.remove('active');
            btn.setAttribute('aria-pressed', 'false');
        }
    });
    
    // Batch DOM updates for better performance
    const elementsWithLang = document.querySelectorAll('[data-en][data-np]');
    const fragment = document.createDocumentFragment();
    
    elementsWithLang.forEach(element => {
        const text = element.getAttribute(`data-${lang}`);
        if (text) {
            // Handle HTML content
            if (text.includes('<br>') || text.includes('&copy;')) {
                element.innerHTML = text;
            } else {
                element.textContent = text;
            }
        }
    });
    
    // Update HTML lang attribute for screen readers
    document.documentElement.setAttribute('lang', lang === 'en' ? 'en' : 'ne');
    
    // Announce language change to screen readers
    const announcement = document.createElement('div');
    announcement.setAttribute('role', 'status');
    announcement.setAttribute('aria-live', 'polite');
    announcement.setAttribute('aria-atomic', 'true');
    announcement.className = 'sr-only';
    announcement.textContent = `Language changed to ${lang === 'en' ? 'English' : 'Nepali'}`;
    document.body.appendChild(announcement);
    setTimeout(() => announcement.remove(), 1000);
}

/**
 * Initialize language toggle buttons (with accessibility)
 */
langButtons.forEach(btn => {
    btn.setAttribute('role', 'button');
    btn.setAttribute('aria-pressed', btn.classList.contains('active') ? 'true' : 'false');
    btn.setAttribute('aria-label', `Switch to ${btn.getAttribute('data-lang') === 'en' ? 'English' : 'Nepali'}`);
    
    btn.addEventListener('click', () => {
        const lang = btn.getAttribute('data-lang');
        switchLanguage(lang);
    });
    
    // Keyboard support
    btn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            btn.click();
        }
    });
});

// ============================================
// Gallery Image Lightbox (Optional Enhancement)
// ============================================

/**
 * Add click handler to gallery items for better UX (with keyboard support)
 */
const galleryItems = document.querySelectorAll('.gallery-item');
galleryItems.forEach((item, index) => {
    const isVideo = item.classList.contains('gallery-video');
    
    if (isVideo) {
        item.setAttribute('role', 'video');
        const video = item.querySelector('.gallery-video-element');
        const playBtn = item.querySelector('.video-play-btn');
        
        if (video && playBtn) {
            // Function to update play/pause button
            const updatePlayButton = (isPlaying) => {
                if (isPlaying) {
                    item.classList.add('playing');
                    playBtn.classList.add('playing');
                    playBtn.innerHTML = '<i class="fas fa-pause"></i>';
                    playBtn.setAttribute('aria-label', 'Pause video');
                } else {
                    item.classList.remove('playing');
                    playBtn.classList.remove('playing');
                    playBtn.innerHTML = '<i class="fas fa-play"></i>';
                    playBtn.setAttribute('aria-label', 'Play video');
                }
            };
            
            // Play button click handler
            playBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (video.paused) {
                    video.play().catch(err => {
                        console.error('Error playing video:', err);
                    });
                    video.muted = false;
                    updatePlayButton(true);
                } else {
                    video.pause();
                    updatePlayButton(false);
                }
            });
            
            // Video click handler
            item.addEventListener('click', (e) => {
                if (e.target !== playBtn && !playBtn.contains(e.target)) {
                    if (video.paused) {
                        video.play().catch(err => {
                            console.error('Error playing video:', err);
                        });
                        video.muted = false;
                        updatePlayButton(true);
                    } else {
                        video.pause();
                        updatePlayButton(false);
                    }
                }
            });
            
            // Update play button when video ends
            video.addEventListener('ended', () => {
                updatePlayButton(false);
            });
            
            // Update play button when video is paused/played
            video.addEventListener('play', () => {
                updatePlayButton(true);
            });
            
            video.addEventListener('pause', () => {
                updatePlayButton(false);
            });
            
            // Pause video when it goes out of view (for performance)
            if ('IntersectionObserver' in window) {
                const videoObserver = new IntersectionObserver((entries) => {
                    entries.forEach(entry => {
                        if (!entry.isIntersecting && !video.paused) {
                            video.pause();
                            updatePlayButton(false);
                        }
                    });
                }, { threshold: 0.3 });
                
                videoObserver.observe(item);
            }
            
            // Keyboard support for video items
            item.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    if (video.paused) {
                        video.play().catch(err => {
                            console.error('Error playing video:', err);
                        });
                        video.muted = false;
                        updatePlayButton(true);
                    } else {
                        video.pause();
                        updatePlayButton(false);
                    }
                }
            });
        }
    } else {
        item.setAttribute('role', 'img');
        item.setAttribute('tabindex', '0');
        item.setAttribute('aria-label', `View gallery image ${index + 1}`);
        
        const handleGalleryClick = () => {
            const img = item.querySelector('.gallery-img');
            if (img) {
                // Simple image view - can be enhanced with a lightbox library if needed
                // For now, just ensure focus is maintained for accessibility
                item.focus();
            }
        };
        
        item.addEventListener('click', handleGalleryClick);
        
        // Keyboard support
        item.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleGalleryClick();
            }
        });
    }
});

// ============================================
// Smooth Scroll on Page Load
// ============================================

/**
 * Handle hash navigation on page load
 */
window.addEventListener('load', () => {
    const hash = window.location.hash;
    if (hash) {
        const targetSection = document.querySelector(hash);
        if (targetSection) {
            setTimeout(() => {
                const navHeight = navbar.offsetHeight;
                const targetPosition = targetSection.offsetTop - navHeight;
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }, 100);
        }
    }
});

// ============================================
// Performance Optimization
// ============================================

/**
 * Lazy load images for better performance
 */
if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                if (img.dataset.src) {
                    img.src = img.dataset.src;
                    img.removeAttribute('data-src');
                    observer.unobserve(img);
                }
            }
        });
    });
    
    // Observe images with data-src attribute (if implementing lazy loading)
    const lazyImages = document.querySelectorAll('img[data-src]');
    lazyImages.forEach(img => imageObserver.observe(img));
}

// ============================================
// Accessibility Enhancements
// ============================================

/**
 * Add keyboard navigation support
 */
document.addEventListener('keydown', (e) => {
    // ESC key closes mobile menu
    if (e.key === 'Escape' && navMenu.classList.contains('active')) {
        navMenu.classList.remove('active');
        hamburger.classList.remove('active');
    }
});

/**
 * Enhanced keyboard navigation support
 */
function enhanceKeyboardNavigation() {
    // Service cards keyboard navigation
    const serviceCards = document.querySelectorAll('.service-card');
    serviceCards.forEach((card, index) => {
        card.setAttribute('tabindex', '0');
        card.setAttribute('role', 'article');
        
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                card.click();
            }
        });
    });
    
    // Ensure all interactive elements are keyboard accessible
    const interactiveElements = document.querySelectorAll('a, button, [role="button"], [tabindex="0"]');
    interactiveElements.forEach(element => {
        if (!element.hasAttribute('aria-label') && element.textContent.trim()) {
            element.setAttribute('aria-label', element.textContent.trim());
        }
    });
}

// ============================================
// Initialize on DOM Content Loaded
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    // Set initial language from localStorage or browser preference
    const savedLang = localStorage.getItem('preferredLanguage') || 
                     (navigator.language.startsWith('ne') ? 'np' : 'en');
    switchLanguage(savedLang);
    
    // Save language preference
    langButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const lang = btn.getAttribute('data-lang');
            localStorage.setItem('preferredLanguage', lang);
        });
    });
    
    // Set initial active nav link - highlight home by default
    setTimeout(() => {
        updateActiveNavLink();
        // Ensure home is highlighted if at top of page
        if (window.scrollY < 100) {
            navLinks.forEach(link => {
                link.classList.remove('active');
                link.setAttribute('aria-current', 'false');
                if (link.getAttribute('data-section') === 'home') {
                    link.classList.add('active');
                    link.setAttribute('aria-current', 'page');
                }
            });
        }
    }, 100);
    
    // Update active nav link on scroll (fallback)
    let scrollTimeout;
    window.addEventListener('scroll', () => {
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
            // Only update if IntersectionObserver is not available
            if (!('IntersectionObserver' in window)) {
                updateActiveNavLink();
            }
        }, 50);
    }, { passive: true });
    
    // Enhanced keyboard navigation
    enhanceKeyboardNavigation();
    
    // Add skip to main content link for accessibility
    addSkipLink();
    
    // Lazy load images if not already loaded
    if ('loading' in HTMLImageElement.prototype) {
        const images = document.querySelectorAll('img[loading="lazy"]');
        images.forEach(img => {
            if (img.complete && img.naturalHeight !== 0) {
                // Image already loaded
                return;
            }
        });
    }
});

/**
 * Update active navigation link based on scroll position
 * Fallback if IntersectionObserver doesn't work or for initial load
 */
function updateActiveNavLink() {
    const scrollPosition = window.scrollY;
    const navHeight = navbar.offsetHeight;
    const offset = navHeight + 150; // Offset for better detection
    
    let currentSection = null;
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.offsetHeight;
        const sectionId = section.getAttribute('id');
        
        // Check if section is in viewport
        if (scrollPosition + offset >= sectionTop && scrollPosition + offset < sectionTop + sectionHeight) {
            currentSection = sectionId;
        }
    });
    
    // If at the top of the page, default to home
    if (scrollPosition < 100) {
        currentSection = 'home';
    }
    
    // Update nav links
    if (currentSection) {
        navLinks.forEach(link => {
            link.classList.remove('active');
            link.setAttribute('aria-current', 'false');
            if (link.getAttribute('data-section') === currentSection) {
                link.classList.add('active');
                link.setAttribute('aria-current', 'page');
            }
        });
    }
}

/**
 * Add skip to main content link for accessibility
 */
function addSkipLink() {
    const skipLink = document.createElement('a');
    skipLink.href = '#home';
    skipLink.className = 'skip-link';
    skipLink.textContent = 'Skip to main content';
    skipLink.style.cssText = `
        position: absolute;
        top: -100px;
        left: 0;
        background: var(--accent-color);
        color: white;
        padding: 1rem 2rem;
        z-index: 10000;
        text-decoration: none;
        font-weight: 700;
        border-radius: 0 0 8px 0;
        transition: top 0.3s;
    `;
    
    skipLink.addEventListener('focus', () => {
        skipLink.style.top = '0';
    });
    
    skipLink.addEventListener('blur', () => {
        skipLink.style.top = '-100px';
    });
    
    document.body.insertBefore(skipLink, document.body.firstChild);
}

// ============================================
// Performance Monitoring (Development Only)
// ============================================

if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    window.addEventListener('load', () => {
        if ('performance' in window) {
            const perfData = window.performance.timing;
            const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;
            console.log(`%cPage loaded in ${pageLoadTime}ms`, 'color: #25d366; font-weight: bold;');
        }
    });
}

// ============================================
// Console Welcome Message
// ============================================

console.log('%cBuddha Offset Printing Press', 'color: #c41e3a; font-size: 20px; font-weight: bold;');
console.log('%cWebsite loaded successfully!', 'color: #666; font-size: 12px;');

