/**
 * SHERIF TAMER MOHAMED — JUNIOR FRONT-END DEVELOPER (ANGULAR)
 * Features:
 * 1. Dynamic 3D WebGL Background (Three.js with Canvas fallback)
 * 2. Bi-directional Scroll Fade (Fade in on scroll down, fade out on scroll up)
 * 3. Custom Cursor Follower
 * 4. Project Filtering & Interactive Modal Dialog
 * 5. Clipboard Copy (Email & Phone) & Contact Form Handling
 */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  // --------------------------------------------------------------------------
  // 1. Dynamic Footer Year
  // --------------------------------------------------------------------------
  const currentYearEl = document.getElementById('currentYear');
  if (currentYearEl) {
    currentYearEl.textContent = new Date().getFullYear();
  }

  // --------------------------------------------------------------------------
  // 2. Dynamic 3D Background (Three.js with Canvas 2D Fallback)
  // --------------------------------------------------------------------------
  const init3DBackground = () => {
    const canvas = document.getElementById('bg3d');
    if (!canvas) return;

    if (typeof THREE !== 'undefined') {
      // Setup Three.js WebGL Scene
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(
        60,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
      );
      camera.position.z = 45;

      const renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        alpha: true,
        antialias: true,
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);

      // --- 3D Particle Starfield / Constellation (Subtle, Background-Only) ---
      const particleCount = 1200;
      const positions = new Float32Array(particleCount * 3);

      for (let i = 0; i < particleCount * 3; i += 3) {
        positions[i] = (Math.random() - 0.5) * 180;
        positions[i + 1] = (Math.random() - 0.5) * 160;
        // Keep particles behind the content layer (deep in Z)
        positions[i + 2] = -Math.random() * 120 - 10;
      }

      const particleGeometry = new THREE.BufferGeometry();
      particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

      const particleMaterial = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.65,
        transparent: true,
        opacity: 0.25,
        blending: THREE.AdditiveBlending,
      });

      const particleSystem = new THREE.Points(particleGeometry, particleMaterial);
      scene.add(particleSystem);

      // --- 3D Geometric Wireframe Object ---
      const outerGeo = new THREE.IcosahedronGeometry(18, 2);
      const outerMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        wireframe: true,
        transparent: true,
        opacity: 0.08,
      });
      const outerMesh = new THREE.Mesh(outerGeo, outerMat);
      scene.add(outerMesh);

      const innerGeo = new THREE.OctahedronGeometry(10, 1);
      const innerMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        wireframe: true,
        transparent: true,
        opacity: 0.15,
      });
      const innerMesh = new THREE.Mesh(innerGeo, innerMat);
      scene.add(innerMesh);

      // Theme Synchronization for Three.js
      const update3DTheme = (theme) => {
        const isLight = theme === 'light';
        if (isLight) {
          particleMaterial.color.setHex(0x1a1a1a);
          particleMaterial.opacity = 0.20;
          particleMaterial.blending = THREE.NormalBlending;
          outerMat.color.setHex(0x1a1a1a);
          outerMat.opacity = 0.08;
          innerMat.color.setHex(0x1a1a1a);
          innerMat.opacity = 0.12;
        } else {
          particleMaterial.color.setHex(0xffffff);
          particleMaterial.opacity = 0.25;
          particleMaterial.blending = THREE.AdditiveBlending;
          outerMat.color.setHex(0xffffff);
          outerMat.opacity = 0.08;
          innerMat.color.setHex(0xffffff);
          innerMat.opacity = 0.15;
        }
        particleMaterial.needsUpdate = true;
        outerMat.needsUpdate = true;
        innerMat.needsUpdate = true;
      };
      window._update3DTheme = update3DTheme;

      // Sync with currently active theme
      const initialTheme = document.documentElement.getAttribute('data-theme') || 'dark';
      update3DTheme(initialTheme);

      // Position geometry tastefully in the background
      outerMesh.position.set(24, 6, -30);
      innerMesh.position.set(24, 6, -30);

      // --- Mouse Parallax & Scroll Reactivity ---
      let mouseX = 0;
      let mouseY = 0;
      let targetMouseX = 0;
      let targetMouseY = 0;

      window.addEventListener('mousemove', (e) => {
        targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
        targetMouseY = -(e.clientY / window.innerHeight - 0.5) * 2;
      });

      // Resize Handler
      window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      });

      // Animation Loop
      let clock = new THREE.Clock();

      const animate = () => {
        requestAnimationFrame(animate);

        const elapsedTime = clock.getElapsedTime();
        const scrollY = window.pageYOffset || document.documentElement.scrollTop;

        // Smooth mouse lerp
        mouseX += (targetMouseX - mouseX) * 0.05;
        mouseY += (targetMouseY - mouseY) * 0.05;

        // Rotate wireframe meshes dynamically
        outerMesh.rotation.x = elapsedTime * 0.15 + scrollY * 0.0015;
        outerMesh.rotation.y = elapsedTime * 0.2 + scrollY * 0.002;
        outerMesh.rotation.z = mouseX * 0.3;

        innerMesh.rotation.x = -elapsedTime * 0.25 - scrollY * 0.002;
        innerMesh.rotation.y = -elapsedTime * 0.3 - scrollY * 0.0025;

        // Particle field rotation and scroll glide
        particleSystem.rotation.y = elapsedTime * 0.03 + mouseX * 0.1;
        particleSystem.rotation.x = mouseY * 0.08;

        // Camera reacts to scroll depth
        camera.position.y = -scrollY * 0.012;
        camera.position.x = mouseX * 3;

        renderer.render(scene, camera);
      };

      animate();
    } else {
      // Fallback: 2D Canvas 3D-projected particle mesh
      const ctx = canvas.getContext('2d');
      let width = (canvas.width = window.innerWidth);
      let height = (canvas.height = window.innerHeight);

      const dots = [];
      const numDots = 80;

      for (let i = 0; i < numDots; i++) {
        dots.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.6,
          vy: (Math.random() - 0.5) * 0.6,
          radius: Math.random() * 1.8 + 0.5,
        });
      }

      window.addEventListener('resize', () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
      });

      window._update3DTheme = () => {
        // Automatically picks up active theme in drawCanvas
      };

      const drawCanvas = () => {
        ctx.clearRect(0, 0, width, height);
        const isLight = document.documentElement.getAttribute('data-theme') === 'light';

        for (let i = 0; i < dots.length; i++) {
          const d = dots[i];
          d.x += d.vx;
          d.y += d.vy;

          if (d.x < 0 || d.x > width) d.vx *= -1;
          if (d.y < 0 || d.y > height) d.vy *= -1;

          ctx.beginPath();
          ctx.arc(d.x, d.y, d.radius, 0, Math.PI * 2);
          ctx.fillStyle = isLight ? 'rgba(0, 0, 0, 0.35)' : 'rgba(255, 255, 255, 0.5)';
          ctx.fill();

          for (let j = i + 1; j < dots.length; j++) {
            const d2 = dots[j];
            const dist = Math.hypot(d.x - d2.x, d.y - d2.y);
            if (dist < 120) {
              ctx.beginPath();
              ctx.moveTo(d.x, d.y);
              ctx.lineTo(d2.x, d2.y);
              ctx.strokeStyle = isLight
                ? `rgba(0, 0, 0, ${0.08 * (1 - dist / 120)})`
                : `rgba(255, 255, 255, ${0.12 * (1 - dist / 120)})`;
              ctx.stroke();
            }
          }
        }
        requestAnimationFrame(drawCanvas);
      };
      drawCanvas();
    }
  };

  init3DBackground();

  // --------------------------------------------------------------------------
  // 3. Bi-directional Scroll Fade (Fade in when scroll down, fade out when scroll up)
  // --------------------------------------------------------------------------
  const fadeElements = document.querySelectorAll('.scroll-fade');

  const updateScrollFade = () => {
    const windowHeight = window.innerHeight;
    const revealOffset = 60; // Offset from top & bottom edges

    fadeElements.forEach((el) => {
      const rect = el.getBoundingClientRect();

      // If the element is currently visible inside the viewport bounds
      if (rect.top < windowHeight - revealOffset && rect.bottom > revealOffset) {
        el.classList.add('is-visible');
        el.classList.remove('is-hidden-bottom', 'is-hidden-top');
      } else if (rect.top >= windowHeight - revealOffset) {
        // Below the viewport: fades out as user scrolls up away from it
        el.classList.remove('is-visible');
        el.classList.add('is-hidden-bottom');
        el.classList.remove('is-hidden-top');
      } else if (rect.bottom <= revealOffset) {
        // Above the viewport: fades out as user scrolls down past it
        el.classList.remove('is-visible');
        el.classList.add('is-hidden-top');
        el.classList.remove('is-hidden-bottom');
      }
    });
  };

  window.addEventListener('scroll', updateScrollFade, { passive: true });
  window.addEventListener('resize', updateScrollFade, { passive: true });
  // Initial checks
  updateScrollFade();
  setTimeout(updateScrollFade, 120);

  // --------------------------------------------------------------------------
  // 4. Custom Cursor Follower (Desktop only)
  // --------------------------------------------------------------------------
  const cursorDot = document.getElementById('cursorDot');
  const cursorCircle = document.getElementById('cursorCircle');

  if (cursorDot && cursorCircle && window.matchMedia('(hover: hover)').matches) {
    let mouseX = -100;
    let mouseY = -100;
    let circleX = -100;
    let circleY = -100;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursorDot.style.left = `${mouseX}px`;
      cursorDot.style.top = `${mouseY}px`;
    });

    // Smooth lerp follow for the outer circle
    const renderCursor = () => {
      circleX += (mouseX - circleX) * 0.18;
      circleY += (mouseY - circleY) * 0.18;
      cursorCircle.style.left = `${circleX}px`;
      cursorCircle.style.top = `${circleY}px`;
      requestAnimationFrame(renderCursor);
    };
    requestAnimationFrame(renderCursor);

    // Interactive Hover expansion
    const interactiveElements = document.querySelectorAll(
      'a, button, input, textarea, .filter-btn, .project-card, .principle-card, .about-photo-card'
    );
    interactiveElements.forEach((el) => {
      el.addEventListener('mouseenter', () => cursorCircle.classList.add('cursor-hover'));
      el.addEventListener('mouseleave', () => cursorCircle.classList.remove('cursor-hover'));
    });
  }

  // --------------------------------------------------------------------------
  // 5. Mobile Navigation Drawer
  // --------------------------------------------------------------------------
  const menuToggle = document.getElementById('menuToggle');
  const navMenu = document.getElementById('navMenu');
  const navLinks = document.querySelectorAll('.nav-link');

  if (menuToggle && navMenu) {
    menuToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('open');
      menuToggle.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close menu when a link is clicked
    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
        menuToggle.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }

  // --------------------------------------------------------------------------
  // 6. Active Nav Link on Scroll
  // --------------------------------------------------------------------------
  const sections = document.querySelectorAll('section[id]');
  const highlightNavOnScroll = () => {
    const scrollY = window.pageYOffset;

    sections.forEach((current) => {
      const sectionHeight = current.offsetHeight;
      const sectionTop = current.offsetTop - 120;
      const sectionId = current.getAttribute('id');
      const navItem = document.querySelector(`.nav-link[href*="${sectionId}"]`);

      if (navItem) {
        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
          navItem.classList.add('active');
        } else {
          navItem.classList.remove('active');
        }
      }
    });
  };
  window.addEventListener('scroll', highlightNavOnScroll, { passive: true });

  // --------------------------------------------------------------------------
  // 7. Toast Notifications & Clipboard Copy (Email & Phone)
  // --------------------------------------------------------------------------
  const toast = document.getElementById('toast');
  const toastMessage = document.getElementById('toastMessage');
  let toastTimer = null;

  const showToast = (message) => {
    if (!toast) return;
    toastMessage.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 3200);
  };

  // Copy Email
  const copyEmailBtn = document.getElementById('copyEmailBtn');
  const copyBtnText = document.getElementById('copyBtnText');
  const emailText = document.getElementById('emailText');

  if (copyEmailBtn && emailText) {
    copyEmailBtn.addEventListener('click', async () => {
      const email = emailText.textContent.trim();
      try {
        await navigator.clipboard.writeText(email);
        if (copyBtnText) copyBtnText.textContent = 'Copied!';
        showToast(`Email copied: ${email}`);
        setTimeout(() => {
          if (copyBtnText) copyBtnText.textContent = 'Copy';
        }, 2000);
      } catch (err) {
        showToast(`Email: ${email}`);
      }
    });
  }

  // Copy Phone
  const copyPhoneBtn = document.getElementById('copyPhoneBtn');
  const copyPhoneBtnText = document.getElementById('copyPhoneBtnText');
  const phoneText = document.getElementById('phoneText');

  if (copyPhoneBtn && phoneText) {
    copyPhoneBtn.addEventListener('click', async () => {
      const phone = phoneText.textContent.trim();
      try {
        await navigator.clipboard.writeText(phone);
        if (copyPhoneBtnText) copyPhoneBtnText.textContent = 'Copied!';
        showToast(`Phone number copied: ${phone}`);
        setTimeout(() => {
          if (copyPhoneBtnText) copyPhoneBtnText.textContent = 'Copy';
        }, 2000);
      } catch (err) {
        showToast(`Phone: ${phone}`);
      }
    });
  }

  // Resume Download Button feedback
  const downloadCvBtn = document.getElementById('downloadCvBtn');
  if (downloadCvBtn) {
    downloadCvBtn.addEventListener('click', () => {
      showToast('Opening Sherif Tamer Mohamed C.V (PDF)...');
    });
  }

  // --------------------------------------------------------------------------
  // 8. Dark & Light Mode Theme Engine
  // --------------------------------------------------------------------------
  const themeToggleBtn = document.getElementById('themeToggleBtn');

  const applyTheme = (theme, save = true) => {
    document.documentElement.setAttribute('data-theme', theme);
    if (save) {
      try {
        localStorage.setItem('sherif_theme', theme);
      } catch (err) {
        console.warn('localStorage error:', err);
      }
    }
    if (typeof window._update3DTheme === 'function') {
      window._update3DTheme(theme);
    }
  };

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'dark';
      const nextTheme = current === 'dark' ? 'light' : 'dark';
      applyTheme(nextTheme, true);
      showToast(nextTheme === 'light' ? 'Switched to Light Mode ☀' : 'Switched to Dark Mode 🌙');
    });
  }

  // Listen to OS system preference changes (if user hasn't explicitly set a preference)
  if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', (e) => {
      try {
        if (!localStorage.getItem('sherif_theme')) {
          applyTheme(e.matches ? 'light' : 'dark', false);
        }
      } catch (err) {}
    });
  }

  // --------------------------------------------------------------------------
  // 9. Contact Form Handling with Validation
  // --------------------------------------------------------------------------
  const contactForm = document.getElementById('contactForm');
  const submitBtn = document.getElementById('submitBtn');
  const formStatus = document.getElementById('formStatus');

  if (contactForm) {
    const nameInput = document.getElementById('userName');
    const emailInput = document.getElementById('userEmail');
    const messageInput = document.getElementById('userMessage');

    const validateEmail = (email) => {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    };

    const clearErrors = () => {
      document.querySelectorAll('.form-group').forEach((g) => g.classList.remove('has-error'));
      if (formStatus) formStatus.textContent = '';
    };

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      clearErrors();

      let isValid = true;

      if (!nameInput.value.trim()) {
        nameInput.closest('.form-group').classList.add('has-error');
        isValid = false;
      }

      if (!emailInput.value.trim() || !validateEmail(emailInput.value.trim())) {
        emailInput.closest('.form-group').classList.add('has-error');
        isValid = false;
      }

      if (!messageInput.value.trim()) {
        messageInput.closest('.form-group').classList.add('has-error');
        isValid = false;
      }

      if (!isValid) return;

      // Simulate sending
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span>Sending...</span>`;

      setTimeout(() => {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `
          <span>Send Message</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
        `;

        contactForm.reset();
        showToast('Message sent to Sherif Tamer Mohamed successfully!');
        if (formStatus) {
          formStatus.className = 'form-status success';
          formStatus.textContent = '✓ Message sent successfully. Thank you!';
        }
      }, 900);
    });
  }
});
