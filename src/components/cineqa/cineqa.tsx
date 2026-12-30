import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft, ArrowRight, Armchair, CalendarDays, Check, ChevronDown, Clapperboard, Clock3, Film,
  LockKeyhole, LogOut, MapPin, MonitorPlay, Search, ShieldCheck, Ticket, UserRound, X,
} from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { VirtualBrowser } from './virtual-browser';
import './cineqa.css';
import './cineqa-admin.css';
import './cineqa-overrides.css';
import {
  CINEMA_ROOMS, SEATS, STORAGE_KEY, activeBugs, brl, formatDate, initialMovies, makeInitialData, sessionOccupied,
  type CineData, type CineMovie, type CineSession, type CineUser, type Reservation,
} from './data';

function Poster({ movie, large = false }: { movie: CineMovie; large?: boolean }) {
  return <div className={`cine-poster${large ? ' cine-poster--large' : ''}`} style={{ '--poster-accent': movie.accent } as React.CSSProperties}>
    <img className="cine-poster__image" src={movie.image} alt="" loading={large ? 'eager' : 'lazy'} decoding="async" />
    <span className="cine-poster__kicker">CINEQA ORIGINAL</span><strong>{movie.poster}</strong><small>{movie.genre} · {movie.duration} min</small>
    <i>ESTREIA</i>
  </div>;
}

function PageHeader({ eyebrow, title, copy, back }: { eyebrow: string; title: string; copy?: string; back?: () => void }) {
  return <div className="cine-page-head">{back && <button className="cine-back-link" onClick={back}><ArrowLeft size={15} /> Voltar</button>}<span>{eyebrow}</span><h1>{title}</h1>{copy && <p>{copy}</p>}</div>;
}

function formatCpf(value?: string) {
  if (!value) return '—';
  const digits = value.replace(/\D/g, '');
  return digits.length === 11 ? digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4') : value;
}

export function CinemaHome({ movies, onOpen }: { movies: CineMovie[]; onOpen: (id: string) => void }) {
  const featured = movies[0] ?? initialMovies[0]!;
  return <div className="cine-home">
    <section className="cine-hero" style={{ '--poster-accent': featured?.accent ?? '#7b3e52' } as React.CSSProperties}>
      <button type="button" className="cine-hero__art" aria-label={`Ver detalhes de ${featured.title}`} onClick={() => onOpen(featured.id)}><img src={featured.image} alt="" decoding="async" /></button>
      <div className="cine-hero__copy"><h1>As grandes estreias<br /><em>começam</em> aqui.</h1>
        {featured && <div className="cine-featured"><span>EM CARTAZ · DESTAQUE</span><strong>{featured.title}</strong><small>{featured.genre} <i /> {featured.duration} min <i /> {featured.rating}</small></div>}
        <button className="cine-button cine-button--red" onClick={() => featured && onOpen(featured.id)}>Ver sessões <ArrowRight size={17} /></button>
      </div>
      <div className="cine-hero__vertical">CINEQA — CINEMA & EXPERIÊNCIAS</div>
    </section>
    <section className="cine-home-row"><div><span className="cine-eyebrow">AGORA EM CARTAZ</span><h2>Encontre sua próxima história.</h2></div><span className="cine-home-drag-hint">ARRASTE PARA O LADO <ArrowRight size={12} /></span></section>
    <MovieCarousel movies={movies} onOpen={onOpen} />
  </div>;
}

function MovieCard({ movie, onClick }: { movie: CineMovie; onClick: () => void }) {
  return <button className="cine-movie-card" onClick={onClick}><Poster movie={movie} /><span className="cine-movie-card__meta">{movie.genre}<i /> {movie.duration} min</span><strong>{movie.title}</strong><small>{movie.rating} · Ingressos a partir de {brl(movie.price / 2)}</small></button>;
}

function MovieCarousel({ movies, onOpen }: { movies: CineMovie[]; onOpen: (id: string) => void }) {
  const drag = useRef<{ pointerId: number; startX: number; startScrollLeft: number; zoom: number; moved: boolean } | null>(null);
  return <div
    className="cine-movie-grid cine-movie-grid--home"
    role="region"
    aria-label="Filmes em cartaz. Arraste para o lado para ver mais filmes."
    onPointerDown={event => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      const pageZoom = Number.parseFloat((event.currentTarget.closest('.cine-app-page') as HTMLElement | null)?.style.zoom ?? '1') || 1;
      drag.current = { pointerId: event.pointerId, startX: event.clientX, startScrollLeft: event.currentTarget.scrollLeft, zoom: pageZoom, moved: false };
      event.currentTarget.classList.add('is-grabbing');
      event.currentTarget.setPointerCapture(event.pointerId);
    }}
    onPointerMove={event => {
      const current = drag.current;
      if (!current || current.pointerId !== event.pointerId) return;
      const delta = (event.clientX - current.startX) / current.zoom;
      if (Math.abs(event.clientX - current.startX) > 5) current.moved = true;
      if (current.moved) {
        event.preventDefault();
        event.currentTarget.scrollLeft = current.startScrollLeft - delta;
      }
    }}
    onPointerUp={event => {
      event.currentTarget.classList.remove('is-grabbing');
      if (drag.current?.pointerId === event.pointerId && event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    }}
    onPointerCancel={event => { event.currentTarget.classList.remove('is-grabbing'); drag.current = null; }}
    onClickCapture={event => {
      if (!drag.current?.moved) { drag.current = null; return; }
      event.preventDefault();
      event.stopPropagation();
      drag.current = null;
      event.currentTarget.classList.remove('is-grabbing');
    }}
  >{movies.map(movie => <MovieCard key={movie.id} movie={movie} onClick={() => onOpen(movie.id)} />)}</div>;
}

export function MovieCatalog({ movies, onOpen }: { movies: CineMovie[]; onOpen: (id: string) => void }) {
  const [query, setQuery] = useState(''); const [genre, setGenre] = useState('Todos');
  const genres = ['Todos', ...new Set(movies.map(movie => movie.genre))];
  const shown = movies.filter(movie => movie.title.toLocaleLowerCase('pt-BR').includes(query.toLocaleLowerCase('pt-BR')) && (genre === 'Todos' || movie.genre === genre));
  return <div className="cine-page cine-catalog"><PageHeader eyebrow="CINEQA · PROGRAMAÇÃO" title="Filmes em cartaz" copy="Escolha uma história e descubra os horários disponíveis." />
    <div className="cine-catalog-tools"><label><Search size={16} /><input placeholder="Buscar filme" aria-label="Buscar filme" value={query} onChange={event => setQuery(event.target.value)} /></label><label className="cine-select-wrap"><Film size={15} /><select aria-label="Filtrar por gênero" value={genre} onChange={event => setGenre(event.target.value)}>{genres.map(item => <option key={item}>{item}</option>)}</select><ChevronDown size={14} /></label></div>
    <div className="cine-movie-grid">{shown.map(movie => <MovieCard key={movie.id} movie={movie} onClick={() => onOpen(movie.id)} />)}</div>{shown.length === 0 && <div className="cine-empty">Não encontramos filmes com esses filtros.</div>}
  </div>;
}

export function MovieDetails({ movie, onBack, onBuy }: { movie: CineMovie; onBack: () => void; onBuy: (session: CineSession) => void }) {
  const [date, setDate] = useState(movie.sessions[0]?.date ?? '');
  const [room, setRoom] = useState<string>(CINEMA_ROOMS[0]);
  const sessions = movie.sessions.filter(session => session.date === date && session.room === room);
  return <div className="cine-page cine-details"><PageHeader eyebrow="CINEQA · DETALHES DO FILME" title={movie.title} copy="Escolha uma sessão para continuar com sua reserva." back={onBack} />
    <div className="cine-detail-layout"><Poster movie={movie} large /><div className="cine-detail-copy"><div className="cine-detail-tags"><span>{movie.genre}</span><span>{movie.duration} min</span><span>Classificação {movie.rating}</span></div><p>{movie.synopsis}</p><div className="cine-price-line"><span>Inteira <strong>{brl(movie.price)}</strong></span><span>Meia-entrada <strong>{brl(movie.price / 2)}</strong></span></div>
      <div className="cine-session-pick"><strong><CalendarDays size={16} /> Escolha a data</strong><div className="cine-date-options">{[...new Set(movie.sessions.map(session => session.date))].map(item => <button className={item === date ? 'is-selected' : ''} key={item} onClick={() => setDate(item)}>{formatDate(item)}</button>)}</div><strong><MapPin size={16} /> Escolha a sala</strong><div className="cine-room-options">{CINEMA_ROOMS.map(item => <button className={item === room ? 'is-selected' : ''} key={item} onClick={() => setRoom(item)}>{item}</button>)}</div><strong><Clock3 size={16} /> Horários disponíveis</strong><div className="cine-time-options">{sessions.map(session => <button key={session.id} onClick={() => onBuy(session)}><b>{session.time}</b><small>{session.room}</small></button>)}{sessions.length === 0 && <span className="cine-no-sessions">Não há horários disponíveis para esta sala nesta data.</span>}</div></div>
    </div></div>
  </div>;
}

export function Registration({ onRegister, onLogin }: { onRegister: (name: string, email: string, username: string, cpf: string, password: string) => string; onLogin: () => void }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [cpf, setCpf] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [message, setMessage] = useState('');

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (password.length < 8) { setMessage('Use pelo menos 8 caracteres na senha.'); return; }
    if (password !== confirm) { setMessage('As senhas não coincidem.'); return; }
    if (cpf.replace(/\D/g, '').length !== 11) { setMessage('Informe um CPF fictício com 11 dígitos.'); return; }
    setMessage(onRegister(name, email, username, cpf, password));
  }

  function updateCpf(value: string) {
    const digits = value.replace(/\D/g, '').slice(0, 11);
    const formatted = digits
      .replace(/^(\d{3})(\d)/, '$1.$2')
      .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
      .replace(/^(\d{3})\.(\d{3})\.(\d{3})(\d)/, '$1.$2.$3-$4');
    setCpf(formatted);
  }

  return <div className="cine-page cine-auth-page"><PageHeader eyebrow="CINEQA · NOVA CONTA" title="Seu lugar está esperando." copy="Crie sua conta fictícia para reservar ingressos no laboratório." /><form className="cine-auth-card" onSubmit={submit}>
    <span className="cine-auth-icon"><UserRound size={20} /></span>
    <label>Nome completo<input autoComplete="name" required minLength={2} value={name} onChange={event => setName(event.target.value)} placeholder="Como podemos chamar você?" /></label>
    <label>E-mail<input type="email" autoComplete="email" required value={email} onChange={event => setEmail(event.target.value)} placeholder="voce@exemplo.test" /></label>
    <label>Nome de usuário<input autoComplete="username" required minLength={3} value={username} onChange={event => setUsername(event.target.value)} placeholder="Escolha um usuário" /></label>
    <label>CPF fictício<input type="text" inputMode="numeric" autoComplete="off" maxLength={14} required value={cpf} onChange={event => updateCpf(event.target.value)} placeholder="000.000.000-00" /></label>
    <small className="cine-cpf-hint">Use somente um CPF fictício neste ambiente.</small>
    <label>Senha<input type="password" autoComplete="new-password" minLength={8} required value={password} onChange={event => setPassword(event.target.value)} placeholder="Mínimo de 8 caracteres" /></label>
    <label>Confirme sua senha<input type="password" autoComplete="new-password" required value={confirm} onChange={event => setConfirm(event.target.value)} placeholder="Repita a senha" /></label>
    <button className="cine-button cine-button--red" type="submit">Criar conta <ArrowRight size={16} /></button>{message && <p className="cine-inline-message" role="status">{message}</p>}
    <p className="cine-auth-foot">Já tem uma conta? <button type="button" onClick={onLogin}>Entrar</button></p>
  </form></div>;
}

export function Login({ users, onLogin, onRegister }: { users: CineUser[]; onLogin: (identifier: string, password: string) => string; onRegister: () => void }) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  function submit(event: React.FormEvent) { event.preventDefault(); setMessage(onLogin(identifier, password)); }
  return <div className="cine-page cine-auth-page"><PageHeader eyebrow="CINEQA · ACESSO" title="Entre para reservar." copy="Acesse com e-mail, CPF ou nome de usuário." /><form className="cine-auth-card" onSubmit={submit}>
    <span className="cine-auth-icon"><LockKeyhole size={20} /></span>
    <label>E-mail, CPF ou nome de usuário<input type="text" autoComplete="username" required value={identifier} onChange={event => setIdentifier(event.target.value)} placeholder="E-mail, CPF ou usuário" /></label>
    <label>Senha<input type="password" autoComplete="current-password" required value={password} onChange={event => setPassword(event.target.value)} placeholder="Sua senha" /></label>
    <button className="cine-button cine-button--red" type="submit">Entrar <ArrowRight size={16} /></button>{message && <p className="cine-inline-message" role="status">{message}</p>}
    <div className="cine-demo-accounts"><strong>Conta de demonstração</strong>{users.filter(user => user.id === 'user-demo').map(user => <small key={user.id}>Cliente: <code>{user.email}</code> / <code>{user.password}</code></small>)}</div>
    <p className="cine-auth-foot">Ainda não tem conta? <button type="button" onClick={onRegister}>Cadastre-se</button></p>
  </form></div>;
}
export function SeatMap({ data, movie, session, selected, halfSeats, onHalfChange, onToggle, onBack, onPayment, user }: { data: CineData; movie: CineMovie; session: CineSession; selected: string[]; halfSeats: string[]; onHalfChange: (seats: string[]) => void; onToggle: (seat: string) => void; onBack: () => void; onPayment: () => void; user: CineUser | null }) {
  const occupiedCount = SEATS.filter(seat => sessionOccupied(data, movie.id, session.id, seat)).length;
  return <div className="cine-page cine-seat-page"><PageHeader eyebrow="CINEQA · ESCOLHA DE LUGARES" title="Seu lugar na história." copy={`${movie.title} · ${formatDate(session.date)} · ${session.time} · ${session.room}`} back={onBack} />
    {!user && !data.bugs['CIN-03'] && <div className="cine-inline-message">Entre na sua conta para escolher as poltronas. <a href="#" onClick={event => { event.preventDefault(); window.dispatchEvent(new CustomEvent('cineqa-go-login')); }}>Ir para login</a></div>}
    <div className="cine-seat-layout"><div className="cine-seat-map"><div className="cine-screen"><MonitorPlay size={17} /> TELA</div><div className="cine-seat-rows">{['A', 'B', 'C', 'D', 'E'].map(row => <div className="cine-seat-row" key={row}><span>{row}</span>{Array.from({ length: 10 }, (_, index) => { const seat = `${row}${index + 1}`; const occupied = sessionOccupied(data, movie.id, session.id, seat); const confirmed = data.reservations.some(item => item.movieId === movie.id && item.sessionId === session.id && item.seats.includes(seat) && (item.status === 'confirmed' || (item.status === 'canceled' && data.bugs['CIN-10']))); const isSelected = selected.includes(seat); const blocked = occupied && !data.bugs['CIN-05']; return <button key={seat} disabled={blocked || (!user && !data.bugs['CIN-03'])} aria-label={`Poltrona ${seat}${confirmed ? ', reserva confirmada' : occupied ? ', ocupada' : isSelected ? ', selecionada' : ', disponível'}`} aria-pressed={isSelected} className={`cine-seat${occupied ? ' is-occupied' : ''}${confirmed ? ' is-confirmed' : ''}${isSelected ? ' is-selected' : ''}`} onClick={() => onToggle(seat)}><Armchair size={16} /><small>{index + 1}</small></button>; })}<span>{row}</span></div>)}</div><div className="cine-seat-legend"><span><i /> Disponível</span><span><i className="is-selected" /> Selecionada</span><span><i className="is-occupied" /> Ocupada</span><span><i className="is-confirmed" /> Confirmada</span></div><small className="cine-seat-count">{50 - occupiedCount} disponíveis · máximo de 6 por reserva</small></div>
      <BookingSummary movie={movie} session={session} selected={selected} user={user} halfSeats={halfSeats} discount={data.bugs['CIN-07'] ? 0.8 : 0.5} onHalfChange={onHalfChange} onPayment={onPayment} /></div>
  </div>;
}

export function BookingSummary({ movie, session, selected, halfSeats, discount, onHalfChange, user, onPayment }: { movie: CineMovie; session: CineSession; selected: string[]; halfSeats: string[]; discount: number; onHalfChange: (seats: string[]) => void; user: CineUser | null; onPayment: () => void }) {
  const total = selected.reduce((sum, seat) => sum + movie.price * (halfSeats.includes(seat) ? discount : 1), 0);
  return <aside className="cine-booking-summary"><span className="cine-eyebrow">RESUMO DA RESERVA</span><h2>{movie.title}</h2><div className="cine-booking-facts"><span><CalendarDays size={14} /> {formatDate(session.date)}</span><span><Clock3 size={14} /> {session.time} · {session.room}</span><span><MapPin size={14} /> CineQA Campinas</span></div><div className="cine-booking-seats"><strong>Poltronas selecionadas</strong>{selected.length ? <div>{selected.map(seat => <label key={seat}><span>{seat}</span><select aria-label={`Tipo de ingresso ${seat}`} value={halfSeats.includes(seat) ? 'half' : 'full'} onChange={event => onHalfChange(event.target.value === 'half' ? [...new Set([...halfSeats, seat])] : halfSeats.filter(item => item !== seat))}><option value="full">Inteira · {brl(movie.price)}</option><option value="half">Meia · {brl(movie.price * discount)}</option></select></label>)}</div> : <small>Selecione até seis lugares no mapa.</small>}</div><div className="cine-booking-total"><span>Total da reserva</span><strong>{brl(total)}</strong><small>Pagamento</small></div><button className="cine-button cine-button--red" disabled={!selected.length || !user} onClick={onPayment}>Ir para pagamento <ArrowRight size={16} /></button>{!user && <small className="cine-summary-note">Entre para continuar.</small>}</aside>;
}

export function Payment({ movie, session, selected, halfSeats, total, onConfirm, message, onBack }: { movie: CineMovie; session: CineSession; selected: string[]; halfSeats: string[]; total: number; onConfirm: (method: 'pix' | 'credit' | 'debit', outcome: 'approved' | 'declined' | 'pending' | 'canceled') => void; message: string; onBack: () => void }) {
  const [method, setMethod] = useState<'pix' | 'credit' | 'debit'>('pix'); const [outcome, setOutcome] = useState<'approved' | 'declined' | 'pending' | 'canceled'>('approved');
  return <div className="cine-page cine-payment"><PageHeader eyebrow="CINEQA · CHECKOUT" title="Só falta confirmar." copy="Este pagamento é fictício. Não informe dados de cartão ou bancários." back={onBack} /><div className="cine-payment-layout"><div className="cine-payment-options"><section><h2>Forma de pagamento</h2><div className="cine-pay-methods">{([{ id: 'pix', label: 'Pix', icon: '◇' }, { id: 'credit', label: 'Crédito', icon: '▣' }, { id: 'debit', label: 'Débito', icon: '▤' }] as const).map(item => <button key={item.id} aria-pressed={method === item.id} className={method === item.id ? 'is-selected' : ''} onClick={() => setMethod(item.id)}><span>{item.icon}</span>{item.label}{method === item.id && <Check size={15} />}</button>)}</div><small>Nenhum dado financeiro será solicitado ou enviado.</small></section><section><h2>Resultado</h2><div className="cine-outcomes">{([{ id: 'approved', label: 'Aprovado' }, { id: 'declined', label: 'Recusado' }, { id: 'pending', label: 'Pendente' }, { id: 'canceled', label: 'Cancelado' }] as const).map(item => <button key={item.id} className={outcome === item.id ? 'is-selected' : ''} aria-pressed={outcome === item.id} onClick={() => setOutcome(item.id)}>{item.label}</button>)}</div></section><button className="cine-button cine-button--red" onClick={() => onConfirm(method, outcome)}>{outcome === 'approved' ? 'Confirmar pagamento' : `Pagamento ${outcome === 'declined' ? 'recusado' : outcome === 'pending' ? 'pendente' : 'cancelado'}`} · {brl(total)} <ArrowRight size={16} /></button>{message && <p className="cine-inline-message" role="status">{message}</p>}</div><aside className="cine-payment-ticket"><Poster movie={movie} /><div><span>SEU INGRESSO</span><h3>{movie.title}</h3><p>{formatDate(session.date)} · {session.time}<br />{session.room} · Poltronas {selected.join(', ')}</p><hr /><small>{selected.length} ingresso(s) · {halfSeats.length} meia(s)</small><strong>{brl(total)}</strong></div></aside></div></div>;
}

export function Reservations({ data, user, onCancel, onLogin }: { data: CineData; user: CineUser | null; onCancel: (reservation: Reservation) => void; onLogin: () => void }) {
  const visibleUser = user ?? (data.bugs['CIN-03'] ? data.users.find(item => item.role === 'customer') ?? null : null);
  const items = data.reservations.filter(item => item.userId === visibleUser?.id);
  return <div className="cine-page cine-reservations"><PageHeader eyebrow="CINEQA · SUA CONTA" title="Minhas reservas" />{!visibleUser ? <div className="cine-empty"><Ticket size={23} /><strong>Entre para consultar suas reservas.</strong><button className="cine-button cine-button--red" onClick={onLogin}>Entrar na conta</button></div> : items.length === 0 ? <div className="cine-empty"><Ticket size={24} /><strong>Você ainda não tem reservas.</strong><span>Quando escolher um filme, seus ingressos aparecerão aqui.</span></div> : <div className="cine-reservation-list">{items.map(item => { const movie = data.movies.find(entry => entry.id === item.movieId); const session = movie?.sessions.find(entry => entry.id === item.sessionId); if (!movie || !session) return null; return <article className={`cine-reservation${item.status === 'canceled' ? ' is-canceled' : ''}`} key={item.id}><Poster movie={movie} /><div className="cine-reservation__copy"><span className={`cine-status cine-status--${item.status}`}>{item.status === 'confirmed' ? 'Confirmada' : 'Cancelada'}</span><h2>{movie.title}</h2><p>{formatDate(session.date)} · {session.time} · {session.room}</p><p>Poltronas: {item.seats.join(', ')}</p><small>Código {item.code} · {brl(item.total)}</small></div>{item.status === 'confirmed' && <button className="cine-cancel-button" onClick={() => onCancel(item)}><X size={15} /> Cancelar</button>}</article>; })}</div>}</div>;
}

export function Admin({ data, onSaveMovie, onCreateMovie, onAddSession, onDeleteSession, onSetRole }: { data: CineData; onSaveMovie: (movie: CineMovie) => void; onCreateMovie: (movie: Omit<CineMovie, 'id' | 'sessions'>) => void; onAddSession: (movieId: string, date: string, time: string, room: string) => void; onDeleteSession: (movieId: string, sessionId: string) => void; onSetRole: (userId: string, role: CineUser['role']) => void }) {
  const [tab, setTab] = useState<'dashboard' | 'movies' | 'sessions' | 'occupation' | 'reservations' | 'users'>('dashboard'); const [edit, setEdit] = useState<CineMovie | null>(null); const [title, setTitle] = useState(''); const [price, setPrice] = useState(''); const [date, setDate] = useState(''); const [time, setTime] = useState('19:00'); const [room, setRoom] = useState<string>(CINEMA_ROOMS[0]); const [sessionMovieId, setSessionMovieId] = useState(data.movies[0]?.id ?? '');
  const [creating, setCreating] = useState(false); const [newTitle, setNewTitle] = useState(''); const [newGenre, setNewGenre] = useState('Drama'); const [newPrice, setNewPrice] = useState('40'); const [newDuration, setNewDuration] = useState('110'); const [newRating, setNewRating] = useState('12 anos'); const [newSynopsis, setNewSynopsis] = useState('');
  function choose(movie: CineMovie) { setEdit(movie); setTitle(movie.title); setPrice(String(movie.price)); }
  function save(event: React.FormEvent) { event.preventDefault(); if (edit) onSaveMovie({ ...edit, title, price: Number(price) }); setEdit(null); }
  const confirmed = data.reservations.filter(item => item.status === 'confirmed');
  function createMovie(event: React.FormEvent) { event.preventDefault(); onCreateMovie({ title: newTitle.trim(), genre: newGenre, price: Number(newPrice), duration: Number(newDuration), rating: newRating, synopsis: newSynopsis.trim(), poster: newTitle.trim().toLocaleUpperCase('pt-BR'), image: initialMovies[data.movies.length % initialMovies.length]!.image, accent: ['#526d93', '#a06446', '#76709b'][data.movies.length % 3] ?? '#526d93' }); setCreating(false); setNewTitle(''); setNewSynopsis(''); }
  return <div className="cine-page cine-admin"><PageHeader eyebrow="CINEQA · PORTAL ADMINISTRATIVO" title="Operação do cinema" copy="Gestão fictícia de catálogo, sessões, reservas e perfis." />
    <div className="cine-admin-tabs">{(['dashboard', 'movies', 'sessions', 'occupation', 'reservations', 'users'] as const).map(item => <button className={tab === item ? 'is-selected' : ''} key={item} onClick={() => setTab(item)}>{({ dashboard: 'Visão geral', movies: 'Filmes', sessions: 'Sessões', occupation: 'Ocupação', reservations: 'Reservas', users: 'Usuários' })[item]}</button>)}</div>
    {tab === 'dashboard' && <div className="cine-admin-dashboard"><div><span>Ingressos reservados</span><strong>{confirmed.reduce((sum, item) => sum + item.seats.length, 0)}</strong></div><div><span>Vendas simuladas</span><strong>{brl(confirmed.reduce((sum, item) => sum + item.total, 0))}</strong></div><div><span>Filmes em cartaz</span><strong>{data.movies.length}</strong></div><div><span>Contas fictícias</span><strong>{data.users.length}</strong></div><section><span className="cine-eyebrow">ÚLTIMAS RESERVAS</span>{confirmed.slice(-5).reverse().map(item => <p key={item.id}><b>{item.code}</b><span>{data.movies.find(movie => movie.id === item.movieId)?.title} · {item.seats.join(', ')}</span><strong>{brl(item.total)}</strong></p>)}{confirmed.length === 0 && <small>Ainda não há vendas registradas.</small>}</section></div>}
    {tab === 'movies' && <div className="cine-admin-movies"><div><button className="cine-admin-create-button" onClick={() => { setCreating(value => !value); setEdit(null); }}>{creating ? 'Fechar cadastro' : '+ Cadastrar filme'}</button>{creating && <form className="cine-admin-edit cine-admin-create-form" onSubmit={createMovie}><h2>Novo filme</h2><label>Título<input required value={newTitle} onChange={event => setNewTitle(event.target.value)} /></label><label>Gênero<input required value={newGenre} onChange={event => setNewGenre(event.target.value)} /></label><label>Sinopse<textarea required value={newSynopsis} onChange={event => setNewSynopsis(event.target.value)} /></label><div><label>Preço inteiro<input required type="number" min="1" step="0.01" value={newPrice} onChange={event => setNewPrice(event.target.value)} /></label><label>Duração (min)<input required type="number" min="1" value={newDuration} onChange={event => setNewDuration(event.target.value)} /></label></div><label>Classificação<input required value={newRating} onChange={event => setNewRating(event.target.value)} /></label><button className="cine-button cine-button--red">Adicionar filme</button></form>}<div className="cine-admin-movie-list">{data.movies.map(movie => <div key={movie.id}><Poster movie={movie} /><span><strong>{movie.title}</strong><small>{movie.genre} · {brl(movie.price)}</small></span><button onClick={() => { choose(movie); setCreating(false); }}>Editar</button></div>)}</div></div>{edit && !creating && <form className="cine-admin-edit" onSubmit={save}><h2>Editar filme</h2><label>Título<input required value={title} onChange={event => setTitle(event.target.value)} /></label><label>Preço da inteira (R$)<input required type="number" min="1" step="0.01" value={price} onChange={event => setPrice(event.target.value)} /></label><button className="cine-button cine-button--red">Salvar alterações</button></form>}</div>}
    {tab === 'sessions' && <div className="cine-admin-sessions"><form className="cine-admin-edit" onSubmit={event => { event.preventDefault(); if (sessionMovieId) onAddSession(sessionMovieId, date, time, room); }}><h2>Adicionar sessão</h2><label>Filme<select value={sessionMovieId} onChange={event => setSessionMovieId(event.target.value)}>{data.movies.map(movie => <option key={movie.id} value={movie.id}>{movie.title}</option>)}</select></label><label>Data<input required type="date" value={date} onChange={event => setDate(event.target.value)} /></label><label>Horário<input required type="time" value={time} onChange={event => setTime(event.target.value)} /></label><label>Sala<select required value={room} onChange={event => setRoom(event.target.value)}>{CINEMA_ROOMS.map(item => <option key={item} value={item}>{item}</option>)}</select></label><button className="cine-button cine-button--red">Criar sessão</button></form><div className="cine-session-admin-list">{data.movies.map(movie => movie.sessions.map(session => <div key={`${movie.id}-${session.id}`}><span><b>{movie.title}</b><small>{formatDate(session.date)} · {session.time} · {session.room}</small></span><button aria-label={`Remover sessão ${session.id}`} onClick={() => onDeleteSession(movie.id, session.id)}><X size={15} /></button></div>))}</div></div>}
    {tab === 'reservations' && <div className="cine-admin-table"><div className="cine-admin-table__row is-header"><span>Código</span><span>Cliente</span><span>Filme / lugares</span><span>Status</span><span>Valor</span></div>{data.reservations.map(item => <div className="cine-admin-table__row" key={item.id}><span>{item.code}</span><span>{data.users.find(user => user.id === item.userId)?.name}</span><span>{data.movies.find(movie => movie.id === item.movieId)?.title} · {item.seats.join(', ')}</span><span>{item.status === 'confirmed' ? 'Confirmada' : 'Cancelada'}</span><span>{brl(item.total)}</span></div>)}{data.reservations.length === 0 && <p className="cine-empty">Nenhuma reserva cadastrada.</p>}</div>}
    {tab === 'occupation' && <div className="cine-occupancy-list">{data.movies.flatMap(movie => movie.sessions.map(item => { const occupied = SEATS.filter(seat => sessionOccupied(data, movie.id, item.id, seat)).length; return <article key={`${movie.id}-${item.id}`}><span><strong>{movie.title}</strong><small>{formatDate(item.date)} · {item.time} · {item.room}</small></span><div><i style={{ width: `${occupied * 2}%` }} /></div><b>{occupied}/50 <small>ocupados</small></b></article>; }))}</div>}
    {tab === 'users' && <div className="cine-admin-table"><div className="cine-admin-table__row is-header cine-user-row"><span>Nome</span><span>E-mail</span><span>Nome de usuário</span><span>CPF</span><span>Perfil</span><span>Reservas</span></div>{data.users.map(user => <div className="cine-admin-table__row cine-user-row" key={user.id}><span>{user.name}</span><span>{user.email}</span><span>{user.username || '—'}</span><span>{formatCpf(user.cpf)}</span><span><select aria-label={`Perfil de ${user.name}`} value={user.role} onChange={event => onSetRole(user.id, event.target.value as CineUser['role'])}><option value="customer">Cliente</option><option value="admin">Administrador</option></select></span><span>{data.reservations.filter(item => item.userId === user.id).length}</span></div>)}</div>}
  </div>;
}

function restoreMovieSessions(sessions: CineSession[], defaults: CineSession[], fillDefaults: boolean) {
  const restored = sessions.map((session, index) => ({
    ...session,
    room: CINEMA_ROOMS.includes(session.room as typeof CINEMA_ROOMS[number])
      ? session.room
      : CINEMA_ROOMS[index % CINEMA_ROOMS.length],
  }));
  if (!fillDefaults) return restored;
  return [...restored, ...defaults.filter(session => !restored.some(item => item.id === session.id))];
}

function CinemaNav({ user, onNavigate, onLogout }: { user: CineUser | null; onNavigate: (path: string) => void; onLogout: () => void }) {
  return <header className="cine-site-nav"><button className="cine-logo" onClick={() => onNavigate('/')}><span><Clapperboard size={18} /></span><b>CINE<span>QA</span></b></button><nav><button onClick={() => onNavigate('/filmes')}>Filmes</button><button onClick={() => onNavigate('/reservas')}>Minhas reservas</button></nav><div className="cine-nav-account">{user ? <><span><UserRound size={14} /> {user.name.split(' ')[0]}</span><button onClick={onLogout}><LogOut size={14} /> Sair</button></> : <><button onClick={() => onNavigate('/login')}>Entrar</button><button className="cine-nav-signup" onClick={() => onNavigate('/cadastro')}>Criar conta</button></>}</div></header>;
}

export function CineQA() {
  const [data, setData] = useState<CineData>(() => makeInitialData());
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [history, setHistory] = useState(['/']); const [historyIndex, setHistoryIndex] = useState(0);
  const [selectedMovieId, setSelectedMovieId] = useState('1'); const [selectedSession, setSelectedSession] = useState<CineSession | null>(null);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]); const [halfSeats, setHalfSeats] = useState<string[]>([]);
  const [userId, setUserId] = useState<string | null>(null); const [ghostUserId, setGhostUserId] = useState<string | null>(null);
  const [notice, setNotice] = useState(''); const [paymentMessage, setPaymentMessage] = useState(''); const [refreshToken, setRefreshToken] = useState(0);
  const lastPaymentClick = useRef(0);
  const user = data.users.find(item => item.id === userId) ?? null;
  const currentPath = history[historyIndex] ?? '/';
  const currentUrl = `https://cineqa.test${currentPath === '/' ? '/' : currentPath}`;
  const movie = data.movies.find(item => item.id === selectedMovieId) ?? data.movies[0];
  const featuredMovie = data.movies[0] ?? initialMovies[0]!;
  const session = selectedSession ?? movie?.sessions[0] ?? null;
  const total = useMemo(() => selectedSeats.reduce((sum, seat) => sum + (movie?.price ?? 0) * (halfSeats.includes(seat) ? (data.bugs['CIN-07'] ? 0.8 : 0.5) : 1), 0), [selectedSeats, halfSeats, movie, data.bugs]);

  useEffect(() => {
    try { const stored = localStorage.getItem(STORAGE_KEY); if (stored) { const parsed = JSON.parse(stored) as CineData; if (parsed.users && parsed.movies && parsed.reservations) { const defaults = makeInitialData(); const restoredUsers = parsed.users.map(item => { const fallback = defaults.users.find(seed => seed.id === item.id); return { ...fallback, ...item, username: item.username ?? fallback?.username ?? item.email.split('@')[0], cpf: item.cpf ?? fallback?.cpf }; }); const restoredMovies = parsed.movies.map((item, index) => { const fallback = defaults.movies.find(seed => seed.id === item.id) ?? initialMovies[index % initialMovies.length]!; return { ...fallback, ...item, image: item.image ?? fallback.image, sessions: restoreMovieSessions(item.sessions ?? fallback.sessions, fallback.sessions, defaults.movies.some(seed => seed.id === item.id)) }; }); setData({ ...defaults, ...parsed, users: restoredUsers, movies: restoredMovies, bugs: activeBugs() }); } }
    } catch { localStorage.removeItem(STORAGE_KEY); }
    setLoaded(true);
  }, []);
  useEffect(() => { if (loaded) localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }, [data, loaded]);
  useEffect(() => { const handler = () => go('/login'); window.addEventListener('cineqa-go-login', handler); return () => window.removeEventListener('cineqa-go-login', handler); }, []);

  function navigate(input: string) {
    let path = input.trim();
    try {
      if (/^https?:\/\//i.test(path)) { const parsed = new URL(path); if (parsed.hostname !== 'cineqa.test') { setNotice('O navegador virtual só abre rotas do CineQA. Domínios externos foram bloqueados.'); return; } path = `${parsed.pathname}${parsed.search}`; }
    } catch { setNotice('Endereço inválido. Use uma rota do CineQA.'); return; }
    if (!path.startsWith('/')) path = `/${path}`;
    path = path.split('?')[0] || '/'; setNotice('');
    setHistory(items => [...items.slice(0, historyIndex + 1), path]); setHistoryIndex(index => index + 1);
  }
  function go(path: string) { navigate(path); }
  function back() { if (historyIndex > 0) { setHistoryIndex(index => index - 1); setNotice(''); } }
  function forward() { if (historyIndex < history.length - 1) { setHistoryIndex(index => index + 1); setNotice(''); } }
  function openMovie(id: string) { setSelectedMovieId(id); setSelectedSession(null); if (!data.bugs['CIN-06']) { setSelectedSeats([]); setHalfSeats([]); } navigate(`/filme/${id}`); }
  function startBooking(chosen: CineSession) { setSelectedSession(chosen); if (!data.bugs['CIN-06']) { setSelectedSeats([]); setHalfSeats([]); } if (!user && !data.bugs['CIN-03']) { setNotice('Entre na sua conta para continuar.'); navigate('/login'); return; } navigate('/assentos'); }
  function register(name: string, emailValue: string, usernameValue: string, cpfValue: string, password: string) {
    const email = emailValue.trim().toLowerCase();
    const username = usernameValue.trim().toLowerCase();
    const cpf = cpfValue.replace(/\D/g, '');
    if (username.length < 3) return 'O usuário deve ter pelo menos 3 caracteres.';
    if (!data.bugs['CIN-01'] && data.users.some(item => item.email.toLowerCase() === email || (item.username ?? item.email.split('@')[0]).toLowerCase() === username || item.cpf?.replace(/\D/g, '') === cpf)) return 'E-mail, usuário ou CPF já cadastrado.';
    const newUser: CineUser = { id: `user-${crypto.randomUUID()}`, name: name.trim(), email, username, cpf, password, role: 'customer' };
    setData(current => ({ ...current, users: [...current.users, newUser] }));
    navigate('/login');
    const successMessage = 'Conta criada com sucesso. Agora entre para reservar.';
    setNotice(successMessage);
    return successMessage;
  }
  function login(identifierValue: string, password: string) {
    const identifier = identifierValue.trim().toLowerCase();
    const identifierDigits = identifier.replace(/\D/g, '');
    const match = data.users.find(item => item.email.toLowerCase() === identifier
      || (item.username ?? item.email.split('@')[0]).toLowerCase() === identifier
      || (identifierDigits.length === 11 && item.cpf?.replace(/\D/g, '') === identifierDigits));
    if (!match || (match.password !== password && !data.bugs['CIN-02'])) return 'E-mail, CPF/usuário ou senha inválidos.';
    setUserId(match.id); setGhostUserId(match.id); setNotice(`Bem-vindo, ${match.name}.`);
    navigate(identifier === 'admin' && password === 'admin' && match.role === 'admin' ? '/admin' : '/');
    return '';
  }
  function logout() { setGhostUserId(user?.id ?? ghostUserId); setUserId(null); setNotice('Sessão encerrada.'); navigate('/'); }
  function toggleSeat(seat: string) {
    if (!user && !data.bugs['CIN-03']) { setNotice('Entre na sua conta para selecionar poltronas.'); navigate('/login'); return; }
    if (session && movie && sessionOccupied(data, movie.id, session.id, seat) && !data.bugs['CIN-05']) return;
    setSelectedSeats(current => current.includes(seat) ? current.filter(item => item !== seat) : current.length >= 6 ? current : [...current, seat]);
  }
  function confirmPayment(method: 'pix' | 'credit' | 'debit', outcome: 'approved' | 'declined' | 'pending' | 'canceled') {
    const canIssue = outcome === 'approved' || (outcome === 'declined' && data.bugs['CIN-08']);
    const now = Date.now(); const duplicate = data.bugs['CIN-09'] && now - lastPaymentClick.current < 900;
    lastPaymentClick.current = now;
    const paymentId = `payment-${crypto.randomUUID()}`; const reservationCode = canIssue ? `CQ-${Math.random().toString(36).slice(2, 8).toUpperCase()}` : '—';
    const newPayment = { id: paymentId, reservationCode, method, status: outcome, amount: total, createdAt: new Date().toISOString() } as const;
    let reservations: Reservation[] = [];
    if (canIssue && user && movie) {
      const create = (suffix = ''): Reservation => ({ id: `reservation-${crypto.randomUUID()}`, code: `${reservationCode}${suffix}`, userId: user.id, movieId: movie.id, sessionId: session?.id ?? movie.sessions[0]?.id ?? 'no-session', seats: [...selectedSeats], halfSeats: halfSeats.filter(seat => selectedSeats.includes(seat)), total, status: 'confirmed', createdAt: new Date().toISOString() });
      reservations = [create()];
    }
    setData(current => ({ ...current, payments: [...current.payments, newPayment], reservations: [...current.reservations, ...reservations] }));
    setPaymentMessage(canIssue ? `${duplicate ? 'CIN-09 reproduzido: o clique rápido gerou uma reserva adicional. ' : 'Pagamento aprovado. '}Código ${reservationCode}.` : `Pagamento ${outcome === 'declined' ? 'recusado' : outcome === 'pending' ? 'pendente' : 'cancelado'}. Nenhum ingresso foi emitido.`);
    if (canIssue) { setSelectedSeats([]); setHalfSeats([]); }
  }
  function cancelReservation(item: Reservation) { setData(current => ({ ...current, reservations: current.reservations.map(reservation => reservation.id === item.id ? { ...reservation, status: 'canceled' } : reservation) })); }
  function updateMovie(updated: CineMovie) { setData(current => ({ ...current, movies: current.movies.map(item => item.id === updated.id ? updated : item) })); }
  function createMovie(details: Omit<CineMovie, 'id' | 'sessions'>) { const created: CineMovie = { ...details, id: `movie-${crypto.randomUUID()}`, sessions: [] }; setData(current => ({ ...current, movies: [...current.movies, created] })); }
  function addSession(movieId: string, date: string, time: string, room: string) { if (!date) return; const newSession = { id: `${date}-${time.replace(':', '')}-${crypto.randomUUID().slice(0, 5)}`, date, time, room }; setData(current => ({ ...current, movies: current.movies.map(item => item.id === movieId ? { ...item, sessions: [...item.sessions, newSession] } : item) })); }
  function deleteSession(movieId: string, sessionId: string) { setData(current => ({ ...current, movies: current.movies.map(item => item.id === movieId ? { ...item, sessions: item.sessions.filter(sessionItem => sessionItem.id !== sessionId) } : item) })); }
  function setUserRole(userId: string, role: CineUser['role']) { setData(current => ({ ...current, users: current.users.map(item => item.id === userId ? { ...item, role } : item) })); }

  const adminAllowed = Boolean(user?.role === 'admin' || data.bugs['CIN-04']);
  let page: React.ReactNode;
  const detailMatch = currentPath.match(/^\/filme\/(\d+)$/);
  if (currentPath === '/') page = <CinemaHome movies={data.movies} onOpen={openMovie} />;
  else if (currentPath === '/filmes') page = <MovieCatalog movies={data.movies} onOpen={openMovie} />;
  else if (detailMatch && data.movies.some(item => item.id === detailMatch[1])) { const selected = data.movies.find(item => item.id === detailMatch[1])!; page = <MovieDetails key={selected.id} movie={selected} onBack={back} onBuy={startBooking} />; }
  else if (currentPath === '/cadastro') page = <Registration onRegister={register} onLogin={() => go('/login')} />;
  else if (currentPath === '/login') page = <Login users={data.users} onLogin={login} onRegister={() => go('/cadastro')} />;
  else if (currentPath === '/assentos' && session && movie) page = <SeatMap data={data} movie={movie} session={session} selected={selectedSeats} halfSeats={halfSeats} onHalfChange={setHalfSeats} onToggle={toggleSeat} onBack={back} onPayment={() => { if (selectedSeats.length && user) go('/pagamento'); else if (!user) go('/login'); }} user={user ?? (data.bugs['CIN-03'] ? data.users.find(item => item.id === ghostUserId) ?? null : null)} />;
  else if (currentPath === '/pagamento' && session && movie) page = <Payment movie={movie} session={session} selected={selectedSeats} halfSeats={halfSeats} total={total} onConfirm={confirmPayment} message={paymentMessage} onBack={back} />;
  else if (currentPath === '/reservas') page = <Reservations data={data} user={user ?? (data.bugs['CIN-03'] ? data.users.find(item => item.id === ghostUserId) ?? null : null)} onCancel={cancelReservation} onLogin={() => go('/login')} />;
  else if (currentPath === '/admin' && adminAllowed) page = <Admin data={data} onSaveMovie={updateMovie} onCreateMovie={createMovie} onAddSession={addSession} onDeleteSession={deleteSession} onSetRole={setUserRole} />;
  else if (currentPath === '/admin') page = <div className="cine-page cine-denied"><span><ShieldCheck size={25} /></span><span className="cine-eyebrow">CINEQA · ÁREA RESTRITA</span><h1>Acesso não autorizado.</h1><p>{user ? 'Seu perfil de cliente não pode acessar o portal administrativo.' : 'Entre com uma conta administradora para continuar.'}</p>{!user && <button className="cine-button cine-button--red" onClick={() => go('/login')}>Ir para login <ArrowRight size={16} /></button>}<button className="cine-text-link" onClick={() => go('/')}>Voltar ao cinema</button></div>;
  else page = <div className="cine-page cine-denied"><span className="cine-eyebrow">CINEQA · ROTA NÃO ENCONTRADA</span><h1>Esse endereço saiu de cartaz.</h1><p>Confira o endereço ou volte para a programação do CineQA.</p><button className="cine-button cine-button--red" onClick={() => go('/')}>Voltar ao início <ArrowRight size={16} /></button></div>;

  return <section id="laboratorio" className="section lab-section cineqa-lab">
    <div className="section-heading"><div><span className="eyebrow"><span>03 /</span> APRENDER NA PRÁTICA</span><h2>O próximo desafio<br /><span className="muted-heading">está em cartaz.</span></h2></div><p>Explore um cinema fictício, acompanhe uma reserva<br className="desktop-break" /> do começo ao fim e descubra falhas no caminho.</p></div>
    <div className="cineqa-preview">
      <div className="cineqa-preview__nav"><span className="cineqa-preview__brand"><Clapperboard size={17} /> CINEQA</span></div>
      <div className="cineqa-preview__hero"><div className="cineqa-preview__poster"><Poster movie={featuredMovie} large /></div><div className="cineqa-preview__copy"><span className="cine-eyebrow">EM CARTAZ · DESTAQUE</span><h3>Histórias que<br />merecem a tela grande.</h3><p>{featuredMovie.synopsis}</p><div><span>{featuredMovie.genre}</span><i /> <span>{featuredMovie.duration} min</span><i /> <span>{featuredMovie.rating}</span></div><button className="cine-button cine-button--red" onClick={() => { setHistory(['/']); setHistoryIndex(0); setSelectedSession(null); setSelectedSeats([]); setHalfSeats([]); setNotice(''); setOpen(true); }}>Ver sessões <ArrowRight size={15} /></button></div></div>
    </div>
    <Dialog open={open} onOpenChange={setOpen}><DialogContent data-no-page-drag className={`cineqa-dialog${expanded ? ' is-expanded' : ''}`}><DialogTitle className="sr-only">CineQA — laboratório de cinema</DialogTitle><DialogDescription className="sr-only">Aplicação de cinema fictícia para exploração manual de qualidade.</DialogDescription>
      <div className="cineqa-dialog-layout"><div className="cineqa-browser-wrap"><VirtualBrowser key={currentPath} url={currentUrl} canBack={historyIndex > 0} canForward={historyIndex < history.length - 1} expanded={expanded} scrollable={currentPath === '/admin' || currentPath === '/reservas'} onNavigate={navigate} onBack={back} onForward={forward} onRefresh={() => setRefreshToken(value => value + 1)} onExpand={() => setExpanded(value => !value)}><div className="cine-app" data-refresh={refreshToken}><CinemaNav user={user} onNavigate={go} onLogout={logout} />{notice && <div className="cine-notice" role="status">{notice}<button aria-label="Fechar mensagem" onClick={() => setNotice('')}><X size={13} /></button></div>}<div className="cine-app-page">{page}</div></div></VirtualBrowser></div>
      </div>
    </DialogContent></Dialog>
  </section>;
}
