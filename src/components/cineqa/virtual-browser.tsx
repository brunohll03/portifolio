import { useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Clapperboard, Expand, RotateCw } from 'lucide-react';

type Props = {
  url: string;
  canBack: boolean;
  canForward: boolean;
  expanded: boolean;
  scrollable?: boolean;
  onNavigate: (url: string) => void;
  onBack: () => void;
  onForward: () => void;
  onRefresh: () => void;
  onExpand: () => void;
  children: React.ReactNode;
};

export function VirtualBrowser({ url, canBack, canForward, expanded, scrollable = false, onNavigate, onBack, onForward, onRefresh, onExpand, children }: Props) {
  const [address, setAddress] = useState(url);
  const contentRef = useRef<HTMLDivElement>(null);
  if (address !== url && !address.trim()) setAddress(url);

  useLayoutEffect(() => {
    const content = contentRef.current;
    const app = content?.querySelector<HTMLElement>(':scope > .cine-app');
    const page = app?.querySelector<HTMLElement>(':scope > .cine-app-page');
    if (!content || !app || !page) return;

    if (scrollable) {
      page.style.zoom = '';
      page.style.width = '';
      return;
    }

    let frame = 0;
    let disposed = false;
    const fit = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (disposed) return;
        const isMobile = window.matchMedia('(max-width: 620px)').matches;
        if (isMobile) {
          page.style.zoom = '';
          page.style.width = '100%';
          return;
        }
        const navHeight = app.querySelector<HTMLElement>('.cine-site-nav')?.offsetHeight ?? 0;
        const noticeHeight = app.querySelector<HTMLElement>('.cine-notice')?.offsetHeight ?? 0;
        const availableHeight = Math.max(1, content.clientHeight - navHeight - noticeHeight);
        const availableWidth = Math.max(1, content.clientWidth);

        page.style.zoom = '1';
        page.style.width = '100%';
        const isCinemaHome = Boolean(page.querySelector(':scope > .cine-home'));
        const widthScale = isCinemaHome ? 1 : availableWidth / Math.max(1, page.scrollWidth);
        const scale = Math.min(1, availableHeight / Math.max(1, page.scrollHeight), widthScale);
        page.style.zoom = String(scale);
        page.style.width = '100%';
      });
    };

    const resizeObserver = new ResizeObserver(fit);
    resizeObserver.observe(content);
    const mutationObserver = new MutationObserver(fit);
    mutationObserver.observe(app, { childList: true, characterData: true, subtree: true });
    page.addEventListener('load', fit, true);
    let cancelled = false;
    void document.fonts.ready.then(() => { if (!cancelled) fit(); });
    fit();
    return () => {
      disposed = true;
      cancelled = true;
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      mutationObserver.disconnect();
      page.removeEventListener('load', fit, true);
      page.style.zoom = '';
      page.style.width = '';
    };
  }, [url, scrollable]);
  return <div className="cine-browser">
    <div className="cine-browser__tab"><span className="cine-browser__tab-icon"><Clapperboard size={14} /></span><span>CineQA — Cinema</span></div>
    <div className="cine-browser__toolbar">
      <button aria-label="Voltar" disabled={!canBack} onClick={onBack}><ArrowLeft size={16} /></button>
      <button aria-label="Avançar" disabled={!canForward} onClick={onForward}><ArrowRight size={16} /></button>
      <button aria-label="Atualizar" onClick={() => { setAddress(url); onRefresh(); }}><RotateCw size={15} /></button>
      <form className="cine-browser__address" onSubmit={event => { event.preventDefault(); onNavigate(address); }}>
        <span>⌕</span><input aria-label="Endereço do CineQA" value={address} onChange={event => setAddress(event.target.value)} onFocus={event => event.currentTarget.select()} />
        <button type="submit">Ir</button>
      </form>
      <button aria-label={expanded ? 'Restaurar janela' : 'Expandir janela'} onClick={onExpand}><Expand size={15} /></button>
    </div>
    <div className={`cine-browser__content${scrollable ? ' cine-browser__content--scrollable' : ''}`} ref={contentRef} key={url}>{children}</div>
    <div className="cine-browser__status"><span><i /> Conexão simulada segura</span><span>cineqa.test</span></div>
  </div>;
}
