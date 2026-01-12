// ========================================
// REGISTER GSAP PLUGINS
// ========================================
gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

// ========================================
// CONFIGURATION
// ========================================
const CONFIG = {
  logo: {
    drawDuration: 1.2,
    stagger: 0.08,
    fillDuration: 0.4,
    holdTime: 0.5,
    moveDuration: 0.8
  }
};

// ========================================
// LOGO INTRO ANIMATION
// ========================================
function initLogoAnimation() {
  const overlay = document.getElementById('logoOverlay');
  const logoSvg = document.getElementById('logoSvg');
  const logoTagline = document.getElementById('logoTagline');
  const navLogo = document.querySelector('.nav-logo');
  const nav = document.getElementById('nav');
  
  if (!overlay || !logoSvg || !navLogo) return;
  
  const paths = logoSvg.querySelectorAll('path');
  
  if (paths.length === 0) {
    overlay.classList.add('hidden');
    return;
  }

  // Hide nav initially
  gsap.set(nav, { opacity: 0 });
  gsap.set(navLogo, { opacity: 0 });

  // Set initial state - paths invisible
  paths.forEach(path => {
    const length = path.getTotalLength();
    path.style.strokeDasharray = length;
    path.style.strokeDashoffset = length;
    path.style.fill = 'transparent';
    path.style.stroke = '#ffffff';
  });

  // Create timeline
  const tl = gsap.timeline({
    onComplete: () => {
      overlay.classList.add('hidden');
      initScrollAnimations();
    }
  });

  // Draw stroke AND fill simultaneously
  tl.to(paths, {
    strokeDashoffset: 0,
    duration: CONFIG.logo.drawDuration,
    stagger: CONFIG.logo.stagger,
    ease: 'power2.inOut'
  });
  
  // Fill starts slightly after stroke begins
  tl.to(paths, {
    fill: '#ffffff',
    duration: CONFIG.logo.drawDuration * 0.8,
    stagger: CONFIG.logo.stagger,
    ease: 'power2.inOut'
  }, 0.3);

  // Fade in tagline
  if (logoTagline) {
    tl.to(logoTagline, {
      opacity: 1,
      y: 0,
      duration: 0.5,
      ease: 'power2.out'
    }, `-=${CONFIG.logo.drawDuration * 0.3}`);
    
    // Set initial position
    gsap.set(logoTagline, { y: 10 });
  }

  // Hold
  tl.to({}, { duration: CONFIG.logo.holdTime });

  // Fade out tagline before logo moves
  if (logoTagline) {
    tl.to(logoTagline, {
      opacity: 0,
      y: -10,
      duration: 0.3,
      ease: 'power2.in'
    });
  }

  // Calculate positions right before the move (after layout is stable)
  tl.call(() => {
    const navLogoRect = navLogo.getBoundingClientRect();
    const logoSvgRect = logoSvg.getBoundingClientRect();
    
    // Calculate scale based on height
    const scaleRatio = navLogoRect.height / logoSvgRect.height;
    
    // Calculate where the logo needs to go
    const targetCenterX = navLogoRect.left + navLogoRect.width / 2;
    const targetCenterY = navLogoRect.top + navLogoRect.height / 2;
    
    // Current: center of animated logo
    const currentCenterX = logoSvgRect.left + logoSvgRect.width / 2;
    const currentCenterY = logoSvgRect.top + logoSvgRect.height / 2;
    
    // The movement needed
    const moveX = targetCenterX - currentCenterX;
    const moveY = targetCenterY - currentCenterY;

    // Morph to nav position
    gsap.to(logoSvg, {
      scale: scaleRatio,
      x: moveX,
      y: moveY,
      duration: CONFIG.logo.moveDuration,
      ease: 'power3.inOut'
    });

    // Fade out overlay - delayed until logo is nearly in position
    gsap.to(overlay, {
      opacity: 0,
      duration: 0.4,
      delay: CONFIG.logo.moveDuration * 0.6,
      ease: 'power2.out'
    });

    // Fade in nav with logo already visible
    gsap.to(nav, {
      opacity: 1,
      duration: 0.3,
      delay: CONFIG.logo.moveDuration * 0.5,
      ease: 'power2.out'
    });
    
    // Show nav logo right before overlay fades
    gsap.set(navLogo, {
      opacity: 1,
      delay: CONFIG.logo.moveDuration * 0.7
    });
  });

  // Add time for the morph animation
  tl.to({}, { duration: CONFIG.logo.moveDuration + 0.2 });
}

// ========================================
// NAV SCROLL BEHAVIOR
// ========================================
function initNavScroll() {
  const nav = document.getElementById('nav');
  
  ScrollTrigger.create({
    start: 'top -100',
    onUpdate: (self) => {
      if (self.scroll() > 100) {
        nav.classList.add('scrolled');
      } else {
        nav.classList.remove('scrolled');
      }
    }
  });

  // Smooth scroll for nav links
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        gsap.to(window, {
          scrollTo: { y: target, offsetY: 0 },
          duration: 0.6,
          ease: 'power2.out'
        });
      }
    });
  });
}

// ========================================
// SECTION INDICATOR - NUMBERED NAVIGATION
// ========================================
function initSectionIndicator() {
  const sections = document.querySelectorAll('.section');
  const navLinks = document.querySelectorAll('.nav-link');
  const sectionNavItems = document.querySelectorAll('.section-nav-item');

  let currentSection = 'intro';

  sections.forEach(section => {
    const sectionId = section.id;
    const navLink = document.querySelector(`.nav-link[href="#${sectionId}"]`);
    const sectionNavItem = document.querySelector(`.section-nav-item[data-section="${sectionId}"]`);

    ScrollTrigger.create({
      trigger: section,
      start: 'top center',
      end: 'bottom center',
      onEnter: () => {
        if (currentSection !== sectionId) {
          currentSection = sectionId;
          setActiveSection(sectionId);
        }
      },
      onEnterBack: () => {
        if (currentSection !== sectionId) {
          currentSection = sectionId;
          setActiveSection(sectionId);
        }
      },
      onUpdate: (self) => {
        if (navLink) {
          const progress = Math.round(self.progress * 100);
          gsap.to(navLink, {
            '--fill-percent': `${progress}%`,
            duration: 0.1,
            ease: 'none'
          });
        }
      },
      onLeave: () => {
        if (navLink) {
          gsap.to(navLink, { '--fill-percent': '100%', duration: 0.2 });
        }
      },
      onLeaveBack: () => {
        if (navLink) {
          gsap.to(navLink, { '--fill-percent': '0%', duration: 0.2 });
        }
      }
    });
  });

  function setActiveSection(sectionId) {
    // Update numbered nav items
    sectionNavItems.forEach(item => {
      if (item.dataset.section === sectionId) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });

    // Update top nav links
    navLinks.forEach(link => {
      const linkSection = link.getAttribute('href').replace('#', '');
      
      if (linkSection === sectionId) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
        gsap.to(link, { '--fill-percent': '0%', duration: 0.3, ease: 'power2.out' });
      }
    });
  }

  // Handle clicks on numbered nav
  sectionNavItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(`#${item.dataset.section}`);
      if (target) {
        gsap.to(window, {
          scrollTo: { y: target, offsetY: 0 },
          duration: 0.6,
          ease: 'power2.out'
        });
      }
    });
  });
}

// ========================================
// PHOTO WALL - SIMPLE PARALLAX
// ========================================
function initPhotoWall() {
  const photoWall = document.querySelector('.photo-wall-grid');
  
  if (!photoWall) return;

  // Subtle scroll parallax
  gsap.to('.photo-wall-grid', {
    scrollTrigger: {
      trigger: '.section-about',
      start: 'top bottom',
      end: 'bottom top',
      scrub: 1
    },
    y: -50,
    ease: 'none'
  });
}

// ========================================
// PHOTO MARQUEE
// ========================================
function initMarquee() {
  const track = document.querySelector('.marquee-track');
  if (!track) return;
  
  // Clone slides for seamless loop
  const slides = track.innerHTML;
  track.innerHTML = slides + slides;
}

// ========================================
// SCROLL ANIMATIONS
// ========================================
function initScrollAnimations() {
  
  // Intro elements - animate TO visible (they start hidden in CSS)
  const introTl = gsap.timeline();
  
  // Eyebrow first
  introTl.to('.intro-eyebrow', {
    y: 0,
    opacity: 1,
    duration: 0.8,
    ease: 'power3.out'
  }, 0);
  
  // Title lines with stagger
  const introLines = gsap.utils.toArray('.intro-title .line');
  introLines.forEach((line, i) => {
    introTl.to(line, {
      y: 0,
      opacity: 1,
      duration: 1,
      ease: 'power4.out'
    }, i * 0.1);
  });

  introTl.to('.intro-subtitle', {
    y: 0,
    opacity: 1,
    duration: 0.8,
    ease: 'power3.out'
  }, 0.3);

  introTl.to('.section-intro .btn', {
    y: 0,
    opacity: 1,
    duration: 0.8,
    ease: 'power3.out'
  }, 0.5);

  // Intro parallax on scroll - smooth fade
  gsap.to('.section-intro .section-content', {
    scrollTrigger: {
      trigger: '.section-intro',
      start: 'top top',
      end: 'bottom top',
      scrub: 0.5
    },
    y: -80,
    opacity: 0,
    ease: 'none'
  });

  // Products section header
  const productsTitle = document.querySelector('.products-header .section-title');
  const productsSubtitle = document.querySelector('.products-header .section-subtitle');
  
  if (productsTitle) {
    gsap.from(productsTitle, {
      scrollTrigger: {
        trigger: '.products-header',
        start: 'top 80%',
      },
      y: 60,
      opacity: 0,
      duration: 1,
      ease: 'power3.out'
    });
  }
  
  if (productsSubtitle) {
    gsap.from(productsSubtitle, {
      scrollTrigger: {
        trigger: '.products-header',
        start: 'top 80%',
      },
      y: 40,
      opacity: 0,
      duration: 1,
      delay: 0.15,
      ease: 'power3.out'
    });
  }

  // Product items - stagger in with scale
  gsap.from('.product-item', {
    scrollTrigger: {
      trigger: '.products-showcase',
      start: 'top 80%',
    },
    y: 80,
    opacity: 0,
    scale: 0.95,
    duration: 0.8,
    stagger: {
      amount: 0.4,
      from: 'start'
    },
    ease: 'power3.out'
  });

  // Banner items - smooth stagger
  gsap.from('.banner-item', {
    scrollTrigger: {
      trigger: '.section-banner',
      start: 'top 85%',
    },
    y: 40,
    opacity: 0,
    duration: 0.7,
    stagger: 0.08,
    ease: 'power3.out'
  });

  // About section - split animation
  const aboutTitle = document.querySelector('.section-about .section-title');
  const aboutSubtitle = document.querySelector('.section-about .section-subtitle');
  
  if (aboutTitle) {
    gsap.from(aboutTitle, {
      scrollTrigger: {
        trigger: '.section-about',
        start: 'top 75%',
      },
      y: 50,
      opacity: 0,
      duration: 1,
      ease: 'power3.out'
    });
  }
  
  if (aboutSubtitle) {
    gsap.from(aboutSubtitle, {
      scrollTrigger: {
        trigger: '.section-about',
        start: 'top 75%',
      },
      y: 30,
      opacity: 0,
      duration: 1,
      delay: 0.1,
      ease: 'power3.out'
    });
  }

  gsap.from('.about-text', {
    scrollTrigger: {
      trigger: '.about-grid',
      start: 'top 70%',
    },
    x: -60,
    opacity: 0,
    duration: 1,
    ease: 'power3.out'
  });

  // Stats - counting animation with stagger
  const stats = gsap.utils.toArray('.stat');
  stats.forEach((stat, i) => {
    const numberEl = stat.querySelector('.stat-number');
    const target = parseInt(numberEl.dataset.count);
    
    ScrollTrigger.create({
      trigger: stat,
      start: 'top 80%',
      onEnter: () => {
        gsap.from(stat, {
          y: 40,
          opacity: 0,
          duration: 0.6,
          delay: i * 0.1,
          ease: 'power3.out'
        });
        
        gsap.to(numberEl, {
          innerHTML: target,
          duration: 2,
          delay: i * 0.1 + 0.3,
          ease: 'power2.out',
          snap: { innerHTML: 1 },
          onUpdate: function() {
            numberEl.innerHTML = Math.round(parseFloat(numberEl.innerHTML)) + '+';
          }
        });
      },
      once: true
    });
  });

  // Contact section
  const contactTitle = document.querySelector('.section-contact .section-title');
  
  if (contactTitle) {
    gsap.from(contactTitle, {
      scrollTrigger: {
        trigger: '.section-contact',
        start: 'top 75%',
      },
      y: 50,
      opacity: 0,
      duration: 1,
      ease: 'power3.out'
    });
  }

  gsap.from('.contact-info', {
    scrollTrigger: {
      trigger: '.contact-grid',
      start: 'top 75%',
    },
    x: -50,
    opacity: 0,
    duration: 0.9,
    ease: 'power3.out'
  });

  gsap.from('.contact-form', {
    scrollTrigger: {
      trigger: '.contact-grid',
      start: 'top 75%',
    },
    x: 50,
    opacity: 0,
    duration: 0.9,
    delay: 0.15,
    ease: 'power3.out'
  });

  // Smooth scroll for nav links
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        gsap.to(window, {
          scrollTo: { y: target, offsetY: 0 },
          duration: 0.6,
          ease: 'power2.out'
        });
      }
    });
  });
}

// ========================================
// INITIALIZE
// ========================================
document.addEventListener('DOMContentLoaded', () => {
  initLogoAnimation();
  initNavScroll();
  initSectionIndicator();
  initScrollIndicator();
  initPhotoWall();
  initMarquee();
});

// ========================================
// CUSTOM SCROLL INDICATOR
// ========================================
function initScrollIndicator() {
  const scrollDot = document.getElementById('scrollDot');
  const scrollTrack = document.querySelector('.scroll-track');
  
  if (!scrollDot || !scrollTrack) return;
  
  const trackHeight = scrollTrack.offsetHeight;
  const dotHeight = scrollDot.offsetHeight;
  const maxTravel = trackHeight - dotHeight;
  
  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollPercent = scrollTop / docHeight;
    
    const dotPosition = scrollPercent * maxTravel;
    scrollDot.style.top = `${dotPosition}px`;
  });
}