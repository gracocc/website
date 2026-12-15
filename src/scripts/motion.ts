const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
const main = document.querySelector('main');
const cardSelector = '.card:not(.member-carousel .member-card), .purpose-card, .publication, .research-panel';

if (main) {
  const cards = main.querySelectorAll<HTMLElement>(cardSelector);
  for (const card of cards) card.dataset.motionCard = '';

  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    const observer = new IntersectionObserver(entries => {
      let cardIndex = 0;
      for (const entry of entries.filter(item => item.isIntersecting).sort((a, b) =>
        a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left
      )) {
        if (entry.target instanceof HTMLElement && entry.target.matches('.member-card, .research-panel, .agenda-item, .publication-spread article')) {
          entry.target.style.setProperty('--reveal-delay', Math.min(cardIndex++ * 95, 380) + 'ms');
        }
        entry.target.classList.remove('motion-waiting');
        if (!reducedMotion.matches) entry.target.classList.add('motion-entered');
        observer.unobserve(entry.target);
      }
    }, { threshold: .08 });

    const reveal = main.querySelectorAll(
      cardSelector + ', .editorial-heading h2, .member-category > h2, .agenda-layout h2, .agenda-item, .publication-spread article, .team-spread h2, .team-spread .team-photo, .about-gallery'
    );
    for (const element of reveal) {
      if (element.getBoundingClientRect().top >= innerHeight) {
        element.classList.add('motion-waiting');
        observer.observe(element);
      }
    }
  }

  let activeCard: HTMLElement | null = null;
  let frame = 0;
  let pointerX = 0;
  let pointerY = 0;

  function resetCard() {
    activeCard?.style.removeProperty('--motion-x');
    activeCard?.style.removeProperty('--motion-y');
    activeCard = null;
    cancelAnimationFrame(frame);
    frame = 0;
  }

  main.addEventListener('pointermove', event => {
    if (!finePointer.matches || reducedMotion.matches || event.pointerType === 'touch') return;
    const card = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-motion-card]') : null;
    if (card !== activeCard) {
      resetCard();
      activeCard = card;
    }
    if (!activeCard) return;
    pointerX = event.clientX;
    pointerY = event.clientY;
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (!activeCard) return;
      const bounds = activeCard.getBoundingClientRect();
      const center = (value: number) => Math.max(-.5, Math.min(.5, value - .5));
      activeCard.style.setProperty('--motion-x', (-center((pointerY - bounds.top) / bounds.height) * 3) + 'deg');
      activeCard.style.setProperty('--motion-y', (center((pointerX - bounds.left) / bounds.width) * 3) + 'deg');
    });
  }, { passive: true });

  main.addEventListener('pointerleave', resetCard);
  reducedMotion.addEventListener('change', resetCard);
  finePointer.addEventListener('change', resetCard);
}
