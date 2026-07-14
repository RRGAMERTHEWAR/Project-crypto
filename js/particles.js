// ============================================================
// DemocracyCraft Crypto — Canvas Particle System
// Lightweight, mobile-optimized floating crystal / gem particles
// ============================================================

const Particles = (() => {
  let canvas = null;
  let ctx = null;
  let particles = [];
  let animationId = null;
  let isVisible = true;
  let observer = null;

  // Crystal / gem shapes for the Minecraft mining theme
  const CRYSTAL_COLORS = [
    { fill: 'rgba(0, 230, 118, 0.6)', stroke: 'rgba(0, 230, 118, 0.3)', glow: 'rgba(0, 230, 118, 0.15)' },   // Emerald
    { fill: 'rgba(79, 195, 247, 0.6)', stroke: 'rgba(79, 195, 247, 0.3)', glow: 'rgba(79, 195, 247, 0.15)' },  // Diamond
    { fill: 'rgba(187, 134, 252, 0.5)', stroke: 'rgba(187, 134, 252, 0.3)', glow: 'rgba(187, 134, 252, 0.15)' }, // Netherite
    { fill: 'rgba(255, 171, 64, 0.5)', stroke: 'rgba(255, 171, 64, 0.3)', glow: 'rgba(255, 171, 64, 0.15)' },  // Gold
    { fill: 'rgba(255, 255, 255, 0.3)', stroke: 'rgba(255, 255, 255, 0.15)', glow: 'rgba(255, 255, 255, 0.08)' }, // Iron sparkle
  ];

  const isMobile = () => window.innerWidth < 768;

  function getParticleCount() {
    return isMobile() ? 18 : 40;
  }

  function createParticle(w, h) {
    const color = CRYSTAL_COLORS[Math.floor(Math.random() * CRYSTAL_COLORS.length)];
    const size = 2 + Math.random() * 5;
    return {
      x: Math.random() * w,
      y: Math.random() * h,
      size,
      speedX: (Math.random() - 0.5) * 0.4,
      speedY: -0.15 - Math.random() * 0.35,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.02,
      opacity: 0.2 + Math.random() * 0.5,
      twinkleSpeed: 0.005 + Math.random() * 0.015,
      twinklePhase: Math.random() * Math.PI * 2,
      color,
      shape: Math.random() > 0.5 ? 'diamond' : 'hex',
    };
  }

  function drawDiamond(ctx, p) {
    const s = p.size;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    ctx.globalAlpha = p.opacity;

    // Glow
    ctx.shadowColor = p.color.glow;
    ctx.shadowBlur = s * 3;

    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.lineTo(s * 0.6, 0);
    ctx.lineTo(0, s);
    ctx.lineTo(-s * 0.6, 0);
    ctx.closePath();

    ctx.fillStyle = p.color.fill;
    ctx.fill();
    ctx.strokeStyle = p.color.stroke;
    ctx.lineWidth = 0.5;
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.restore();
  }

  function drawHex(ctx, p) {
    const s = p.size * 0.7;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    ctx.globalAlpha = p.opacity;

    ctx.shadowColor = p.color.glow;
    ctx.shadowBlur = s * 3;

    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI / 3) * i - Math.PI / 6;
      const method = i === 0 ? 'moveTo' : 'lineTo';
      ctx[method](Math.cos(angle) * s, Math.sin(angle) * s);
    }
    ctx.closePath();

    ctx.fillStyle = p.color.fill;
    ctx.fill();
    ctx.strokeStyle = p.color.stroke;
    ctx.lineWidth = 0.5;
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.restore();
  }

  function animate() {
    if (!ctx || !canvas || !isVisible) return;

    const w = canvas.width;
    const h = canvas.height;

    ctx.clearRect(0, 0, w, h);

    particles.forEach(p => {
      // Move
      p.x += p.speedX;
      p.y += p.speedY;
      p.rotation += p.rotationSpeed;

      // Twinkle
      p.twinklePhase += p.twinkleSpeed;
      p.opacity = 0.15 + Math.abs(Math.sin(p.twinklePhase)) * 0.5;

      // Wrap around
      if (p.y < -p.size * 2) {
        p.y = h + p.size * 2;
        p.x = Math.random() * w;
      }
      if (p.x < -p.size * 2) p.x = w + p.size * 2;
      if (p.x > w + p.size * 2) p.x = -p.size * 2;

      // Draw
      if (p.shape === 'diamond') {
        drawDiamond(ctx, p);
      } else {
        drawHex(ctx, p);
      }
    });

    // Draw faint connection lines between nearby particles
    if (!isMobile()) {
      ctx.globalAlpha = 0.06;
      ctx.strokeStyle = 'rgba(0, 230, 118, 0.3)';
      ctx.lineWidth = 0.5;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.globalAlpha = 0.04 * (1 - dist / 120);
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }
    }

    animationId = requestAnimationFrame(animate);
  }

  function resize() {
    if (!canvas) return;
    const container = canvas.parentElement;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;
  }

  function init(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    // Clean up any existing
    destroy();

    // Create canvas
    canvas = document.createElement('canvas');
    canvas.className = 'particles-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    container.innerHTML = '';
    container.appendChild(canvas);
    ctx = canvas.getContext('2d');

    resize();

    // Create particles
    const count = getParticleCount();
    particles = [];
    for (let i = 0; i < count; i++) {
      particles.push(createParticle(canvas.width, canvas.height));
    }

    // Start animation
    isVisible = true;
    animate();

    // Resize handler
    window.addEventListener('resize', resize);

    // Visibility observer — pause when off-screen
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver((entries) => {
        isVisible = entries[0].isIntersecting;
        if (isVisible && !animationId) animate();
      }, { threshold: 0.1 });
      observer.observe(container);
    }
  }

  function destroy() {
    if (animationId) {
      cancelAnimationFrame(animationId);
      animationId = null;
    }
    if (observer) {
      observer.disconnect();
      observer = null;
    }
    window.removeEventListener('resize', resize);
    particles = [];
    canvas = null;
    ctx = null;
  }

  return { init, destroy };
})();
