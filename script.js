

document.addEventListener('DOMContentLoaded', function () {

 
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobile-menu');

  hamburger.addEventListener('click', function () {
    mobileMenu.classList.toggle('open');
    const isOpen = mobileMenu.classList.contains('open');
    
    const spans = hamburger.querySelectorAll('span');
    if (isOpen) {
      spans[0].style.transform = 'translateY(7px) rotate(45deg)';
      spans[1].style.opacity = '0';
      spans[2].style.transform = 'translateY(-7px) rotate(-45deg)';
    } else {
      spans[0].style.transform = '';
      spans[1].style.opacity = '';
      spans[2].style.transform = '';
    }
  });

  
  document.addEventListener('click', function (e) {
    if (!hamburger.contains(e.target) && !mobileMenu.contains(e.target)) {
      mobileMenu.classList.remove('open');
      const spans = hamburger.querySelectorAll('span');
      spans[0].style.transform = '';
      spans[1].style.opacity = '';
      spans[2].style.transform = '';
    }
  });


  const track = document.getElementById('carousel-track');
  const dotsContainer = document.getElementById('carousel-dots');
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');

  if (!track) return;

  const originalCards = Array.from(track.children);
  const totalOriginal = originalCards.length;

 
  const cloneCount = getVisibleCount();

  function getVisibleCount() {
    if (window.innerWidth <= 768) return 1;
    if (window.innerWidth <= 1024) return 2;
    return 3;
  }

  let visibleCount = getVisibleCount();
  let currentIndex = 0;
  let isTransitioning = false;

  // Build dots
  function buildDots() {
    dotsContainer.innerHTML = '';
    for (let i = 0; i < totalOriginal; i++) {
      const dot = document.createElement('button');
      dot.className = 'carousel__dot' + (i === currentIndex ? ' active' : '');
      dot.setAttribute('aria-label', 'Go to slide ' + (i + 1));
      dot.addEventListener('click', function () {
        if (!isTransitioning) goTo(i);
      });
      dotsContainer.appendChild(dot);
    }
  }

  function updateDots() {
    const dots = dotsContainer.querySelectorAll('.carousel__dot');
    dots.forEach((d, i) => d.classList.toggle('active', i === currentIndex));
  }

  function getCardWidth() {
    const card = track.children[0];
    if (!card) return 0;
    const style = getComputedStyle(track);
    const gap = parseFloat(style.gap) || 20;
    return card.offsetWidth + gap;
  }

  function setTrackPosition(index, animate) {
    const cardW = getCardWidth();
    const offset = index * cardW;
    if (!animate) {
      track.style.transition = 'none';
    } else {
      track.style.transition = 'transform 0.45s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
    }
    track.style.transform = 'translateX(-' + offset + 'px)';
  }

  function cloneCards() {
    
    const oldClones = track.querySelectorAll('.clone');
    oldClones.forEach(c => c.remove());

    visibleCount = getVisibleCount();
    const cards = Array.from(track.children);

   
    for (let i = totalOriginal - visibleCount; i < totalOriginal; i++) {
      const clone = cards[i].cloneNode(true);
      clone.classList.add('clone');
      track.insertBefore(clone, track.firstChild);
    }

    
    for (let i = 0; i < visibleCount; i++) {
      const clone = cards[i].cloneNode(true);
      clone.classList.add('clone');
      track.appendChild(clone);
    }

   
    setTrackPosition(visibleCount + currentIndex, false);
  }

  function goTo(index) {
    if (isTransitioning) return;
    currentIndex = index;
    isTransitioning = true;
    setTrackPosition(visibleCount + currentIndex, true);
    updateDots();
    setTimeout(() => { isTransitioning = false; }, 460);
  }

  function goNext() {
    if (isTransitioning) return;
    isTransitioning = true;
    const nextLogical = visibleCount + currentIndex + 1;
    track.style.transition = 'transform 0.45s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
    const cardW = getCardWidth();
    track.style.transform = 'translateX(-' + (nextLogical * cardW) + 'px)';

    track.addEventListener('transitionend', function handler() {
      track.removeEventListener('transitionend', handler);
      currentIndex = (currentIndex + 1) % totalOriginal;
      setTrackPosition(visibleCount + currentIndex, false);
      updateDots();
      isTransitioning = false;
    });
  }

  function goPrev() {
    if (isTransitioning) return;
    isTransitioning = true;
    const prevLogical = visibleCount + currentIndex - 1;
    track.style.transition = 'transform 0.45s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
    const cardW = getCardWidth();
    track.style.transform = 'translateX(-' + (prevLogical * cardW) + 'px)';

    track.addEventListener('transitionend', function handler() {
      track.removeEventListener('transitionend', handler);
      currentIndex = (currentIndex - 1 + totalOriginal) % totalOriginal;
      setTrackPosition(visibleCount + currentIndex, false);
      updateDots();
      isTransitioning = false;
    });
  }

  prevBtn.addEventListener('click', goPrev);
  nextBtn.addEventListener('click', goNext);

 
  let autoplay = setInterval(goNext, 4000);

  const carousel = document.getElementById('carousel');
  carousel.addEventListener('mouseenter', () => clearInterval(autoplay));
  carousel.addEventListener('mouseleave', () => { autoplay = setInterval(goNext, 4000); });


  let touchStartX = 0;
  carousel.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].clientX;
  }, { passive: true });

  carousel.addEventListener('touchend', (e) => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) goNext(); else goPrev();
    }
  }, { passive: true });

  // Init
  buildDots();
  cloneCards();

  
  let resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      cloneCards();
      buildDots();
      updateDots();
    }, 200);
  });

  
  const calGrid = document.querySelector('.cal-grid');
  if (calGrid) {
    calGrid.addEventListener('click', function (e) {
      const day = e.target.closest('.cal-day--available');
      if (!day) return;
      // Deselect previous
      const prev = calGrid.querySelector('.cal-day--selected');
      if (prev) {
        prev.classList.remove('cal-day--selected');
        prev.classList.add('cal-day--available');
      }
      day.classList.remove('cal-day--available');
      day.classList.add('cal-day--selected');
    });
  }

  
  const durationBtns = document.querySelectorAll('.duration-btn');
  durationBtns.forEach(btn => {
    btn.addEventListener('click', function () {
      durationBtns.forEach(b => b.classList.remove('duration-btn--active'));
      this.classList.add('duration-btn--active');
    });
  });


  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        mobileMenu.classList.remove('open');
      }
    });
  });

  
  const revealEls = document.querySelectorAll(
    '.feature-card, .testimonial-card, .open-source__text, .open-source__visual, .os-stat'
  );

  const revealStyle = document.createElement('style');
  revealStyle.textContent = `
    .reveal { opacity: 0; transform: translateY(24px); transition: opacity 0.5s ease, transform 0.5s ease; }
    .reveal.visible { opacity: 1; transform: translateY(0); }
  `;
  document.head.appendChild(revealStyle);

  revealEls.forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = (i % 3) * 0.08 + 's';
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  revealEls.forEach(el => observer.observe(el));

});
