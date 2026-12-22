import { useEffect, useRef } from 'react';

type Star = { x: number; y: number; r: number; phase: number; speed: number };

/**
 * Nền sao lấp lánh trôi chậm (canvas thuần, không thư viện).
 * Tự dừng khi tab ẩn; tôn trọng prefers-reduced-motion (vẽ tĩnh). Nhấn chuột để thêm sao.
 */
export function Starfield() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let stars: Star[] = [];
    let w = 0;
    let h = 0;
    let raf = 0;

    const makeStar = (x = Math.random() * w, y = Math.random() * h): Star => ({
      x,
      y,
      r: Math.random() * 0.9 + 0.35,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.6 + 0.4,
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = Math.round((w * h) / 9000);
      stars = Array.from({ length: Math.min(target, 260) }, () => makeStar());
      if (reduce) draw(0);
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        if (!reduce) {
          s.x += 0.06 * s.speed;
          if (s.x > w + 2) s.x = -2;
        }
        const alpha = reduce ? 0.6 : 0.15 + 0.75 * (0.5 + 0.5 * Math.sin(t / 900 * s.speed + s.phase));
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${alpha.toFixed(3)})`;
        ctx.fill();
      }
    };

    const loop = (t: number) => {
      draw(t);
      raf = requestAnimationFrame(loop);
    };
    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !reduce) raf = requestAnimationFrame(loop);
    };
    const onClick = (e: PointerEvent) => {
      if (stars.length < 400) stars.push(makeStar(e.clientX, e.clientY));
    };

    resize();
    if (!reduce) raf = requestAnimationFrame(loop);
    window.addEventListener('resize', resize);
    window.addEventListener('pointerdown', onClick);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerdown', onClick);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return <canvas ref={ref} className="starfield" aria-hidden />;
}
