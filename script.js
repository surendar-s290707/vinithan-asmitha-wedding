/* ==========================================================================
   VINITHAN & ASMITHA — INTERACTIVE SCRIPT (Vanilla JS, Zero Dependencies)
   Handles:
   1. Initial loader fade & Ceremonial Opening doors + audio start
   2. Background Music toggle (assets/music.mp3 or gentle Web Audio chimes)
   3. Live Wedding Muhurtham Countdown (reads data-wedding-date from #countdown)
   4. Tap-to-Open "With Grateful Hearts" card + Flower Shower animation
   5. Scroll-triggered section reveals (IntersectionObserver)
   6. Places to Explore carousel (buttons, dots, keyboard, touch swipe)
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. INITIAL LOADER & CEREMONIAL OPENING DOORS
     ------------------------------------------------------------------------ */
  const loader = document.getElementById('initial-loader');
  const opening = document.getElementById('ceremonial-opening');
  const openBtn = document.getElementById('open-invitation-btn');

  window.addEventListener('load', function () {
    if (loader) loader.classList.add('is-ready');
  });

  // Fallback in case load event already fired
  if (document.readyState === 'complete' && loader) {
    loader.classList.add('is-ready');
  }

  function enterInvitation() {
    if (!opening || opening.classList.contains('is-opening')) return;

    opening.classList.add('is-opening');
    document.body.classList.add('invitation-entered');
    startMusic();

    window.setTimeout(function () {
      opening.setAttribute('aria-hidden', 'true');
      opening.style.display = 'none';
    }, 1550);
  }

  if (openBtn) {
    openBtn.addEventListener('click', enterInvitation);
  }

  /* ------------------------------------------------------------------------
     2. BACKGROUND MUSIC TOGGLE (MP3 + GENTLE AMBIENT FALLBACK)
     ------------------------------------------------------------------------ */
  const musicBtn = document.getElementById('music-toggle');
  const bgAudio = document.getElementById('bg-audio');
  let isPlaying = false;
  let audioCtx = null;
  let chimeTimer = null;

  function playGentleAmbientNote() {
    if (!audioCtx || !isPlaying) return;
    // South Indian Carnatic-inspired pentatonic frequencies (Mohanam: S R2 G3 P D2 S)
    const notes = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];
    const freq = notes[Math.floor(Math.random() * notes.length)];
    const now = audioCtx.currentTime;

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.035, now + 0.35);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 3.3);
  }

  function startAmbientFallback() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    if (!audioCtx) audioCtx = new AudioContextClass();
    if (audioCtx.state === 'suspended') audioCtx.resume();

    playGentleAmbientNote();
    if (chimeTimer) clearInterval(chimeTimer);
    chimeTimer = window.setInterval(playGentleAmbientNote, 2400);
  }

  function stopAmbientFallback() {
    if (chimeTimer) {
      clearInterval(chimeTimer);
      chimeTimer = null;
    }
  }

  function updateMusicButtonUI() {
    if (!musicBtn) return;
    musicBtn.classList.toggle('is-playing', isPlaying);
    musicBtn.setAttribute('aria-pressed', String(isPlaying));
  }

  function startMusic() {
    if (isPlaying) return;
    isPlaying = true;
    updateMusicButtonUI();

    if (bgAudio) {
      bgAudio.volume = 0.45;
      const playPromise = bgAudio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(function () {
          // If assets/music.mp3 is not added yet, fall back to gentle Web Audio chimes
          startAmbientFallback();
        });
      }
    } else {
      startAmbientFallback();
    }
  }

  function stopMusic() {
    isPlaying = false;
    updateMusicButtonUI();
    if (bgAudio && !bgAudio.paused) {
      bgAudio.pause();
    }
    stopAmbientFallback();
  }

  if (musicBtn) {
    musicBtn.addEventListener('click', function () {
      if (isPlaying) {
        stopMusic();
      } else {
        startMusic();
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. LIVE WEDDING COUNTDOWN
     ------------------------------------------------------------------------ */
  const countdownEl = document.getElementById('countdown');
  const daysEl = document.getElementById('cd-days');
  const hoursEl = document.getElementById('cd-hours');
  const minsEl = document.getElementById('cd-mins');
  const secsEl = document.getElementById('cd-secs');

  function pad(num) {
    return String(num).padStart(2, '0');
  }

  if (countdownEl) {
    const targetMs = new Date(countdownEl.dataset.weddingDate).getTime();

    function updateCountdown() {
      const diff = Math.max(0, targetMs - Date.now());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);

      if (daysEl) daysEl.textContent = pad(days);
      if (hoursEl) hoursEl.textContent = pad(hours);
      if (minsEl) minsEl.textContent = pad(mins);
      if (secsEl) secsEl.textContent = pad(secs);
    }

    updateCountdown();
    window.setInterval(updateCountdown, 1000);
  }

  /* ------------------------------------------------------------------------
     4. WITH GRATEFUL HEARTS (TAP-TO-OPEN NOTE + FLOWER SHOWER)
     ------------------------------------------------------------------------ */
  const revealBtn = document.getElementById('reveal-note-btn');
  const revealedCard = document.getElementById('revealed-note-card');
  const flowerShower = document.getElementById('flower-shower');

  function triggerFlowerShower() {
    if (!flowerShower) return;
    const colors = ['#fff4d8', '#eac77c', '#e6b953', '#d97b6c', '#f5e2ba'];
    const count = 34;

    for (let i = 0; i < count; i++) {
      const petal = document.createElement('span');
      petal.className = 'shower-petal';
      const size = 8 + Math.random() * 9;
      petal.style.left = Math.random() * 100 + 'vw';
      petal.style.width = size + 'px';
      petal.style.height = (size * 0.72) + 'px';
      petal.style.background = colors[i % colors.length];
      petal.style.animationDelay = (Math.random() * 0.85) + 's';
      petal.style.setProperty('--dur', (3.2 + Math.random() * 2.1) + 's');
      petal.style.setProperty('--drift', ((Math.random() - 0.5) * 140) + 'px');
      petal.style.setProperty('--spin', ((Math.random() > 0.5 ? 1 : -1) * (320 + Math.random() * 340)) + 'deg');

      flowerShower.appendChild(petal);
      window.setTimeout(function () {
        petal.remove();
      }, 6000);
    }
  }

  if (revealBtn && revealedCard) {
    revealBtn.addEventListener('click', function () {
      revealBtn.classList.add('is-opened');
      revealBtn.setAttribute('aria-expanded', 'true');
      revealedCard.classList.add('is-revealed');
      revealedCard.setAttribute('aria-hidden', 'false');
      triggerFlowerShower();
    });
  }

  /* ------------------------------------------------------------------------
     5. SCROLL-TRIGGERED SECTION REVEALS
     ------------------------------------------------------------------------ */
  const introEls = document.querySelectorAll('.content-intro');

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-content-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -36px 0px' }
    );

    introEls.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    introEls.forEach(function (el) {
      el.classList.add('is-content-visible');
    });
  }

  /* ------------------------------------------------------------------------
     6. PLACES TO EXPLORE CAROUSEL
     ------------------------------------------------------------------------ */
  const slides = Array.from(document.querySelectorAll('.guest-guide__place-card'));
  const dots = Array.from(document.querySelectorAll('.explore-dot'));
  const prevBtn = document.getElementById('explore-prev-btn');
  const nextBtn = document.getElementById('explore-next-btn');
  const prevPreview = document.getElementById('explore-prev-img');
  const nextPreview = document.getElementById('explore-next-img');
  const exploreStage = document.getElementById('explore-stage');
  let activeSlide = 0;

  function renderSlide(index) {
    if (!slides.length) return;
    activeSlide = (index + slides.length) % slides.length;

    slides.forEach(function (slide, idx) {
      const isCurrent = idx === activeSlide;
      slide.hidden = !isCurrent;
      slide.classList.toggle('is-active', isCurrent);
    });

    dots.forEach(function (dot, idx) {
      const isCurrent = idx === activeSlide;
      dot.classList.toggle('is-active', isCurrent);
      dot.setAttribute('aria-selected', String(isCurrent));
    });

    const prevIndex = (activeSlide - 1 + slides.length) % slides.length;
    const nextIndex = (activeSlide + 1) % slides.length;
    const prevImgEl = slides[prevIndex].querySelector('img');
    const nextImgEl = slides[nextIndex].querySelector('img');

    if (prevPreview && prevImgEl) prevPreview.src = prevImgEl.getAttribute('src');
    if (nextPreview && nextImgEl) nextPreview.src = nextImgEl.getAttribute('src');
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', function () {
      renderSlide(activeSlide - 1);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', function () {
      renderSlide(activeSlide + 1);
    });
  }

  dots.forEach(function (dot) {
    dot.addEventListener('click', function () {
      const idx = Number(dot.dataset.index);
      if (!Number.isNaN(idx)) renderSlide(idx);
    });
  });

  // Touch swipe support for mobile
  if (exploreStage) {
    let touchStartX = 0;
    exploreStage.addEventListener(
      'touchstart',
      function (e) {
        touchStartX = e.changedTouches[0].clientX;
      },
      { passive: true }
    );
    exploreStage.addEventListener(
      'touchend',
      function (e) {
        const delta = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(delta) > 42) {
          renderSlide(delta < 0 ? activeSlide + 1 : activeSlide - 1);
        }
      },
      { passive: true }
    );
  }
})();
