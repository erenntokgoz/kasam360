import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

const all = <T extends Element = HTMLElement>(selector: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll<T>(selector));

// Bölüm aşaması: görünüm merkezine giren bölümün data-phase değeri kameraya iletilir.
// IntersectionObserver kullanılır; böylece azaltılmış harekette de kamera bölümü izler.
export function watchPhases(onPhase: (index: number) => void): () => void {
  const sections = all('[data-phase]');
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) onPhase(Number((entry.target as HTMLElement).dataset.phase ?? 0));
      }
    },
    { rootMargin: '-45% 0px -45% 0px' },
  );
  sections.forEach((s) => io.observe(s));
  return () => io.disconnect();
}

// Kaydırma ve açılış animasyonları. Azaltılmış harekette hiçbir şey kurulmaz; içerik olduğu gibi görünür.
export function startEffects(reduce: boolean): () => void {
  if (reduce) return () => undefined;
  gsap.registerPlugin(ScrollTrigger);

  const lenis = new Lenis({ lerp: 0.12, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  const tick = (t: number) => lenis.raf(t * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  const anchors: Array<[HTMLAnchorElement, (e: Event) => void]> = [];
  all<HTMLAnchorElement>('a[href^="#"]').forEach((a) => {
    const href = a.getAttribute('href') ?? '';
    if (href.length < 2) return;
    const handler = (e: Event) => {
      const target = document.querySelector<HTMLElement>(href);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -72 });
    };
    a.addEventListener('click', handler);
    anchors.push([a, handler]);
  });

  const ctx = gsap.context(() => {
    // Tek orkestre açılış: başlık satırları maskeden yükselir, ardından cümle ve düğmeler gelir.
    gsap
      .timeline({ delay: 0.15, defaults: { ease: 'power4.out' } })
      .from('[data-fx="line"]', { yPercent: 110, duration: 1, stagger: 0.12 })
      .from('[data-fx="hero-rest"]', { autoAlpha: 0, y: 16, duration: 0.7, stagger: 0.08 }, '-=0.6');

    all('[data-fx="card"]').forEach((card) => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: card, start: 'top 80%', once: true } });
      tl.from(card, { autoAlpha: 0, y: 36, duration: 0.8, ease: 'power3.out' });
      const grow = all('[data-grow]', card);
      if (grow.length) tl.from(grow, { scaleX: 0, transformOrigin: '0 50%', duration: 0.9, stagger: 0.08, ease: 'power2.out' }, '-=0.4');
    });
  });
  void document.fonts.ready.then(() => ScrollTrigger.refresh());

  return () => {
    anchors.forEach(([a, h]) => a.removeEventListener('click', h));
    ctx.revert();
    gsap.ticker.remove(tick);
    lenis.destroy();
  };
}
