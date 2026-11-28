const heroSlide = document.querySelector('.hero-slide');
const nextHeroSlide = document.querySelector('.hero-slide-next');
const originalHero = heroSlide.getAttribute('src');
const heroFrames = [
  [originalHero, ''],
  ['assets/hero/uluwatu.webp', '32% 48%'],
  ['assets/hero/tanah-lot.webp', '84% 52%'],
  ['assets/hero/jatiluwih.webp', '50% 54%'],
  ['assets/hero/rafting-ubud.webp', '50% 50%'],
  ['assets/hero/atv-ubud.webp', '50% 50%'],
  ['assets/hero/bali-swing.webp', '50% 46%'],
  ['assets/hero/tegalalang.webp', '50% 54%'],
];
const reducedHeroMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let currentHeroFrame = 0;
let nextHeroFrame = 1;
let heroFrameReady = false;
let heroFading = false;

function prepareHeroFrame(index) {
  const [src, position] = heroFrames[index];
  nextHeroFrame = index;
  heroFrameReady = false;
  nextHeroSlide.style.setProperty('--hero-position', position);
  nextHeroSlide.src = src;
  nextHeroSlide.decode().then(() => {
    heroFrameReady = true;
  }).catch(() => {
    nextHeroFrame = (index + 1) % heroFrames.length;
  });
}

nextHeroSlide.addEventListener('transitionend', (event) => {
  if (event.propertyName !== 'opacity' || !heroFading) return;

  const [src, position] = heroFrames[nextHeroFrame];
  heroSlide.src = src;
  heroSlide.style.setProperty('--hero-position', position);
  currentHeroFrame = nextHeroFrame;
  nextHeroSlide.style.transition = 'none';
  nextHeroSlide.classList.remove('is-visible');
  // Apply the opacity reset before restoring the transition for the next frame.
  void nextHeroSlide.offsetWidth;
  nextHeroSlide.style.removeProperty('transition');
  heroFading = false;
  prepareHeroFrame((currentHeroFrame + 1) % heroFrames.length);
});

if (!reducedHeroMotion.matches) {
  const startHeroSlider = () => {
    prepareHeroFrame(nextHeroFrame);
    window.setInterval(() => {
      if (document.hidden || reducedHeroMotion.matches || heroFading) return;

      if (!heroFrameReady) {
        const nextSource = heroFrames[nextHeroFrame][0];
        if (nextHeroSlide.getAttribute('src') !== nextSource) prepareHeroFrame(nextHeroFrame);
        return;
      }

      heroFading = true;
      nextHeroSlide.classList.add('is-visible');
    }, 5000);
  };

  if (heroSlide.complete) startHeroSlider();
  else heroSlide.decode().then(startHeroSlider, startHeroSlider);
}
