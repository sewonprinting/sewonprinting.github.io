// 세원프린팅 메인 자바스크립트 — 스크롤 인터랙션 & UI 컨트롤러

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------
     1. 상단 스크롤 프로그레스 바 & 플로팅 퀵 독(카카오톡 + 맨위로) 자동 주입
  ------------------------------------------------------------------ */
  const progressBar = document.createElement('div');
  progressBar.className = 'scroll-progress';
  progressBar.setAttribute('aria-hidden', 'true');
  document.body.prepend(progressBar);

  const dock = document.createElement('div');
  dock.className = 'floating-dock';
  dock.innerHTML = `
    <a href="https://open.kakao.com/o/sNzU1KNh"
       target="_blank"
       rel="noopener noreferrer"
       class="dock-btn dock-btn--kakao"
       aria-label="카카오톡 오픈채팅 상담"
       title="카카오톡 빠른 상담">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 3C6.48 3 2 6.58 2 11c0 2.83 1.85 5.31 4.65 6.72-.2.74-.73 2.68-.84 3.09-.13.51.19.5.4.37.16-.11 2.57-1.74 3.61-2.45.7.1 1.43.16 2.18.16 5.52 0 10-3.58 10-8s-4.48-8-10-8z"/>
      </svg>
    </a>
    <button type="button" class="dock-btn dock-btn--top" aria-label="맨 위로 이동" title="맨 위로">
      <svg class="dock-progress-ring" viewBox="0 0 50 50" aria-hidden="true">
        <circle class="dock-progress-bg" cx="25" cy="25" r="22"></circle>
        <circle class="dock-progress-bar" cx="25" cy="25" r="22" stroke-dasharray="138.23" stroke-dashoffset="138.23"></circle>
      </svg>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M18 15l-6-6-6 6"/>
      </svg>
    </button>
  `;
  document.body.appendChild(dock);

  const topBtn = dock.querySelector('.dock-btn--top');
  const ringBar = dock.querySelector('.dock-progress-bar');
  const ringCircumference = 2 * Math.PI * 22;

  topBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  });

  /* ------------------------------------------------------------------
     2. 통합 스크롤 엔진 (rAF 기반 60fps 최적화)
        - 상단 프로그레스 바 & 원형 링
        - 헤더 스크롤 상태 전환
        - 히어로 비디오/텍스트 패럴랙스 & 페이드
        - 작업 프로세스 타임라인 스크롤 연동
  ------------------------------------------------------------------ */
  const header = document.querySelector('.header');
  const hero = document.querySelector('.hero');
  const heroVideoBg = document.querySelector('.hero-video-bg');
  const heroContent = document.querySelector('.hero-content');
  const heroScrollCue = document.querySelector('.hero-scroll-cue');
  const processTrack = document.querySelector('.process-track');
  const processLineFill = document.querySelector('.process-line-fill');
  const processSteps = document.querySelectorAll('.process-step');

  let scrollTicking = false;

  function updateOnScroll() {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(Math.max(scrollY / docHeight, 0), 1) : 0;

    // 1) 상단 진행률 바 & 플로팅 탑 버튼 링
    progressBar.style.width = `${progress * 100}%`;
    if (ringBar) {
      ringBar.style.strokeDashoffset = String(ringCircumference * (1 - progress));
    }
    if (scrollY > 320) {
      topBtn.classList.add('is-visible');
    } else {
      topBtn.classList.remove('is-visible');
    }

    // 2) 헤더 스크롤 전환
    if (header) {
      header.classList.toggle('scrolled', scrollY > 40);
    }

    // 3) 히어로 스크롤 패럴랙스
    if (hero && !prefersReducedMotion) {
      const heroHeight = hero.offsetHeight;
      if (scrollY <= heroHeight) {
        const ratio = scrollY / heroHeight;
        if (heroVideoBg) {
          heroVideoBg.style.transform = `translate3d(0, ${scrollY * 0.25}px, 0) scale(${1.04 + ratio * 0.08})`;
        }
        if (heroContent) {
          heroContent.style.transform = `translate3d(0, ${scrollY * 0.18}px, 0)`;
          heroContent.style.opacity = String(Math.max(0, 1 - ratio * 1.35));
        }
        if (heroScrollCue) {
          heroScrollCue.style.opacity = String(Math.max(0, 1 - ratio * 4));
        }
      }
    }

    // 4) 작업 프로세스 타임라인 스크롤 연동
    if (processTrack && processSteps.length > 0) {
      const rect = processTrack.getBoundingClientRect();
      const vh = window.innerHeight;
      const start = vh * 0.85;
      const end = vh * 0.28;
      const trackProgress = Math.min(Math.max((start - rect.top) / (start - end + rect.height * 0.35), 0), 1);

      if (processLineFill) {
        processLineFill.style.width = `${trackProgress * 100}%`;
      }

      processSteps.forEach((step, idx) => {
        const threshold = idx / processSteps.length;
        if (trackProgress >= threshold * 0.9 + 0.05) {
          step.classList.add('is-active');
        } else if (scrollY < 100) {
          step.classList.remove('is-active');
        }
      });
    }

    scrollTicking = false;
  }

  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      window.requestAnimationFrame(updateOnScroll);
      scrollTicking = true;
    }
  }, { passive: true });

  updateOnScroll();

  /* ------------------------------------------------------------------
     3. IntersectionObserver 기반 스크롤 리빌 & 자동 스태거
  ------------------------------------------------------------------ */
  // 서브페이지 주요 콘텐츠 카드에도 자동으로 스크롤 리빌 적용
  const autoRevealSelectors = '.service-layout, .review-card, .faq-card, .direction-card, .contact-block, .info-box, .map-detail-layout';
  document.querySelectorAll(autoRevealSelectors).forEach((el) => {
    if (!el.classList.contains('reveal') && !el.classList.contains('animate-on-scroll')) {
      el.classList.add('reveal');
    }
  });

  const revealTargets = document.querySelectorAll('.animate-on-scroll, .reveal');

  // 같은 부모 컨테이너 내 연속 요소에 자연스러운 순차 지연 적용
  const parentGroups = new Map();
  revealTargets.forEach((el) => {
    const parent = el.parentElement;
    if (!parentGroups.has(parent)) parentGroups.set(parent, []);
    parentGroups.get(parent).push(el);
  });

  parentGroups.forEach((children) => {
    if (children.length > 1) {
      children.forEach((el, idx) => {
        if (!el.style.transitionDelay) {
          el.style.transitionDelay = `${Math.min(idx * 75, 420)}ms`;
        }
      });
    }
  });

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealTargets.forEach((el) => el.classList.add('animated'));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animated');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealTargets.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------
     4. 신뢰 지표 숫자 카운트업 애니메이션
  ------------------------------------------------------------------ */
  const counters = document.querySelectorAll('.metric-count[data-target]');
  if (counters.length > 0) {
    const animateCounter = (el) => {
      const target = parseInt(el.getAttribute('data-target'), 10);
      if (isNaN(target)) return;
      if (prefersReducedMotion) {
        el.textContent = String(target);
        return;
      }
      const duration = 1200;
      const startTime = performance.now();

      const step = (now) => {
        const elapsed = now - startTime;
        const t = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - t, 4);
        el.textContent = String(Math.round(eased * target));
        if (t < 1) {
          requestAnimationFrame(step);
        } else {
          el.textContent = String(target);
        }
      };
      requestAnimationFrame(step);
    };

    const counterObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.35 });

    counters.forEach((c) => counterObserver.observe(c));
  }

  /* ------------------------------------------------------------------
     5. 모바일 네비게이션 토글
  ------------------------------------------------------------------ */
  const navToggle = document.querySelector('.nav-toggle');
  const navMenu = document.querySelector('.nav-menu');

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const isActive = navMenu.classList.toggle('active');
      navToggle.classList.toggle('active', isActive);
      navToggle.setAttribute('aria-expanded', String(isActive));
    });

    navMenu.querySelectorAll('.nav-link').forEach((link) => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        navToggle.classList.remove('active');
      });
    });
  }

  /* ------------------------------------------------------------------
     6. 약도 확대 모달 (location 페이지)
  ------------------------------------------------------------------ */
  const mapZoomContainer = document.getElementById('mapZoomContainer');
  const mapModal = document.getElementById('mapModal');
  const mapCloseBtn = document.getElementById('mapCloseBtn');

  if (mapZoomContainer && mapModal) {
    const closeMapModal = () => {
      mapModal.classList.remove('active');
      document.body.style.overflow = '';
    };

    mapZoomContainer.addEventListener('click', () => {
      mapModal.classList.add('active');
      document.body.style.overflow = 'hidden';
    });

    if (mapCloseBtn) mapCloseBtn.addEventListener('click', closeMapModal);
    mapModal.addEventListener('click', (e) => { if (e.target === mapModal) closeMapModal(); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mapModal.classList.contains('active')) closeMapModal();
    });
  }

  /* ------------------------------------------------------------------
     7. 정적 포트폴리오 필터 & 라이트박스 모달 (XSS 안전 DOM API)
  ------------------------------------------------------------------ */
  const filterButtons = document.querySelectorAll('.filter-btn');
  const portfolioItems = document.querySelectorAll('.portfolio-item');

  if (filterButtons.length > 0) {
    filterButtons.forEach((button) => {
      button.addEventListener('click', function () {
        filterButtons.forEach((btn) => btn.classList.remove('active'));
        this.classList.add('active');
        const filterValue = this.getAttribute('data-filter');
        portfolioItems.forEach((item) => {
          if (filterValue === 'all' || item.getAttribute('data-category') === filterValue) {
            item.style.display = 'block';
            requestAnimationFrame(() => {
              item.style.opacity = '1';
              item.style.transform = 'scale(1)';
            });
          } else {
            item.style.opacity = '0';
            item.style.transform = 'scale(0.92)';
            setTimeout(() => { item.style.display = 'none'; }, 260);
          }
        });
      });
    });
  }

  if (portfolioItems.length > 0 && !document.getElementById('portfolioGrid')) {
    portfolioItems.forEach((item) => {
      item.addEventListener('click', function () {
        const imgEl = this.querySelector('img');
        const titleEl = this.querySelector('.portfolio-title');
        const catEl = this.querySelector('.portfolio-category');
        if (!imgEl) return;

        const modal = document.createElement('div');
        modal.className = 'gallery-modal';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');

        const content = document.createElement('div');
        content.className = 'gallery-modal-content';

        const closeBtn = document.createElement('button');
        closeBtn.className = 'gallery-modal-close';
        closeBtn.textContent = '\u00d7';
        closeBtn.setAttribute('aria-label', '닫기');

        const img = document.createElement('img');
        img.src = imgEl.src;
        img.alt = titleEl ? titleEl.textContent : '';
        img.className = 'gallery-modal-img';

        const info = document.createElement('div');
        info.className = 'gallery-modal-info';

        const infoTitle = document.createElement('h3');
        infoTitle.textContent = titleEl ? titleEl.textContent : '';

        const infoCat = document.createElement('p');
        infoCat.textContent = catEl ? catEl.textContent : '';

        info.appendChild(infoTitle);
        info.appendChild(infoCat);
        content.appendChild(closeBtn);
        content.appendChild(img);
        content.appendChild(info);
        modal.appendChild(content);
        document.body.appendChild(modal);
        document.body.style.overflow = 'hidden';

        requestAnimationFrame(() => { modal.style.opacity = '1'; });
        closeBtn.focus();

        const closeModal = () => {
          modal.style.opacity = '0';
          document.body.style.overflow = '';
          setTimeout(() => { modal.remove(); }, 280);
        };

        closeBtn.addEventListener('click', closeModal);
        modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
        document.addEventListener('keydown', function handleEsc(e) {
          if (e.key === 'Escape') {
            closeModal();
            document.removeEventListener('keydown', handleEsc);
          }
        });
      });
    });
  }

  /* ------------------------------------------------------------------
     8. 언어 선택기 이벤트 위임
  ------------------------------------------------------------------ */
  const langSwitcher = document.querySelector('.language-switcher');
  if (langSwitcher) {
    langSwitcher.addEventListener('click', (e) => {
      const btn = e.target.closest('.lang-btn');
      if (btn) {
        const lang = btn.getAttribute('data-lang');
        if (lang && typeof changeLanguage === 'function') {
          changeLanguage(lang);
        }
      }
    });
  }

  /* ------------------------------------------------------------------
     9. FAQ 아코디언
  ------------------------------------------------------------------ */
  const faqHeaders = document.querySelectorAll('.faq-header');
  faqHeaders.forEach((hdr) => {
    hdr.setAttribute('role', 'button');
    hdr.setAttribute('tabindex', '0');
    hdr.setAttribute('aria-expanded', 'false');

    const toggleFaq = () => {
      const content = hdr.nextElementSibling;
      const arrow = hdr.querySelector('svg, .faq-icon');
      const isOpen = content.style.display === 'block';

      content.style.display = isOpen ? 'none' : 'block';
      if (arrow) arrow.style.transform = isOpen ? 'rotate(0deg)' : 'rotate(180deg)';
      hdr.setAttribute('aria-expanded', String(!isOpen));
    };

    hdr.addEventListener('click', toggleFaq);
    hdr.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleFaq();
      }
    });
  });

  /* ------------------------------------------------------------------
     10. 동영상 재생 오버레이 (services 페이지)
  ------------------------------------------------------------------ */
  const introVideo = document.getElementById('introVideo');
  const playOverlay = document.getElementById('playOverlay');
  if (introVideo && playOverlay) {
    playOverlay.addEventListener('click', () => {
      introVideo.play();
      playOverlay.classList.add('hidden');
    });
    introVideo.addEventListener('click', () => {
      if (introVideo.paused) introVideo.play();
      else introVideo.pause();
    });
    introVideo.addEventListener('ended', () => playOverlay.classList.remove('hidden'));
    introVideo.addEventListener('pause', () => playOverlay.classList.remove('hidden'));
    introVideo.addEventListener('play', () => playOverlay.classList.add('hidden'));
  }

  /* ------------------------------------------------------------------
     11. 히어로 배경 비디오 음소거 & 가시성 제어 (index 페이지)
  ------------------------------------------------------------------ */
  const heroVideo = document.getElementById('heroVideo');
  const muteToggle = document.getElementById('muteToggle');
  if (heroVideo && muteToggle) {
    const iconMuted = muteToggle.querySelector('.icon-muted');
    const iconUnmuted = muteToggle.querySelector('.icon-unmuted');
    muteToggle.addEventListener('click', () => {
      if (heroVideo.muted) {
        heroVideo.muted = false;
        iconMuted.style.display = 'none';
        iconUnmuted.style.display = 'block';
        muteToggle.setAttribute('aria-label', '음소거');
      } else {
        heroVideo.muted = true;
        iconMuted.style.display = 'block';
        iconUnmuted.style.display = 'none';
        muteToggle.setAttribute('aria-label', '음소거 해제');
      }
    });

    const startHeroVideo = () => {
      heroVideo.load();
      heroVideo.play().catch(() => {});
    };

    if (document.readyState === 'complete') startHeroVideo();
    else window.addEventListener('load', startHeroVideo);

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) heroVideo.pause();
      else heroVideo.play().catch(() => {});
    });

    const heroObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) heroVideo.play().catch(() => {});
        else heroVideo.pause();
      });
    }, { threshold: 0.1 });
    heroObserver.observe(heroVideo);
  }
});
