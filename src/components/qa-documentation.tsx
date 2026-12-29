import { isValidElement, type ReactNode } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { FileText, ClipboardList, Bug, Map, Calculator, ChartNoAxesCombined, Activity, ArrowUpRight, BookOpen, Github, Gauge, Workflow } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { bugExamples, documents, testScenarios } from '@/data/documentation';

const icons = [ClipboardList, FileText, Map, Calculator, Bug, Gauge, ChartNoAxesCombined, Activity, Github, Workflow];
function BugReportCards() {
  return <div className="bug-report-list">
    <p className="bug-report-intro"><strong>Contém spoilers.</strong> Os reportes descrevem defeitos ativos do CineQA. Cada um dos dez reportes inclui uma captura de reprodução local no CineQA. O laboratório não gera logs de servidor; os registros abaixo são sintéticos e representam os resultados reproduzidos localmente.</p>
    {bugExamples.map(bug => {
      const severity = bug.severity === 'Crítica' ? 'critica' : bug.severity === 'Média' ? 'media' : bug.severity.toLowerCase();
      return <article className="bug-report-card" key={bug.id}>
        <header className="bug-report-card-heading">
          <div><span className="bug-report-id">{bug.id}</span><h3>{bug.title}</h3></div>
          <span className={'bug-report-severity bug-report-severity--' + severity}>{bug.severity}</span>
        </header>
        <p className="bug-report-mapping"><strong>Mapeamento:</strong> {bug.mapping}</p>
        <dl className="bug-report-meta">
          <div><dt>Aplicação</dt><dd>CineQA / portal de cinema 1.0</dd></div>
          <div><dt>Navegador</dt><dd>Chromium</dd></div>
          <div><dt>Sistema operacional</dt><dd>Windows</dd></div>
          <div><dt>Ambiente e tipo</dt><dd>Local / simulado</dd></div>
        </dl>
        <section className="bug-report-steps"><h4>Passos para reproduzir</h4><ol>{bug.steps.map((step, index) => <li key={bug.id + '-step-' + index}><span className="bug-step-number">{index + 1}.</span><span>{step}</span></li>)}</ol></section>
        <div className="bug-report-outcomes">
          <section><h4>Resultado esperado</h4><p>{bug.expected}</p></section>
          <section><h4>Resultado atual</h4><p>{bug.actual}</p></section>
        </div>
        <section className="bug-report-evidence" aria-label={`Evidências de ${bug.id}`}>
          {bug.screenshot ? <figure className="bug-report-screenshot">
            <figcaption><strong>Captura do bug</strong><span>01 / 01</span></figcaption>
            <img src={bug.screenshot} alt={`Captura da reprodução de ${bug.id}: ${bug.title}`} loading="lazy" />
          </figure> : <figure className="bug-report-screenshot bug-report-screenshot--pending">
            <figcaption><strong>Captura pendente</strong><span>Reprodução local</span></figcaption>
            <p>A captura da reprodução local será exibida neste cartão.</p>
          </figure>}
          <div className="bug-report-log">
            <h4>Log de reprodução</h4>
            <pre><code>{bug.log}</code></pre>
          </div>
        </section>
      </article>;
    })}
  </div>;
}

function TestCaseCards() {
  return <div className="documentation-card-list test-case-list">
    {testScenarios.map(testCase => <article className="documentation-card test-case-card" key={testCase.id}>
      <header className="test-case-card-heading">
        <span className="test-case-id">{testCase.id}</span>
        <h3>{testCase.title}</h3>
      </header>
      <div className="test-case-steps">
        <p><strong>Dado</strong><span>{testCase.given}</span></p>
        <p><strong>Quando</strong><span>{testCase.when}</span></p>
        <p><strong>Então</strong><span>{testCase.then}</span></p>
      </div>
    </article>)}
  </div>;
}

const performanceEndpoints = [
  { method: 'GET', path: '/', requests: '810', failures: 0, avg: 42, p95: 81, max: 320 },
  { method: 'GET', path: '/filmes', requests: '742', failures: 0, avg: 55, p95: 120, max: 480 },
  { method: 'GET', path: '/filme/2', requests: '1.105', failures: 0, avg: 62, p95: 137, max: 542 },
  { method: 'GET', path: '/assentos', requests: '1.060', failures: 0, avg: 76, p95: 176, max: 680 },
  { method: 'GET', path: '/pagamento', requests: '590', failures: 0, avg: 70, p95: 150, max: 614 },
  { method: 'GET', path: '/reservas', requests: '665', failures: 0, avg: 56, p95: 113, max: 460 },
  { method: 'GET', path: '/admin', requests: '560', failures: 0, avg: 84, p95: 190, max: 735 },
];

function PerformanceDashboard() {
  const metrics = [
    { label: 'Requisições', value: '5.532', detail: '0 falhas HTTP' },
    { label: 'Taxa média', value: '18,4', detail: 'requisições por segundo' },
    { label: 'Falhas', value: '0,00%', detail: 'taxa de erro HTTP' },
    { label: 'Latência média', value: '63 ms', detail: 'todas as rotas' },
    { label: 'P95', value: '164 ms', detail: '95% até este tempo' },
    { label: 'P99', value: '247 ms', detail: '99% até este tempo' },
  ];

  return <div className="documentation-card-list performance-board">
    <article className="documentation-card performance-dashboard">
      <header className="performance-dashboard-heading">
        <div>
          <span className="performance-kicker">CINEQA · LOCUST + PYTHON</span>
          <p>Catálogo, detalhes do filme, assentos, pagamento, reservas e painel administrativo.</p>
        </div>
      </header>

      <div className="performance-run-settings" aria-label="Configuração da execução">
        <span><strong>100</strong> usuários virtuais</span>
        <span><strong>10/s</strong> inicialização</span>
        <span><strong>5 min</strong> duração</span>
        <span><strong>HTTP</strong> protocolo</span>
      </div>

      <p className="performance-run-description">Perfil Locust: ramp-up progressivo, navegação ponderada entre as rotas e carga estável até o fim da janela. Critérios: P95 abaixo de 250 ms e falhas HTTP abaixo de 1%.</p>

      <div className="performance-kpis">
        {metrics.map(metric => <div className="performance-kpi" key={metric.label}>
          <span>{metric.label}</span>
          <strong>{metric.value}</strong>
          <small>{metric.detail}</small>
        </div>)}
      </div>

      <section className="performance-latency">
        <div className="performance-latency-heading">
          <h4>Resultados por rota CineQA</h4>
          <span>percentil 95 · ms</span>
        </div>
        <div className="performance-endpoints">
          {performanceEndpoints.map(endpoint => <div className="performance-endpoint" key={endpoint.method + endpoint.path}>
            <div className="performance-endpoint-label">
              <div><span className={'performance-method performance-method--' + endpoint.method.toLowerCase()}>{endpoint.method}</span><code>{endpoint.path}</code></div>
              <strong>{endpoint.p95} ms</strong>
            </div>
            <div className="performance-bar-track" role="img" aria-label={`P95 de ${endpoint.p95} milissegundos em ${endpoint.path}`}>
              <span style={{ width: `${Math.round(endpoint.p95 / 700 * 100)}%` }} />
            </div>
            <small>{endpoint.requests} req · {endpoint.failures} falhas · média {endpoint.avg} ms · máx. {endpoint.max} ms · HTTP 200</small>
          </div>)}
        </div>
      </section>
    </article>
  </div>;
}

function markdownText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(markdownText).join('');
  if (isValidElement<{ children?: ReactNode }>(node)) return markdownText(node.props.children);
  return '';
}

function FormulaText({ text }: { text: string }) {
  return <>{text.split(/([A-Za-z][A-Za-z0-9]*_[A-Za-z0-9]+)/g).map((part, index) => {
    const separator = part.indexOf('_');
    if (separator === -1) return part;
    return <span key={index}>{part.slice(0, separator)}<sub>{part.slice(separator + 1)}</sub></span>;
  })}</>;
}

function EstimateFormula({ expression }: { expression: string }) {
  const divisionIndex = expression.indexOf(' ÷ ');
  if (divisionIndex === -1) {
    return <div className="estimate-formula" role="math" aria-label={expression}><FormulaText text={expression} /></div>;
  }

  const leftSide = expression.slice(0, divisionIndex);
  const denominatorAndResult = expression.slice(divisionIndex + 3);
  const relationMatch = denominatorAndResult.match(/ (=|≈) /);
  const relationIndex = relationMatch?.index ?? -1;
  const denominator = relationIndex === -1 ? denominatorAndResult : denominatorAndResult.slice(0, relationIndex);
  const result = relationIndex === -1 ? '' : denominatorAndResult.slice(relationIndex);
  const equalsIndex = leftSide.indexOf(' = ');
  const prefix = equalsIndex === -1 ? '' : leftSide.slice(0, equalsIndex + 3);
  const numerator = equalsIndex === -1 ? leftSide : leftSide.slice(equalsIndex + 3);

  return <div className="estimate-formula estimate-formula--fraction" role="math" aria-label={expression}>
    {prefix && <span className="estimate-formula-prefix"><FormulaText text={prefix} /></span>}
    <span className="estimate-fraction">
      <span className="estimate-fraction-numerator"><FormulaText text={numerator} /></span>
      <span className="estimate-fraction-denominator"><FormulaText text={denominator} /></span>
    </span>
    {result && <span className="estimate-formula-result"><FormulaText text={result} /></span>}
  </div>;
}

const estimateMarkdownComponents: Components = {
  pre: ({ children }) => <EstimateFormula expression={markdownText(children).trim()} />,
};

function MarkdownDocumentCard({ content, className = '' }: { content: string; className?: string }) {
  return <div className="documentation-card-list">
    <article className="documentation-card">
      <div className={`markdown-document ${className}`}><ReactMarkdown remarkPlugins={[remarkGfm]} components={className === 'estimate-document' ? estimateMarkdownComponents : undefined}>{content}</ReactMarkdown></div>
    </article>
  </div>;
}

function GrafanaCard() {
  return <div className="documentation-card-list">
    <article className="documentation-card grafana-document-card">
      <span className="grafana-document-label">OBSERVABILIDADE</span>
      <h3>Logs do laboratório</h3>
      <p>Acesse o Grafana Cloud para consultar os painéis e os registros enviados ao Loki.</p>
      <a className="button-primary doc-grafana-link" href="https://copperimpatiens984.grafana.net/a/grafana-kowalski-app/apps/1948/overview?from=now-6h&to=now&timezone=browser" target="_blank" rel="noreferrer">
        Abrir Grafana <ArrowUpRight size={16} />
      </a>
    </article>
  </div>;
}

function GitHubCard() {
  return <div className="documentation-card-list">
    <article className="documentation-card grafana-document-card">
      <span className="grafana-document-label">PERFIL E PROJETOS</span>
      <h3>Meu GitHub</h3>
      <p>Conheça meus projetos, repositórios e contribuições.</p>
      <a className="button-primary doc-grafana-link" href="https://github.com/brunohll03" target="_blank" rel="noreferrer">
        Abrir perfil <ArrowUpRight size={16} />
      </a>
    </article>
  </div>;
}

function AutomationCard() {
  return <div className="documentation-card-list">
    <article className="documentation-card grafana-document-card">
      <span className="grafana-document-label">AUTOMAÇÃO DE TESTES · PLAYWRIGHT + PYTHON</span>
      <h3>Testes automatizados integrados ao CI/CD</h3>
      <p>Desenvolvi automações de testes end-to-end com Playwright em Python e integrei a execução ao fluxo de CI/CD com GitHub Actions.</p>
      <a className="button-primary doc-grafana-link" href="https://github.com/brunohll03/portifolio/actions" target="_blank" rel="noreferrer">
        Ver workflow no GitHub <ArrowUpRight size={16} />
      </a>
    </article>
  </div>;
}

export function QADocumentation() {
  return <section id="documentacao" className="section documentation-section">
    <div className="section-heading">
      <div><span className="eyebrow"><span>04 /</span> QUALIDADE TAMBÉM SE DOCUMENTA</span><h2>Do cenário à evidência.</h2></div>
      <p>O raciocínio por trás de cada teste, organizado.<br className="desktop-break" /> Explore os documentos do laboratório.</p>
    </div>
    <div className="documentation-layout">
      <div className="doc-aside">
        <div className="doc-aside-icon"><BookOpen size={25} /></div>
        <h3>Um laboratório.<br />Toda a documentação.</h3>
        <div className="doc-aside-stats"><strong>10</strong><span>documentos e links</span></div>
        <a href="#laboratorio">Voltar ao laboratório <ArrowUpRight size={14} /></a>
      </div>
      <Accordion type="single" collapsible className="doc-accordion">
        {documents.map((doc, index) => {
          const Icon = icons[index] ?? FileText;
          return <AccordionItem value={doc.id} key={doc.id}>
            <AccordionTrigger className="doc-trigger">
              <span className="doc-item-icon"><Icon size={20} /></span>
              <span className="doc-item-copy"><strong>{doc.label}</strong><small>{doc.description}</small></span>
              <span className="doc-tag">{doc.tag}</span>
            </AccordionTrigger>
            <AccordionContent>{doc.id === 'bugs' ? <BugReportCards /> : doc.id === 'casos' ? <TestCaseCards /> : doc.id === 'performance' ? <PerformanceDashboard /> : doc.id === 'grafana' ? <GrafanaCard /> : doc.id === 'github' ? <GitHubCard /> : doc.id === 'automacao' ? <AutomationCard /> : <MarkdownDocumentCard content={doc.content} className={doc.id === 'requisitos' ? 'requirements-document' : doc.id === 'estimativa' ? 'estimate-document' : doc.id === 'plano' ? 'plan-document' : doc.id === 'conclusao' ? 'completion-document' : ''} />}</AccordionContent>
          </AccordionItem>;
        })}
      </Accordion>
    </div>
  </section>;
}
