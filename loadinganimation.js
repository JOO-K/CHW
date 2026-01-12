// ========================================
// CONFIGURATION
// ========================================
const CONFIG = {
  drawDuration: 2000,      // How long to draw each path (ms)
  drawStagger: 150,        // Delay between each path starting
  drawEase: 'inOutQuad',   // Easing function
  holdTime: 600,           // Pause after drawing completes
  fadeOutDuration: 500     // How long the logo takes to fade out
};

// ========================================
// WAIT FOR ANIME.JS TO LOAD
// ========================================
function waitForAnime(callback) {
  if (typeof anime !== 'undefined') {
    callback();
  } else {
    setTimeout(() => waitForAnime(callback), 50);
  }
}

// ========================================
// MAIN ANIMATION
// ========================================
function runLogoAnimation() {
  const { animate, createTimeline, createDrawable, stagger } = anime;

  const overlay = document.getElementById('logoOverlay');
  const logoSvg = document.getElementById('logoSvg');

  if (!overlay || !logoSvg) {
    console.warn('Logo animation: Missing elements');
    return;
  }

  const paths = logoSvg.querySelectorAll('path');

  if (paths.length === 0) {
    console.warn('Logo animation: No paths found');
    overlay.classList.add('hidden');
    return;
  }

  // Create drawable proxies for each path
  const drawables = createDrawable(paths);

  // Create timeline
  const tl = createTimeline();

  // Phase 1: Draw all paths
  tl.add(drawables, {
    draw: ['0 0', '0 1'],
    duration: CONFIG.drawDuration,
    delay: stagger(CONFIG.drawStagger),
    ease: CONFIG.drawEase
  });

  // Phase 2: Hold, then fade out
  tl.add(overlay, {
    opacity: [1, 0],
    duration: CONFIG.fadeOutDuration,
    ease: 'outQuad'
  }, `+=${CONFIG.holdTime}`);

  // Phase 3: Hide overlay completely
  tl.call(() => {
    overlay.classList.add('hidden');
  });
}

// ========================================
// INIT ON PAGE LOAD
// ========================================
document.addEventListener('DOMContentLoaded', () => {
  waitForAnime(runLogoAnimation);
}); 