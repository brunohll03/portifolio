import { useEffect, useRef } from 'react';

export function BugCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    if (!cursor || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    let releaseTimer = 0;
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const target = event.target;
      const overLab = target instanceof Element && target.closest('.lab-section .bank-shell, .lab-select-content');
      cursor.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0) translate(-50%, -50%)`;
      cursor.classList.toggle('bug-cursor--hidden', Boolean(overLab));
      cursor.classList.add('bug-cursor--visible');
    };
    const click = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      cursor.classList.remove('bug-cursor--clicking');
      void cursor.offsetWidth;
      cursor.classList.add('bug-cursor--clicking');
      window.clearTimeout(releaseTimer);
      releaseTimer = window.setTimeout(() => cursor.classList.remove('bug-cursor--clicking'), 420);
    };
    const leave = () => cursor.classList.remove('bug-cursor--visible', 'bug-cursor--clicking');

    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', click, true);
    document.documentElement.addEventListener('pointerleave', leave);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', click, true);
      document.documentElement.removeEventListener('pointerleave', leave);
      window.clearTimeout(releaseTimer);
    };
  }, []);

  return <div ref={cursorRef} className="bug-cursor" aria-hidden="true">
    <svg viewBox="0 0 48 48" focusable="false">
      <g className="bug-cursor__legs" fill="none" stroke="#b91425" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.5">
        <path className="bug-cursor__leg bug-cursor__leg--left-top" d="M14 17c-3-2-4.5-4.5-4.5-7.5" />
        <path className="bug-cursor__leg bug-cursor__leg--right-top" d="M34 17c3-2 4.5-4.5 4.5-7.5" />
        <path className="bug-cursor__leg bug-cursor__leg--left-mid" d="M12 22H5" />
        <path className="bug-cursor__leg bug-cursor__leg--right-mid" d="M36 22h7" />
        <path className="bug-cursor__leg bug-cursor__leg--left-bottom" d="M11.5 30H4.5" />
        <path className="bug-cursor__leg bug-cursor__leg--right-bottom" d="M36.5 30h7" />
      </g>
      <path d="M16 13.5c.6-5.1 3.6-8.4 8-8.4s7.4 3.3 8 8.4c-2.2-.8-4.9-1.3-8-1.3s-5.8.5-8 1.3Z" fill="#ed1b2f" stroke="#b91425" strokeLinejoin="round" strokeWidth="1.5" />
      <path d="M15.2 14.5c-5.8 3-9.1 8.6-9.1 15.2 0 9.4 7.6 16.3 17.9 16.3s17.9-6.9 17.9-16.3c0-6.6-3.3-12.2-9.1-15.2-2.6-1.3-5.6-2-8.8-2s-6.2.7-8.8 2Z" fill="#ed1b2f" stroke="#b91425" strokeLinejoin="round" strokeWidth="1.5" />
      <path d="M24 15v29" fill="none" stroke="#fff" strokeLinecap="round" strokeWidth="2.7" />
    </svg>
  </div>;
}
