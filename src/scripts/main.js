import { 
  createIcons, 
  ArrowRight, 
  ArrowUpRight, 
  Check, 
  ChevronRight, 
  Menu, 
  X, 
  Compass, 
  ShieldCheck, 
  HeartHandshake, 
  Sparkles, 
  Feather, 
  Users, 
  Award, 
  BookOpen, 
  Layers,
  MessageCircle,
  Instagram,
  FileText,
  ExternalLink,
  Mic,
  Wrench,
  Handshake,
  User,
  Mail
} from 'lucide';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { initEmblemAnimation } from './emblem.js';
import { initHeroEmblem } from './hero-emblem.js';
import { initPillarsInteractive } from './pillars.js';
import { initMethodologySequence } from './methodology.js';
import { initEventsModule } from './events.js';
import { initJoinForm } from './join-form.js';

gsap.registerPlugin(ScrollTrigger);

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons
  createIcons({
    icons: {
      ArrowRight,
      ArrowUpRight,
      Check,
      ChevronRight,
      Menu,
      X,
      Compass,
      ShieldCheck,
      HeartHandshake,
      Sparkles,
      Feather,
      Users,
      Award,
      BookOpen,
      Layers,
      MessageCircle,
      Instagram,
      FileText,
      ExternalLink,
      Mic,
      Wrench,
      Handshake,
      User,
      Mail
    }
  });

  // Content-Measured Adaptive Header (prevents overlap at ANY viewport, zoom, or font size)
  const siteHeader = document.getElementById('site-header');
  const navContainer = siteHeader ? siteHeader.querySelector('.nav-container') : null;
  const mobileToggle = document.getElementById('mobile-toggle-btn');
  const mobileDrawer = document.getElementById('mobile-menu-drawer');
  const mobileClose = document.getElementById('mobile-close-btn');

  let lastMeasuredWidth = 0;

  function updateHeaderLayout(forceMeasure = false) {
    if (!siteHeader || !navContainer) return;
    const currentWidth = siteHeader.clientWidth;
    const wasWide = siteHeader.classList.contains('is-wide');

    // Only re-measure inline fit when currently wide, forced, or when the header grew wider
    if (!forceMeasure && !wasWide && currentWidth <= lastMeasuredWidth) return;
    lastMeasuredWidth = currentWidth;

    siteHeader.classList.add('is-measuring');
    siteHeader.classList.add('is-wide');

    const navMenuEl = navContainer.querySelector('.nav-menu');
    const brandEl = navContainer.querySelector('.brand-identity');
    const actionsEl = navContainer.querySelector('.nav-actions');
    const MIN_GAP = 16;

    let fits = navContainer.scrollWidth <= navContainer.clientWidth;
    if (fits && brandEl && navMenuEl && actionsEl) {
      const bRect = brandEl.getBoundingClientRect();
      const mRect = navMenuEl.getBoundingClientRect();
      const aRect = actionsEl.getBoundingClientRect();
      const cRect = navContainer.getBoundingClientRect();
      const style = getComputedStyle(navContainer);
      const padRight = parseFloat(style.paddingRight) || 0;
      fits =
        mRect.left - bRect.right >= MIN_GAP &&
        aRect.left - mRect.right >= MIN_GAP &&
        aRect.right <= cRect.right - padRight + 1;
    }

    if (!fits) {
      siteHeader.classList.remove('is-wide');
    } else if (mobileDrawer && mobileDrawer.classList.contains('is-open')) {
      closeMobileMenu();
    }

    requestAnimationFrame(() => {
      siteHeader.classList.remove('is-measuring');
    });
  }

  // Run immediately after icons render, after web fonts load, and on container resize
  updateHeaderLayout(true);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => updateHeaderLayout(true));
  }
  if ('ResizeObserver' in window && siteHeader) {
    const headerRO = new ResizeObserver(() => updateHeaderLayout(false));
    headerRO.observe(siteHeader);
  }
  window.addEventListener('orientationchange', () => {
    setTimeout(() => updateHeaderLayout(true), 120);
  });

  // Mobile Navigation Drawer Controller

  function openMobileMenu() {
    if (!mobileDrawer || !mobileToggle) return;
    mobileDrawer.classList.add('is-open');
    document.body.classList.add('nav-open');
    mobileToggle.setAttribute('aria-expanded', 'true');
    mobileToggle.setAttribute('aria-label', 'Close Navigation Menu');
    
    // Toggle icons if both are present in toggle
    const menuIcon = mobileToggle.querySelector('[data-lucide="menu"], .lucide-menu');
    const xIcon = mobileToggle.querySelector('[data-lucide="x"], .lucide-x');
    if (menuIcon && xIcon) {
      menuIcon.style.display = 'none';
      xIcon.style.display = 'block';
    }

    // Focus first link in drawer
    const firstLink = mobileDrawer.querySelector('a, button');
    if (firstLink) firstLink.focus();
  }

  function closeMobileMenu() {
    if (!mobileDrawer || !mobileToggle) return;
    mobileDrawer.classList.remove('is-open');
    document.body.classList.remove('nav-open');
    mobileToggle.setAttribute('aria-expanded', 'false');
    mobileToggle.setAttribute('aria-label', 'Open Navigation Menu');
    
    // Toggle icons back
    const menuIcon = mobileToggle.querySelector('[data-lucide="menu"], .lucide-menu');
    const xIcon = mobileToggle.querySelector('[data-lucide="x"], .lucide-x');
    if (menuIcon && xIcon) {
      menuIcon.style.display = 'block';
      xIcon.style.display = 'none';
    }
  }

  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.contains('is-open');
      if (isOpen) {
        closeMobileMenu();
      } else {
        openMobileMenu();
      }
    });

    // Close when clicking any link inside drawer
    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        closeMobileMenu();
      });
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
        closeMobileMenu();
        mobileToggle.focus();
      }
    });
  }

  if (mobileClose && mobileDrawer) {
    mobileClose.addEventListener('click', () => {
      closeMobileMenu();
      if (mobileToggle) mobileToggle.focus();
    });
  }

  // Active Link Highlighting + aria-current="page"
  const currentPath = window.location.pathname;
  document.querySelectorAll('.nav-link, .mobile-nav-link').forEach((link) => {
    const href = link.getAttribute('href');
    const isMatch =
      href === currentPath ||
      ((currentPath === '/' || currentPath === '') && href === 'index.html') ||
      (href && href !== '/' && currentPath.endsWith(href));
    if (isMatch) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
  });

  // Initialize Page Modules
  initEmblemAnimation();
  initHeroEmblem();
  initPillarsInteractive();
  initMethodologySequence();
  initEventsModule();
  initJoinForm();

  // GSAP Cinematic Reveal Animations (safe on all screen sizes & orientations)
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReducedMotion) {
    gsap.utils.toArray('.reveal-up').forEach((elem) => {
      gsap.fromTo(
        elem,
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: elem,
            start: 'top 95%',
            once: true
          }
        }
      );
    });

    // Hero entrance animation
    const heroElements = document.querySelectorAll('.hero-anim-item');
    if (heroElements.length) {
      gsap.from(heroElements, {
        y: 28,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: 'power3.out',
        delay: 0.08,
        clearProps: 'transform,opacity'
      });
    }

    // Refresh ScrollTrigger when images load or screen resizes/rotates
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => ScrollTrigger.refresh(), 180);
    });
    window.addEventListener('load', () => ScrollTrigger.refresh());
  }
});
