(function () {
  'use strict';

  const root = document.documentElement;
  let animationFrame = 0;
  let previousScrollBehavior = null;
  let lastAnimationPosition = 0;

  function stopScrollAnimation() {
    if (animationFrame) {
      cancelAnimationFrame(animationFrame);
      animationFrame = 0;
    }

    if (previousScrollBehavior !== null) {
      root.style.scrollBehavior = previousScrollBehavior;
      previousScrollBehavior = null;
    }
  }

  function scrollToPosition(targetPosition) {
    stopScrollAnimation();

    const maxPosition = Math.max(0, root.scrollHeight - window.innerHeight);
    const destination = Math.min(Math.max(targetPosition, 0), maxPosition);
    const startPosition = window.scrollY;
    const distance = destination - startPosition;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || Math.abs(distance) < 1) {
      const currentScrollBehavior = root.style.scrollBehavior;
      root.style.scrollBehavior = 'auto';
      window.scrollTo(0, destination);
      root.style.scrollBehavior = currentScrollBehavior;
      return;
    }

    previousScrollBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';

    const duration = Math.min(1400, Math.max(700, Math.abs(distance) * 0.35));
    const startTime = performance.now();
    lastAnimationPosition = startPosition;

    function animateScroll(timestamp) {
      if (Math.abs(window.scrollY - lastAnimationPosition) > 2 && timestamp - startTime > 50) {
        stopScrollAnimation();
        return;
      }

      const progress = Math.min((timestamp - startTime) / duration, 1);
      const easedProgress = 0.5 - Math.cos(Math.PI * progress) / 2;
      const position = startPosition + distance * easedProgress;

      window.scrollTo(0, position);
      lastAnimationPosition = position;

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animateScroll);
      } else {
        stopScrollAnimation();
      }
    }

    animationFrame = requestAnimationFrame(animateScroll);
  }

  window.smoothScrollTo = function (target) {
    if (typeof target === 'number') {
      scrollToPosition(target);
      return;
    }

    if (!(target instanceof Element)) return;

    const scrollMarginTop = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
    const targetPosition = target.getBoundingClientRect().top + window.scrollY - scrollMarginTop;
    scrollToPosition(targetPosition);
  };

  document.addEventListener('click', function (event) {
    const clickedElement = event.target instanceof Element ? event.target : event.target.parentElement;
    const link = clickedElement && clickedElement.closest('a[href^="#"]');

    if (!link || event.defaultPrevented || event.button !== 0 ||
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target) {
      return;
    }

    const target = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    if (!target) return;

    if (link.closest('.hero-banner')) {
      const toggle = target.querySelector('.news-toggle');
      if (toggle && toggle.getAttribute('aria-expanded') !== 'true') toggle.click();
    }

    event.preventDefault();
    if (window.location.hash !== link.hash) {
      window.history.pushState(null, '', link.hash);
    }
    window.smoothScrollTo(target);
  });
})();
