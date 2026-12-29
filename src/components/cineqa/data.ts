export type CineRole = 'customer' | 'admin';
export type CineUser = { id: string; name: string; email: string; password: string; username?: string; cpf?: string; role: CineRole };
export type CineSession = { id: string; date: string; time: string; room: string };
export const CINEMA_ROOMS = ['Sala 1 · Dublada', 'Sala 2 · Legendada', 'Sala 3 · Dublada 3D'] as const;
export type CineMovie = {
  id: string;
  title: string;
  synopsis: string;
  genre: string;
  duration: number;
  rating: string;
  price: number;
  poster: string;
  image: string;
  accent: string;
  sessions: CineSession[];
};
export type Reservation = {
  id: string;
  code: string;
  userId: string;
  movieId: string;
  sessionId: string;
  seats: string[];
  halfSeats: string[];
  total: number;
  status: 'confirmed' | 'canceled';
  createdAt: string;
};
export type SimulatedPayment = { id: string; reservationCode: string; method: 'pix' | 'credit' | 'debit'; status: 'approved' | 'declined' | 'pending' | 'canceled'; amount: number; createdAt: string };
export type CineBugId = 'CIN-01' | 'CIN-02' | 'CIN-03' | 'CIN-04' | 'CIN-05' | 'CIN-06' | 'CIN-07' | 'CIN-08' | 'CIN-09' | 'CIN-10';
export type CineBugs = Record<CineBugId, boolean>;
export type CineData = { users: CineUser[]; movies: CineMovie[]; reservations: Reservation[]; payments: SimulatedPayment[]; bugs: CineBugs };

export const BUGS: { id: CineBugId; name: string; description: string }[] = [
  { id: 'CIN-01', name: 'Cadastro duplicado', description: 'Aceita contas com e-mail, usuário ou CPF repetido.' },
  { id: 'CIN-02', name: 'Autenticação incorreta', description: 'Aceita uma senha incorreta para uma conta existente.' },
  { id: 'CIN-03', name: 'Sessão após logout', description: 'Permite abrir Minhas reservas depois de sair.' },
  { id: 'CIN-04', name: 'Acesso administrativo indevido', description: 'Abre e libera o portal /admin sem perfil autorizado.' },
  { id: 'CIN-05', name: 'Poltrona ocupada', description: 'Permite selecionar uma poltrona que já está ocupada.' },
  { id: 'CIN-06', name: 'Seleção desatualizada', description: 'Mantém poltronas ao trocar filme ou sessão.' },
  { id: 'CIN-07', name: 'Meia-entrada incorreta', description: 'Aplica 20% de desconto em vez de 50%.' },
  { id: 'CIN-08', name: 'Pagamento recusado', description: 'Emite ingresso mesmo com pagamento recusado.' },
  { id: 'CIN-09', name: 'Pagamento duplicado', description: 'Um segundo clique rápido gera outra reserva.' },
  { id: 'CIN-10', name: 'Cancelamento incorreto', description: 'A reserva cancelada continua ocupando as poltronas.' },
];

export const activeBugs = (): CineBugs => ({
  'CIN-01': true, 'CIN-02': true, 'CIN-03': true, 'CIN-04': true, 'CIN-05': true,
  'CIN-06': true, 'CIN-07': true, 'CIN-08': true, 'CIN-09': true, 'CIN-10': true,
});

const sessions = (): CineSession[] => {
  const today = new Date();
  return Array.from({ length: 5 }, (_, offset) => {
    const day = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset + 1);
    const date = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
    return [
      { time: '09:30', room: CINEMA_ROOMS[0] },
      { time: '14:30', room: CINEMA_ROOMS[0] },
      { time: '19:30', room: CINEMA_ROOMS[0] },
      { time: '11:00', room: CINEMA_ROOMS[1] },
      { time: '16:30', room: CINEMA_ROOMS[1] },
      { time: '21:00', room: CINEMA_ROOMS[1] },
      { time: '10:15', room: CINEMA_ROOMS[2] },
      { time: '15:00', room: CINEMA_ROOMS[2] },
      { time: '20:30', room: CINEMA_ROOMS[2] },
    ].map(({ time, room }) => ({ id: `${date}-${time.replace(':', '')}`, date, time, room }));
  }).flat();
};

const movieSessions = sessions();
export const initialMovies: CineMovie[] = [
  { id: '1', title: 'Órbita 9', synopsis: 'A última equipe de uma estação orbital recebe um sinal vindo de um lugar impossível. Em uma missão contra o tempo, cada decisão pode mudar o rumo da humanidade.', genre: 'Ficção científica', duration: 128, rating: '12 anos', price: 42, poster: 'ORBITA 9', image: '/images/cineqa/orbita-9.png', accent: '#4678a8', sessions: movieSessions },
  { id: '2', title: 'Além da Serra', synopsis: 'Uma fotógrafa volta à cidade onde cresceu para descobrir o que sua família deixou para trás, nas montanhas cobertas pela neblina.', genre: 'Drama', duration: 114, rating: '10 anos', price: 38, poster: 'ALÉM DA SERRA', image: '/images/cineqa/alem-da-serra.png', accent: '#8d6949', sessions: movieSessions },
  { id: '3', title: 'Cidade Noturna', synopsis: 'Durante uma noite chuvosa, uma investigadora cruza histórias que pareciam não ter relação em uma metrópole que nunca dorme.', genre: 'Suspense', duration: 106, rating: '16 anos', price: 40, poster: 'CIDADE NOTURNA', image: '/images/cineqa/cidade-noturna.png', accent: '#5d648e', sessions: movieSessions },
  { id: '4', title: 'Última Fronteira', synopsis: 'Na borda de um território desconhecido, uma piloto precisa escolher entre cumprir a missão e salvar a tripulação que se tornou sua família.', genre: 'Aventura', duration: 137, rating: '12 anos', price: 44, poster: 'ÚLTIMA FRONTEIRA', image: '/images/cineqa/ultima-fronteira.png', accent: '#a15c42', sessions: movieSessions },
  { id: '5', title: 'Horizonte Vermelho', synopsis: 'Em um futuro seco e distante, duas irmãs seguem uma linha de luz no horizonte em busca de água e de um novo começo.', genre: 'Aventura', duration: 121, rating: '14 anos', price: 40, poster: 'HORIZONTE VERMELHO', image: '/images/cineqa/horizonte-vermelho.png', accent: '#a84e47', sessions: movieSessions },
  { id: '6', title: 'O Enigma Lunar', synopsis: 'Uma equipe de cientistas encontra uma estrutura enterrada no lado oculto da Lua, e as respostas levantam perguntas ainda maiores.', genre: 'Mistério', duration: 119, rating: '10 anos', price: 39, poster: 'O ENIGMA LUNAR', image: '/images/cineqa/enigma-lunar.png', accent: '#8177a1', sessions: movieSessions },
];

export const makeInitialData = (): CineData => ({
  users: [
    { id: 'user-demo', name: 'Marina Demo', email: 'cliente@cineqa.test', username: 'marina', cpf: '111.111.111-11', password: 'cinema123', role: 'customer' },
    { id: 'admin-demo', name: 'Admin CineQA', email: 'admin@cineqa.test', username: 'admin', cpf: '222.222.222-22', password: 'admin123', role: 'admin' },
  ],
  movies: initialMovies.map(movie => ({ ...movie, sessions: movie.sessions.map(session => ({ ...session })) })),
  reservations: [],
  payments: [],
  bugs: activeBugs(),
});

export const SEAT_ROWS = ['A', 'B', 'C', 'D', 'E'];
export const SEATS = SEAT_ROWS.flatMap(row => Array.from({ length: 10 }, (_, index) => `${row}${index + 1}`));
export const sessionKey = (movieId: string, sessionId: string) => `${movieId}:${sessionId}`;
export const sessionOccupied = (data: CineData, movieId: string, sessionId: string, seat: string) => {
  const fixed = ['A3', 'A4', 'C7', 'D2'];
  if (fixed.includes(seat)) return true;
  return data.reservations.some(item => item.movieId === movieId && item.sessionId === sessionId && item.seats.includes(seat) && (item.status === 'confirmed' || (item.status === 'canceled' && data.bugs['CIN-10'])));
};
export const brl = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
export const formatDate = (value: string) => new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short' }).format(new Date(`${value}T12:00:00`));
export const STORAGE_KEY = 'cineqa-local-v1';
