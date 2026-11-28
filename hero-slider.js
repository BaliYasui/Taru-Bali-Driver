const heroSlide = document.querySelector('.hero-slide');
const nextHeroSlide = document.querySelector('.hero-slide-next');
const originalHero = heroSlide.getAttribute('src');
const tourHero = document.querySelector('.tour-hero-slider');
const tourHeroCaption = tourHero?.querySelector('.tour-hero-caption');
const heroFrames = tourHero ? Array.from(document.querySelectorAll('.itinerary-stop')).flatMap((stop) => {
  const label = stop.querySelector('h3').textContent;
  return Array.from(stop.querySelectorAll('img')).map((image, index, images) => [
    image.getAttribute('src').replace('/s320/', '/s1200/'),
    'center',
    images.length === 1 ? label : image.alt,
    image.getAttribute('src'),
  ]);
}) : [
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
const unavailableHeroFrames = new Set();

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

function loadHeroFrame(index, fallback = false) {
  const [preferred, position, , original] = heroFrames[index];
  const src = fallback && original ? original : preferred;
  nextHeroSlide.style.setProperty('--hero-position', position);
  if (nextHeroSlide.getAttribute('src') !== src) nextHeroSlide.src = src;
}

async function showRequestedHeroFrame() {
  if (heroChanging || requestedHeroFrame === currentHeroFrame) return;

  heroChanging = true;
  const index = requestedHeroFrame;
  loadHeroFrame(index);
  try {
    try {
      await nextHeroSlide.decode();
    } catch (error) {
      if (!tourHero || heroFrames[index][0] === heroFrames[index][3]) throw error;
      loadHeroFrame(index, true);
      await nextHeroSlide.decode();
    }
    if (index !== requestedHeroFrame) return;

    const fade = reducedHeroMotion.matches ? null : nextHeroSlide.animate(
      [{ opacity: 0 }, { opacity: 1 }],
      { duration: 850, easing: 'ease-in-out', fill: 'forwards' },
    );
    if (fade) await fade.finished;

    const [, position, label] = heroFrames[index];
    heroSlide.src = nextHeroSlide.getAttribute('src');
    if (tourHeroCaption) {
      heroSlide.alt = label;
      tourHeroCaption.textContent = label;
    }
    unavailableHeroFrames.delete(index);
    heroSlide.style.setProperty('--hero-position', position);
    if (fade) fade.cancel();

    heroDots[currentHeroFrame].removeAttribute('aria-current');
    currentHeroFrame = index;
    heroDots[index].setAttribute('aria-current', 'true');
  } catch {
    unavailableHeroFrames.add(index);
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
    for (let offset = 1; offset < heroFrames.length; offset++) {
      const index = (currentHeroFrame + offset) % heroFrames.length;
      if (unavailableHeroFrames.has(index)) continue;
      requestedHeroFrame = index;
      showRequestedHeroFrame();
      break;
    }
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
