const experience = document.querySelector('[data-experience]');
const envelope = document.querySelector('[data-envelope]');
const toast = document.querySelector('[data-toast]');
const moreButton = document.querySelector('[data-more]');
const moreMessage = document.querySelector('[data-more-message]');
const helpButton = document.querySelector('[data-help]');
const helpPopover = document.querySelector('[data-help-popover]');
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2100);
}

envelope.addEventListener('click', () => {
  const isOpen = experience.classList.toggle('is-open');
  envelope.setAttribute('aria-pressed', String(isOpen));
  envelope.setAttribute('aria-label', isOpen ? 'Закрыть письмо для Мамочки' : 'Открыть письмо для Мамочки');
  if (isOpen) {
    helpPopover.hidden = true;
    helpButton.setAttribute('aria-expanded', 'false');
  }
});

moreButton.addEventListener('click', () => {
  const isExpanded = moreButton.getAttribute('aria-expanded') !== 'true';
  moreButton.setAttribute('aria-expanded', String(isExpanded));
  moreMessage.hidden = !isExpanded;
});

helpButton.addEventListener('click', () => {
  const isExpanded = helpButton.getAttribute('aria-expanded') !== 'true';
  helpButton.setAttribute('aria-expanded', String(isExpanded));
  helpPopover.hidden = !isExpanded;
});

document.addEventListener('click', (event) => {
  if (!helpButton.contains(event.target) && !helpPopover.contains(event.target)) {
    helpPopover.hidden = true;
    helpButton.setAttribute('aria-expanded', 'false');
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !helpPopover.hidden) {
    helpPopover.hidden = true;
    helpButton.setAttribute('aria-expanded', 'false');
    helpButton.focus();
  }
});

document.querySelector('[data-heart]').addEventListener('click', (event) => {
  const button = event.currentTarget;
  const rect = button.getBoundingClientRect();
  for (let index = 0; index < 7; index += 1) {
    const heart = document.createElement('span');
    heart.className = 'floating-heart';
    heart.textContent = index % 3 === 0 ? '♥' : '♡';
    heart.style.left = `${rect.left + rect.width / 2 + (Math.random() - 0.5) * 40}px`;
    heart.style.top = `${rect.top + rect.height / 2}px`;
    heart.style.setProperty('--drift', `${(Math.random() - 0.5) * 115}px`);
    heart.style.setProperty('--spin', `${(Math.random() - 0.5) * 45}deg`);
    heart.style.animationDelay = `${index * 55}ms`;
    document.body.append(heart);
    setTimeout(() => heart.remove(), 1650 + index * 55);
  }
  showToast('Обнимаю тебя, Мамочка! ♥');
});

// The tiny code-like symbols gently follow the pointer, echoing the first idea.
const canvas = document.querySelector('.symbol-field');
const context = canvas?.getContext('2d');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (canvas && context && !reducedMotion) {
  const symbols = '+ $ % ( ) { } * ♥ ✳';
  const particles = [];
  const pointer = { x: -1000, y: -1000, active: false };
  let width = 0;
  let height = 0;
  let frame = 0;
  let lastFrame = 0;
  const isCoarse = window.matchMedia('(pointer: coarse)').matches;
  const count = isCoarse ? 12 : 30;
  const frameInterval = isCoarse ? 68 : 32;
  const fontFamily = getComputedStyle(document.body).fontFamily;

  function resizeCanvas() {
    const ratio = Math.min(window.devicePixelRatio || 1, isCoarse ? 1.25 : 1.5);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  for (let index = 0; index < count; index += 1) {
    particles.push({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      char: symbols[Math.floor(Math.random() * symbols.length)],
      size: 9 + Math.random() * 8,
      speed: 0.08 + Math.random() * 0.17,
      phase: Math.random() * Math.PI * 2,
      tint: Math.random() > 0.72 ? 'rose' : 'green',
    });
    particles[index].font = `${particles[index].size}px ${fontFamily}`;
  }

  function draw(time) {
    if (time - lastFrame < frameInterval) {
      frame = requestAnimationFrame(draw);
      return;
    }
    lastFrame = time;
    context.clearRect(0, 0, width, height);
    for (const particle of particles) {
      particle.y -= particle.speed;
      particle.x += Math.sin(time * 0.0003 + particle.phase) * 0.16;
      if (particle.y < -24) {
        particle.y = height + 18;
        particle.x = Math.random() * width;
      }
      const dx = pointer.x - particle.x;
      const dy = pointer.y - particle.y;
      const distance = Math.hypot(dx, dy);
      const nearPointer = pointer.active && distance < 145;
      if (nearPointer) {
        particle.x -= (dx / Math.max(distance, 1)) * 0.26;
        particle.y -= (dy / Math.max(distance, 1)) * 0.2;
      }
      context.globalAlpha = nearPointer ? 0.35 * (1 - distance / 190) + 0.13 : 0.13;
      context.fillStyle = particle.tint === 'rose' ? '#be6c72' : '#69806e';
      context.font = particle.font;
      context.fillText(particle.char, particle.x, particle.y);
    }
    context.globalAlpha = 1;
    frame = requestAnimationFrame(draw);
  }

  resizeCanvas();
  frame = requestAnimationFrame(draw);
  window.addEventListener('resize', resizeCanvas, { passive: true });
  window.addEventListener('pointermove', (event) => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.active = true;
  }, { passive: true });
  window.addEventListener('pointerout', (event) => {
    if (!event.relatedTarget) pointer.active = false;
  }, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(frame);
    else {
      lastFrame = 0;
      frame = requestAnimationFrame(draw);
    }
  });
}
