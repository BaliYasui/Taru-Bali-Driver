const heroSlide = document.querySelector('.hero-slide');
const nextHeroSlide = document.querySelector('.hero-slide-next');
const originalHero = heroSlide.getAttribute('src');
const heroFrames = [
  [originalHero, '', 'Original Bali landscape'],
  ['assets/hero/uluwatu.webp', '32% 48%', 'Uluwatu Temple'],
  ['assets/hero/tanah-lot.webp', '84% 52%', 'Tanah Lot Temple'],
  ['assets/hero/jatiluwih.webp', '50% 54%', 'Jatiluwih Rice Terrace'],
  ['assets/hero/rafting-ubud.webp', '50% 50%', 'Rafting in Ubud'],
  ['assets/hero/atv-ubud.webp', '50% 50%', 'ATV riding in Ubud'],
  ['assets/hero/bali-swing.webp', '50% 46%', 'Bali Swing'],
  ['assets/hero/tegalalang.webp', '50% 54%', 'Tegalalang Rice Terrace'],
];
const reducedHeroMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const heroPagination = document.querySelector('.hero-pagination');
let currentHeroFrame = 0;
let requestedHeroFrame = 0;
let heroChanging = false;
let heroTimer;

const heroDots = heroFrames.map(([, , label], index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label', `Show ${label}`);
  if (index === 0) button.setAttribute('aria-current', 'true');
  button.addEventListener('click', () => {
    requestedHeroFrame = index;
    showRequestedHeroFrame();
    restartHeroTimer();
  });
  heroPagination.append(button);
  return button;
});

function loadHeroFrame(index) {
  const [src, position] = heroFrames[index];
  nextHeroSlide.style.setProperty('--hero-position', position);
  if (nextHeroSlide.getAttribute('src') !== src) nextHeroSlide.src = src;
}

async function showRequestedHeroFrame() {
  if (heroChanging || requestedHeroFrame === currentHeroFrame) return;

  heroChanging = true;
  const index = requestedHeroFrame;
  loadHeroFrame(index);
  try {
    await nextHeroSlide.decode();
    if (index !== requestedHeroFrame) return;

    const fade = reducedHeroMotion.matches ? null : nextHeroSlide.animate(
      [{ opacity: 0 }, { opacity: 1 }],
      { duration: 850, easing: 'ease-in-out', fill: 'forwards' },
    );
    if (fade) await fade.finished;

    const [src, position] = heroFrames[index];
    heroSlide.src = src;
    heroSlide.style.setProperty('--hero-position', position);
    if (fade) fade.cancel();

    heroDots[currentHeroFrame].removeAttribute('aria-current');
    currentHeroFrame = index;
    heroDots[index].setAttribute('aria-current', 'true');
  } catch {
    if (requestedHeroFrame === index) requestedHeroFrame = currentHeroFrame;
  } finally {
    heroChanging = false;
    if (requestedHeroFrame !== currentHeroFrame) showRequestedHeroFrame();
    else if (!reducedHeroMotion.matches) loadHeroFrame((currentHeroFrame + 1) % heroFrames.length);
  }
}

function restartHeroTimer() {
  window.clearInterval(heroTimer);
  if (reducedHeroMotion.matches) return;

  heroTimer = window.setInterval(() => {
    if (document.hidden || heroChanging) return;
    requestedHeroFrame = (currentHeroFrame + 1) % heroFrames.length;
    showRequestedHeroFrame();
  }, 5000);
}

heroPagination.hidden = false;
reducedHeroMotion.addEventListener('change', restartHeroTimer);
const startHeroSlider = () => {
  if (!reducedHeroMotion.matches && !heroChanging && currentHeroFrame === 0) loadHeroFrame(1);
  restartHeroTimer();
};
if (heroSlide.complete) startHeroSlider();
else heroSlide.decode().then(startHeroSlider, startHeroSlider);
