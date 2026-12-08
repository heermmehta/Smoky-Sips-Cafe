/* ==========================================================================
   SMOKY SIPS - Unified 3D Game-HUD Interactive Script (script.js)
   Created by Heer Mehta - All Rights Reserved (2026)
   Note for future developers: If you are modifying this code, please note
   that this script and website were originally created by Heer Mehta.
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice = window.matchMedia('(hover: none), (pointer: coarse)').matches;

  /* ------------------------------------------------------------------------
     1. CURSOR-FOLLOWING BRIGHT GLOW (--mouse-x & --mouse-y via rAF)
     ------------------------------------------------------------------------ */
  function initCursorGlow() {
    const glow = document.querySelector('.cursor-glow');
    if (!glow || isTouchDevice) return;

    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.3;
    let currentX = targetX;
    let currentY = targetY;
    let rafId = null;

    const tick = () => {
      currentX += (targetX - currentX) * 0.14;
      currentY += (targetY - currentY) * 0.14;
      glow.style.setProperty('--mouse-x', `${currentX.toFixed(1)}px`);
      glow.style.setProperty('--mouse-y', `${currentY.toFixed(1)}px`);

      if (Math.abs(targetX - currentX) > 0.3 || Math.abs(targetY - currentY) > 0.3) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    window.addEventListener('pointermove', (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!rafId) rafId = requestAnimationFrame(tick);
    }, { passive: true });
  }

  /* ------------------------------------------------------------------------
     2. LIVE CAFE STATUS RADAR (Asia/Kolkata IST)
     ------------------------------------------------------------------------ */
  function updateCafeRadar() {
    const badges = document.querySelectorAll('[data-status-badge]');
    if (!badges.length) return;

    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Kolkata',
      weekday: 'short',
      hour: '2-digit',
      hour12: false
    }).formatToParts(new Date());

    const map = {};
    parts.forEach((p) => { map[p.type] = p.value; });

    const weekday = map.weekday;
    const hour = parseInt(map.hour, 10);

    let label = 'OPENS AT 6:00 PM';
    let isOpen = false;

    if (weekday === 'Tue') {
      label = 'CLOSED TUESDAYS • OPENS WED 6 PM';
      isOpen = false;
    } else if (weekday === 'Wed' && hour < 2) {
      label = 'OPENS AT 6:00 PM';
      isOpen = false;
    } else if (hour >= 18 || hour < 2) {
      label = 'OPEN TONIGHT • 6 PM – 2 AM';
      isOpen = true;
    } else {
      label = 'OPENS AT 6:00 PM';
      isOpen = false;
    }

    badges.forEach((badge) => {
      const textEl = badge.querySelector('.status-text');
      if (textEl) textEl.textContent = label;
      badge.classList.toggle('is-open', isOpen);
      badge.classList.toggle('is-closed', !isOpen);
    });
  }

  /* ------------------------------------------------------------------------
     3. MOBILE DRAWER NAVIGATION
     ------------------------------------------------------------------------ */
  function initMobileDrawer() {
    const toggleBtn = document.querySelector('[data-menu-toggle]');
    const drawer = document.querySelector('[data-mobile-drawer]');
    if (!toggleBtn || !drawer) return;

    const closeDrawer = () => {
      drawer.classList.remove('open');
      toggleBtn.setAttribute('aria-expanded', 'false');
    };

    toggleBtn.addEventListener('click', () => {
      const isOpen = drawer.classList.toggle('open');
      toggleBtn.setAttribute('aria-expanded', String(isOpen));
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeDrawer();
    });
  }

  /* ------------------------------------------------------------------------
     4. 3D PERSPECTIVE CARD TILT + SPECULAR LIGHT SHEEN
     ------------------------------------------------------------------------ */
  function initTiltCards() {
    if (isTouchDevice || prefersReducedMotion) return;

    document.querySelectorAll('[data-tilt]').forEach((card) => {
      const maxTilt = parseFloat(card.dataset.tiltMax || '7');

      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        const rotateY = (x - 0.5) * maxTilt * 2;
        const rotateX = (0.5 - y) * maxTilt * 2;

        card.style.setProperty('--sheen-x', `${(x * 100).toFixed(1)}%`);
        card.style.setProperty('--sheen-y', `${(y * 100).toFixed(1)}%`);
        card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(8px)`;
      });

      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });

      card.addEventListener('focus', () => {
        card.style.setProperty('--sheen-x', '50%');
        card.style.setProperty('--sheen-y', '32%');
      });

      card.addEventListener('blur', () => {
        card.style.transform = '';
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. INTERSECTION OBSERVER 3D ENTRY REVEALS & BACK-TO-TOP THRUSTER
     ------------------------------------------------------------------------ */
  function initRevealsAndThruster() {
    const reveals = document.querySelectorAll('.reveal');
    if (reveals.length && 'IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12 });

      reveals.forEach((el) => observer.observe(el));
    } else {
      reveals.forEach((el) => el.classList.add('is-visible'));
    }

    const thruster = document.querySelector('[data-back-to-top]');
    if (thruster) {
      window.addEventListener('scroll', () => {
        thruster.classList.toggle('visible', window.scrollY > 360);
      }, { passive: true });

      thruster.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  /* ------------------------------------------------------------------------
     6. INTERACTIVE "FIND YOUR MIDNIGHT MATCH" WIDGET
     ------------------------------------------------------------------------ */
  function initMoodMatcher() {
    const widgets = document.querySelectorAll('[data-mood-matcher]');
    if (!widgets.length) return;

    const moodData = {
      study: [
        {
          type: 'SPECIALIZED COFFEE • ★ CHEF\'S SPECIAL',
          title: 'OG Vietnamese',
          desc: 'Dark-roast Vietnamese Robusta slow-dripped via phin filter over sweetened condensed milk and ice.',
          link: 'menu.html#specialized-coffees'
        },
        {
          type: 'ICED COFFEE • VEGAN OPTION',
          title: 'Iced Latte',
          desc: 'Freshly pulled double shot of espresso, chilled milk (or plant milk on request), and crystal ice cubes.',
          link: 'menu.html#iced-coffees'
        },
        {
          type: 'VEG QUICK BITE • 100% VEG',
          title: 'Tandoori Paneer & Jalapeno Panini',
          desc: 'Grilled ciabatta/focaccia panini with tandoori paneer, pickled jalapenos, mozzarella, and chaat masala.',
          link: 'menu.html#quick-bites'
        }
      ],
      gaming: [
        {
          type: 'ICED COFFEE • ★ CHEF\'S SPECIAL',
          title: 'Pistachio Iced Latte',
          desc: 'Signature double espresso, house-blended roasted pistachio paste, chilled milk, and crushed pistachio.',
          link: 'menu.html#iced-coffees'
        },
        {
          type: 'SPECIALIZED COFFEE • 100% VEG',
          title: 'Salted Caramel Cold Coffee',
          desc: 'Chilled espresso blended with milk, creamy ice cream, caramel sauce, and a pinch of sea salt.',
          link: 'menu.html#specialized-coffees'
        },
        {
          type: 'VEG QUICK BITE • JAIN OPTION',
          title: 'Classic Loaded Nachos',
          desc: 'Crispy corn tortilla chips, warm cheddar queso, fresh salsa (Jain option available), olives, and jalapenos.',
          link: 'menu.html#quick-bites'
        }
      ],
      creamy: [
        {
          type: 'ICED COFFEE • 100% VEG',
          title: 'Vanilla Spanish Latte',
          desc: 'Double espresso, sweetened condensed milk, chilled milk, pure vanilla bean syrup, and ice cubes.',
          link: 'menu.html#iced-coffees'
        },
        {
          type: 'ICED COFFEE • 100% VEG',
          title: 'Caramel Latte',
          desc: 'Double espresso shot, chilled milk, velvety caramel syrup, and ice cubes with a light caramel drizzle.',
          link: 'menu.html#iced-coffees'
        },
        {
          type: 'VEG QUICK BITE • 100% VEG',
          title: 'Peri-Peri Cheese Garlic Pull-Apart',
          desc: 'Scored artisan bread loaf with salted garlic-coriander butter, mozzarella-cheddar, and peri-peri spice.',
          link: 'menu.html#quick-bites'
        }
      ],
      bold: [
        {
          type: 'SPECIALIZED COFFEE • ★ CHEF\'S SPECIAL',
          title: 'Yuen Yeung',
          desc: 'Classic Hong Kong fusion of strong brewed black tea, bold coffee, sweetened condensed milk, and ice.',
          link: 'menu.html#specialized-coffees'
        },
        {
          type: 'SPECIALIZED COFFEE • VEGAN OPTION',
          title: 'Salty Canadian',
          desc: 'Double espresso, pure Canadian maple syrup, chilled milk, ice cubes, and a pinch of flaky sea salt.',
          link: 'menu.html#specialized-coffees'
        },
        {
          type: 'VEG QUICK BITE • VEGAN OPTION',
          title: 'Pesto & Sun-Dried Tomato Bruschetta',
          desc: 'Olive-oil toasted baguette slices, fresh basil pesto, chopped tomatoes, black olives, and oregano.',
          link: 'menu.html#quick-bites'
        }
      ]
    };

    widgets.forEach((widget) => {
      const chips = widget.querySelectorAll('[data-mood]');
      const grid = widget.querySelector('[data-matcher-grid]');
      if (!grid) return;

      const renderMood = (key) => {
        const items = moodData[key];
        if (!items) return;

        chips.forEach((c) => {
          const isActive = c.dataset.mood === key;
          c.classList.toggle('active', isActive);
          c.setAttribute('aria-selected', String(isActive));
        });

        grid.innerHTML = items.map((item) => `
          <div class="matcher-card">
            <div>
              <span class="matcher-type">${item.type}</span>
              <h3 class="matcher-title">${item.title}</h3>
              <p class="matcher-desc">${item.desc}</p>
            </div>
            <div>
              <a href="${item.link}" class="btn btn-secondary btn-sm">View on Full Menu</a>
            </div>
          </div>
        `).join('');
      };

      chips.forEach((chip) => {
        chip.addEventListener('click', () => renderMood(chip.dataset.mood));
      });

      renderMood('study');
    });
  }

  /* ------------------------------------------------------------------------
     7. MENU.HTML - CATEGORY TABS & DIETARY FILTERS
     ------------------------------------------------------------------------ */
  function initMenuFilters() {
    const menuRoot = document.querySelector('[data-menu-root]');
    if (!menuRoot) return;

    const categoryTabs = menuRoot.querySelectorAll('[data-cat-tab]');
    const dietPills = menuRoot.querySelectorAll('[data-diet-pill]');
    const categoryBlocks = menuRoot.querySelectorAll('[data-cat-block]');
    const emptyState = menuRoot.querySelector('[data-empty-menu]');

    let activeCat = 'all';
    let activeDiet = 'all';

    const applyFilters = () => {
      let visibleCount = 0;

      categoryBlocks.forEach((block) => {
        const blockCat = block.dataset.catBlock;
        const matchesBlock = activeCat === 'all' || activeCat === blockCat;
        let blockVisible = 0;

        block.querySelectorAll('[data-menu-item]').forEach((item) => {
          const itemDiets = (item.dataset.diets || '').split(',').map((s) => s.trim());
          const matchesDiet = activeDiet === 'all' || itemDiets.includes(activeDiet);
          const show = matchesBlock && matchesDiet;

          item.style.display = show ? '' : 'none';
          if (show) {
            blockVisible += 1;
            visibleCount += 1;
          }
        });

        block.style.display = blockVisible > 0 ? '' : 'none';
      });

      if (emptyState) {
        emptyState.style.display = visibleCount === 0 ? 'block' : 'none';
      }
    };

    categoryTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        activeCat = tab.dataset.catTab;
        categoryTabs.forEach((t) => t.classList.toggle('active', t === tab));
        applyFilters();
      });
    });

    dietPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        activeDiet = pill.dataset.dietPill;
        dietPills.forEach((p) => p.classList.toggle('active', p === pill));
        applyFilters();
      });
    });
  }

  /* ------------------------------------------------------------------------
     8. CONTACT.HTML - BOOKING CONSOLE & 1-CLICK WHATSAPP SYNC
     ------------------------------------------------------------------------ */
  function initBookingConsole() {
    const form = document.querySelector('[data-quest-form]');
    if (!form) return;

    const errorEl = document.querySelector('[data-form-error]');
    const passEl = document.querySelector('[data-quest-pass]');
    const passDetailsEl = document.querySelector('[data-pass-details]');
    const whatsappBtn = document.querySelector('[data-whatsapp-link]');

    const dateInput = form.querySelector('#quest-date');
    if (dateInput && !dateInput.value) {
      const today = new Date().toISOString().split('T')[0];
      dateInput.value = today;
      dateInput.min = today;
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (errorEl) errorEl.style.display = 'none';

      const name = form.querySelector('#quest-name').value.trim();
      const phone = form.querySelector('#quest-phone').value.trim();
      const date = form.querySelector('#quest-date').value;
      const time = form.querySelector('#quest-time').value;
      const party = form.querySelector('#quest-party').value;
      const zone = form.querySelector('#quest-zone').value;
      const occasion = form.querySelector('#quest-occasion').value;
      const notes = form.querySelector('#quest-notes').value.trim();

      if (!name || phone.length < 8 || !date || !time || !party) {
        if (errorEl) {
          errorEl.textContent = 'Please enter your Full Name, valid WhatsApp/Phone Number, Preferred Date, Time Slot, and Number of Guests.';
          errorEl.style.display = 'block';
        }
        return;
      }

      const selectedDate = new Date(`${date}T00:00:00`);
      const isTuesday = selectedDate.getDay() === 2;
      const tuesdayNote = isTuesday ? ' (Note: Tuesdays are Weekly Off - we can adjust to another evening)' : '';
      const passId = `SS-${Math.floor(1000 + Math.random() * 9000)}`;

      passDetailsEl.innerHTML = `
        <div><span>Pass ID:</span> <strong>${passId}</strong></div>
        <div><span>Guest:</span> <strong>${escapeHtml(name)}</strong></div>
        <div><span>WhatsApp / Phone:</span> <strong>${escapeHtml(phone)}</strong></div>
        <div><span>Date &amp; Slot:</span> <strong>${escapeHtml(date)} &bull; ${escapeHtml(time)}${tuesdayNote}</strong></div>
        <div><span>Guests:</span> <strong>${escapeHtml(party)}</strong></div>
        <div><span>Seating Zone:</span> <strong>${escapeHtml(zone)}</strong></div>
        <div><span>Occasion:</span> <strong>${escapeHtml(occasion)}</strong></div>
        <div><span>Special Notes:</span> <strong>${escapeHtml(notes || 'None')}</strong></div>
      `;

      const waText = [
        `Hey Smoky Sips! Table Reservation Request (${passId})`,
        `Name: ${name}`,
        `Phone: ${phone}`,
        `Date: ${date}`,
        `Time Slot: ${time}`,
        `Guests: ${party}`,
        `Seating Zone: ${zone}`,
        `Occasion: ${occasion}`,
        notes ? `Special Notes: ${notes}` : null
      ].filter(Boolean).join('\n');

      whatsappBtn.href = `https://wa.me/918320670627?text=${encodeURIComponent(waText)}`;
      passEl.classList.add('visible');
      passEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* ------------------------------------------------------------------------
     9. GOOGLE REVIEWS CLUSTER CAROUSEL (FANNED CLUSTER + 5s SHIFT + PREV/NEXT)
     ------------------------------------------------------------------------ */
  function initReviewsCarousel() {
    const carousel = document.querySelector('[data-reviews-carousel]');
    if (!carousel) return;

    const cluster = carousel.querySelector('[data-reviews-track]');
    const prevBtn = carousel.querySelector('[data-reviews-prev]');
    const nextBtn = carousel.querySelector('[data-reviews-next]');
    const dotsContainer = carousel.querySelector('[data-reviews-dots]');
    if (!cluster) return;

    const cards = Array.from(cluster.querySelectorAll('.review-card'));
    const total = cards.length;
    if (total <= 1) return;

    let startIndex = 0;
    let autoTimer = null;

    // Click cluster to toggle expanded 3-column alignment (same as reference portfolio)
    cluster.addEventListener('click', () => {
      cluster.classList.toggle('cluster-expanded');
    });

    // Build indicator dots
    const dots = [];
    if (dotsContainer) {
      for (let i = 0; i < total; i++) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'reviews-dot' + (i === 0 ? ' active' : '');
        dot.setAttribute('aria-label', `Go to review ${i + 1}`);
        dot.addEventListener('click', () => {
          const dir = i >= startIndex ? 'next' : 'prev';
          startIndex = i;
          render(dir);
          restartAuto();
        });
        dotsContainer.appendChild(dot);
        dots.push(dot);
      }
    }

    function render(direction) {
      const leftIdx = startIndex % total;
      const centerIdx = (startIndex + 1) % total;
      const rightIdx = (startIndex + 2) % total;

      cards.forEach((card, idx) => {
        card.classList.remove('is-left', 'is-center', 'is-right', 'is-hidden', 'is-entering-next', 'is-entering-prev');

        if (idx === leftIdx) {
          card.classList.add('is-left');
          if (direction === 'prev') card.classList.add('is-entering-prev');
        } else if (idx === centerIdx) {
          card.classList.add('is-center');
        } else if (idx === rightIdx) {
          card.classList.add('is-right');
          if (direction === 'next') card.classList.add('is-entering-next');
        } else {
          card.classList.add('is-hidden');
        }
      });

      dots.forEach((dot, idx) => {
        dot.classList.toggle('active', idx === startIndex);
      });
    }

    function next() {
      startIndex = (startIndex + 1) % total;
      render('next');
    }

    function prev() {
      startIndex = (startIndex - 1 + total) % total;
      render('prev');
    }

    function restartAuto() {
      if (autoTimer) clearInterval(autoTimer);
      autoTimer = setInterval(next, 5000);
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        prev();
        restartAuto();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        next();
        restartAuto();
      });
    }

    // Pause auto-advance while hovering over the cluster so users can read
    cluster.addEventListener('mouseenter', () => {
      if (autoTimer) clearInterval(autoTimer);
    });
    cluster.addEventListener('mouseleave', () => {
      restartAuto();
    });

    render(null);
    restartAuto();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initCursorGlow();
    updateCafeRadar();
    setInterval(updateCafeRadar, 60000);
    initMobileDrawer();
    initReviewsCarousel();
    initTiltCards();
    initRevealsAndThruster();
    initMoodMatcher();
    initMenuFilters();
    initBookingConsole();
  });
})();
