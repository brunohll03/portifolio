export type BugExample = { id: string; title: string; steps: string[]; expected: string; actual: string; severity: string; mapping: string; screenshot?: string; log: string };
export const bugExamples: BugExample[] = [
  { id: 'CIN-01', title: 'Cadastro aceita e-mail já utilizado', steps: ['Acesse o cadastro.', 'Use cliente@cineqa.test com outro nome de usuário e senha fictícia.', 'Envie o formulário.'], expected: 'O sistema deve recusar o cadastro e informar que o e-mail já está em uso.', actual: 'A conta duplicada é criada e o fluxo segue para o login.', severity: 'Média', mapping: 'RF06 — Integridade e unicidade do cadastro', screenshot: '/images/bug-evidence/CIN-01.jpg', log: "INFO [CIN-01] action=register email=cliente@cineqa.test\nWARN [CIN-01] rule=email_unique result=duplicate_accepted\nINFO [CIN-01] navigation=/login source=synthetic_local" },
  { id: 'CIN-02', title: 'Login aceita senha incorreta', steps: ['Acesse o login.', 'Informe cliente@cineqa.test.', 'Digite uma senha diferente de cinema123 e envie.'], expected: 'O acesso deve ser recusado com mensagem de credenciais inválidas.', actual: 'O usuário entra na conta mesmo com a senha incorreta.', severity: 'Alta', mapping: 'RF06 — Autenticação', screenshot: '/images/bug-evidence/CIN-02.jpg', log: "INFO [CIN-02] action=login identifier=cliente@cineqa.test\nWARN [CIN-02] credential_match=false\nERROR [CIN-02] authentication=accepted source=synthetic_local" },
  { id: 'CIN-03', title: 'Reservas continuam acessíveis após sair', steps: ['Entre como cliente e crie uma reserva confirmada.', 'Clique em Sair.', 'Abra Minhas reservas pela navegação ou acesse /reservas.'], expected: 'Após sair, os dados da conta não devem continuar disponíveis.', actual: 'A página continua mostrando as reservas do último usuário autenticado.', severity: 'Alta', mapping: 'RF09 — Sessão e privacidade da conta', screenshot: '/images/bug-evidence/CIN-03.jpg', log: "INFO [CIN-03] action=logout user_id=customer_demo\nWARN [CIN-03] ghost_user_id=customer_demo remains\nWARN [CIN-03] GET /reservas data_visible=true source=synthetic_local" },
  { id: 'CIN-04', title: 'Rota administrativa permite acesso sem autorização', steps: ['Saia da conta ou abra o portal sem autenticação.', 'Acesse diretamente /admin.'], expected: 'Somente um usuário com perfil administrativo deve abrir o painel.', actual: 'O painel administrativo é liberado sem autenticação.', severity: 'Crítica', mapping: 'RF10 — Controle de acesso administrativo', screenshot: '/images/bug-evidence/CIN-04.jpg', log: "INFO [CIN-04] request=GET /admin auth=missing\nWARN [CIN-04] admin_allowed=true\nERROR [CIN-04] protected_route=accessible source=synthetic_local" },
  { id: 'CIN-05', title: 'Poltrona ocupada pode ser selecionada', steps: ['Crie uma reserva confirmada para uma sessão.', 'Abra a mesma sessão com outra conta.', 'Clique na poltrona já reservada.'], expected: 'A poltrona ocupada deve estar bloqueada para nova seleção.', actual: 'A poltrona ocupada aceita clique e entra na seleção.', severity: 'Alta', mapping: 'RF05 — Disponibilidade e integridade de poltronas', screenshot: '/images/bug-evidence/CIN-05.jpg', log: "INFO [CIN-05] seat=A3 occupied=true\nWARN [CIN-05] selection_blocked=false\nERROR [CIN-05] selected_seats=[A3] source=synthetic_local" },
  { id: 'CIN-06', title: 'Poltronas permanecem selecionadas ao trocar sessão', steps: ['Escolha uma sessão e selecione uma poltrona.', 'Volte aos detalhes do filme e escolha outra sessão ou outro filme.', 'Abra novamente o mapa de lugares.'], expected: 'A troca de filme ou sessão deve limpar lugares e tipos de ingresso anteriores.', actual: 'A seleção anterior continua visível no novo mapa e pode contaminar a reserva.', severity: 'Alta', mapping: 'RF04 e RF05 — Consistência da seleção de sessão', screenshot: '/images/bug-evidence/CIN-06.jpg', log: "INFO [CIN-06] session_changed=true previous_seats=[A3]\nWARN [CIN-06] selected_seats_after_change=[A3]\nERROR [CIN-06] stale_selection=true source=synthetic_local" },
  { id: 'CIN-07', title: 'Meia-entrada recebe desconto incorreto', steps: ['Escolha um filme com ingresso inteiro de R$ 42,00.', 'Selecione uma poltrona e marque Meia.', 'Confira o total antes do checkout.'], expected: 'A meia-entrada deve custar 50% do ingresso inteiro: R$ 21,00.', actual: 'É aplicado desconto de 20%; o valor da meia fica em R$ 33,60.', severity: 'Média', mapping: 'RF07 — Cálculo do valor da reserva', screenshot: '/images/bug-evidence/CIN-07.jpg', log: "INFO [CIN-07] ticket_price=42.00 half_entry=true\nWARN [CIN-07] applied_factor=0.80 expected_factor=0.50\nERROR [CIN-07] total=33.60 expected=21.00 source=synthetic_local" },
  { id: 'CIN-08', title: 'Pagamento recusado emite ingresso', steps: ['Selecione filme, sessão e poltronas.', 'No checkout, escolha o resultado Recusado.', 'Confirme o pagamento e consulte Minhas reservas.'], expected: 'Pagamento recusado não deve confirmar a reserva nem emitir ingresso.', actual: 'Uma reserva confirmada e um código de ingresso são criados mesmo com status recusado.', severity: 'Crítica', mapping: 'RF08 — Consistência entre pagamento e emissão', screenshot: '/images/bug-evidence/CIN-08.jpg', log: "INFO [CIN-08] payment_outcome=declined\nWARN [CIN-08] can_issue_ticket=true\nERROR [CIN-08] reservation_status=confirmed code=generated source=synthetic_local" },
  { id: 'CIN-09', title: 'Cliques rápidos duplicam a reserva', steps: ['Selecione uma sessão e poltronas.', 'Escolha Aprovado no checkout.', 'Clique duas vezes rapidamente em Confirmar pagamento.', 'Consulte as reservas e os pagamentos.'], expected: 'Uma tentativa de pagamento deve gerar no máximo uma transação e uma reserva.', actual: 'O segundo clique também adiciona pagamento e reserva; se o primeiro já limpou a seleção, a reserva adicional pode ficar sem poltronas.', severity: 'Alta', mapping: 'RF08 — Idempotência do checkout', screenshot: '/images/bug-evidence/CIN-09.jpg', log: "INFO [CIN-09] payment_confirm_clicks=2 interval_ms_lt_900\nWARN [CIN-09] duplicate_guard=not_applied\nERROR [CIN-09] reservation_records=duplicated source=synthetic_local" },
  { id: 'CIN-10', title: 'Cancelamento não libera poltronas', steps: ['Crie uma reserva confirmada.', 'Cancele a reserva em Minhas reservas.', 'Volte ao mapa da mesma sessão e confira as poltronas reservadas.'], expected: 'Poltronas de uma reserva cancelada devem voltar ao estado disponível.', actual: 'As poltronas continuam marcadas como ocupadas após o cancelamento.', severity: 'Alta', mapping: 'RF09 — Cancelamento e atualização da ocupação', screenshot: '/images/bug-evidence/CIN-10.jpg', log: "INFO [CIN-10] reservation_status=canceled seat=A3\nWARN [CIN-10] canceled_reservation_counted_as_occupied=true\nERROR [CIN-10] seat_available=false source=synthetic_local" },
];

const requirements = `## Requisitos do CineQA
Este documento descreve o comportamento esperado do portal de cinema fictício CineQA. Os defeitos do laboratório permanecem ativos e podem fazer a aplicação divergir destes critérios.

## Requisitos funcionais e não funcionais
| ID | Tipo | Requisito | Critério de aceitação |
| --- | --- | --- | --- |
| RF01 | Funcional | Consultar filmes em cartaz | A página inicial e o catálogo exibem os filmes disponíveis, seus cartazes e informações principais. |
| RF02 | Funcional | Buscar e filtrar filmes | O catálogo permite localizar filmes por título e filtrar os resultados por gênero. |
| RF03 | Funcional | Consultar detalhes do filme | A página do filme exibe sinopse, gênero, duração, classificação indicativa e preços dos ingressos. |
| RF04 | Funcional | Escolher sessão e formato | A pessoa escolhe data, horário e uma das salas: Dublada, Legendada ou Dublada 3D. Cada sala apresenta seus horários disponíveis ao longo do dia. |
| RF05 | Funcional | Selecionar poltronas | O mapa mostra 50 poltronas por sessão e seus estados; uma reserva permite selecionar até seis lugares. |
| RF06 | Funcional | Criar conta e entrar | O cadastro recebe nome, e-mail, nome de usuário, CPF e senha. O login aceita e-mail, nome de usuário ou CPF. |
| RF07 | Funcional | Calcular o valor da reserva | A pessoa pode escolher ingresso inteiro ou meia-entrada por poltrona; o total acompanha os lugares e tipos selecionados. |
| RF08 | Funcional | Efetuar pagamento | O checkout oferece Pix, crédito e débito e apresenta o resultado escolhido; somente uma aprovação deve confirmar a reserva. |
| RF09 | Funcional | Consultar e cancelar reservas | A conta lista seus ingressos e permite cancelar uma reserva confirmada; o estado dos lugares deve refletir a alteração. |
| RF10 | Funcional | Administrar o cinema | O perfil administrativo permite consultar ocupação, gerenciar filmes e sessões, consultar reservas e usuários e alterar perfis. |
| RNF01 | Não funcional | Responsividade e legibilidade | A interface se adapta a computador e celular; conteúdos extensos podem ser percorridos com rolagem sem reduzir os componentes a um tamanho ilegível. |
| RNF02 | Não funcional | Isolamento dos dados | O produto usa dados fictícios e não realiza cobranças nem se conecta a serviços bancários ou de pagamento reais. |
| RNF03 | Não funcional | Navegação acessível | As telas e controles principais podem ser usados por teclado, têm nomes compreensíveis e mantêm navegação consistente dentro do laboratório. |

## Dados de teste
| Dado | Valor | Uso |
| --- | --- | --- |
| Conta de demonstração | cliente@cineqa.test | Entrar como cliente fictício |
| Senha da demonstração | cinema123 | Validar autenticação do cliente |
| Tipos de sala | Dublada, Legendada, Dublada 3D | Filtrar horários disponíveis |
| Capacidade da sessão | 50 poltronas | Conferir mapa e ocupação |
| Limite por reserva | 6 poltronas | Verificar a seleção máxima |
`;

const scenarios = [
  ['Página inicial e banners', 'que estou na página inicial do CineQA', 'clico no banner de um filme em destaque', 'devo abrir os detalhes do filme correspondente'],
  ['Catálogo de filmes', 'que existem filmes cadastrados', 'abro Filmes', 'devo ver cartazes e informações principais de cada filme'],
  ['Busca por título', 'que estou no catálogo', 'informo o título de um filme no campo de busca', 'devo ver os resultados correspondentes ao título'],
  ['Filtro por gênero', 'que estou no catálogo com filmes de gêneros diferentes', 'seleciono um gênero', 'devo ver somente filmes daquele gênero'],
  ['Detalhes do filme', 'que estou no catálogo', 'abro um filme', 'devo ver sinopse, gênero, duração, classificação e preços'],
  ['Sessões dubladas', 'que escolhi um filme e uma data', 'seleciono a sala Dublada', 'devo ver vários horários disponíveis ao longo do dia para essa sala'],
  ['Sessões legendadas', 'que escolhi um filme e uma data', 'seleciono a sala Legendada', 'devo ver os horários disponíveis da sala sem misturar outras salas'],
  ['Sessões dubladas 3D', 'que escolhi um filme e uma data', 'seleciono a sala Dublada 3D', 'devo ver os horários disponíveis do formato 3D'],
  ['Mapa de poltronas', 'que escolhi uma sessão', 'abro a seleção de lugares', 'devo ver 50 poltronas com seus estados de disponibilidade'],
  ['Limite de poltronas por reserva', 'que escolhi uma sessão com lugares disponíveis', 'tento selecionar uma sétima poltrona', 'devo permanecer com no máximo seis lugares selecionados'],
  ['Cadastro de cliente', 'que estou na página de cadastro', 'preencho nome, e-mail, usuário, CPF e senha válidos', 'devo criar a conta e receber confirmação'],
  ['Login com e-mail', 'que existe uma conta de demonstração', 'entro com cliente@cineqa.test e a senha válida', 'devo acessar a aplicação como cliente'],
  ['Login com nome de usuário', 'que existe uma conta com nome de usuário', 'entro informando o nome de usuário e a senha válida', 'devo acessar a conta correspondente'],
  ['Login com CPF', 'que existe uma conta com CPF cadastrado', 'entro informando o CPF e a senha válida', 'devo acessar a conta correspondente'],
  ['Cálculo de ingresso inteiro e meia-entrada', 'que selecionei duas poltronas', 'escolho inteira para uma e meia-entrada para outra', 'devo ver o total calculado conforme cada tipo de ingresso'],
  ['Opções de pagamento', 'que avancei para o checkout', 'consulto os meios disponíveis', 'devo encontrar Pix, crédito e débito sem inserir dados financeiros reais'],
  ['Pagamento aprovado', 'que escolhi um meio de pagamento e o resultado Aprovado', 'confirmo o pagamento', 'devo receber uma reserva confirmada com os lugares escolhidos'],
  ['Pagamento recusado', 'que escolhi o resultado Recusado no checkout', 'confirmo o pagamento', 'a reserva não deve ser confirmada nem emitir ingresso'],
  ['Consulta de reservas', 'que entrei na conta que possui ingressos', 'abro Minhas reservas', 'devo ver os filmes, sessões, poltronas e valores reservados'],
  ['Cancelamento de reserva', 'que existe uma reserva confirmada', 'cancelo a reserva', 'devo ver o estado Cancelada e os lugares devem deixar de constar como ocupados'],
  ['Administração de filmes e sessões', 'que entrei com perfil administrativo', 'crio uma sessão escolhendo filme, data, horário e uma das três salas', 'devo ver a nova sessão cadastrada com o formato escolhido'],
  ['Visão de ocupação administrativa', 'que existem sessões com reservas', 'abro a aba Ocupação no painel admin', 'devo ver a ocupação de cada sessão com quantidade e indicador visual'],
  ['Responsividade e rolagem', 'que abri o portal em uma tela estreita e há conteúdo além da área visível', 'navego pelas páginas e listas', 'devo ler os componentes em tamanho adequado e percorrer o conteúdo com rolagem'],
  ['Dados fictícios e isolamento', 'que percorro o fluxo de compra', 'concluo um pagamento de demonstração', 'nenhuma cobrança real ou envio de dados bancários deve ocorrer'],
  ['Navegação por teclado', 'que estou em qualquer tela principal do portal', 'uso Tab, Shift+Tab, Enter e Espaço para navegar e acionar controles', 'devo identificar o foco e operar os controles sem depender do mouse'],
];
export const testScenarios = scenarios.map((scenario, index) => ({
  id: `CT${String(index + 1).padStart(2, '0')}`,
  title: scenario[0],
  given: scenario[1],
  when: scenario[2],
  then: scenario[3],
}));

const cases = `## Casos de teste em Gherkin
**25 casos planejados.** Os critérios descrevem o comportamento esperado do CineQA; defeitos ativos podem produzir resultados divergentes.
\n\`\`\`gherkin\nFuncionalidade: Portal de cinema CineQA\n\n${scenarios.map((s,i) => `  Cenário: CT${String(i+1).padStart(2,'0')} — ${s[0]}\n    Dado ${s[1]}\n    Quando ${s[2]}\n    Então ${s[3]}`).join('\n\n')}\n\`\`\``;

const bugs = `## Gabarito de defeitos do CineQA
**Contém spoilers.** Esta lista reúne os dez defeitos deliberados ativos no portal. Os passos, critérios esperados e resultados observados são exibidos nos cartões da aba. Uma captura de reprodução do CIN-04 está anexada; as demais podem ser adicionadas após a execução local. O CineQA não possui backend nem logs de servidor.
`;
const riskTable = `| Risco do CineQA | Impacto | Probabilidade | Mitigação |
| --- | --- | --- | --- |
| Confundir checkout demonstrativo com cobrança real | Alto | Baixa | Manter aviso claro e proibir dados financeiros reais |
| Dados locais antigos alterarem a execução | Médio | Alta | Preparar e registrar o estado local antes dos cenários |
| Horários exibidos na sala ou formato incorreto | Alto | Média | Verificar data, sala e horários em cenários separados |
| Acesso indevido ao painel administrativo | Alto | Média | Validar perfis e registrar evidências do controle de acesso |
| Diferenças de layout entre viewports e navegadores | Médio | Média | Executar jornadas essenciais em desktop e celular |
| Falhas deliberadas confundirem resultado esperado e observado | Médio | Alta | Registrar esperado e observado separadamente; repetir em estado controlado antes de classificar. |
| Ausência de gateway limitar a validação financeira | Médio | Alta | Validar apenas opções, mensagens e transições demonstrativas; excluir autorização, liquidação e estorno reais. |`;

const plan = `# PLANO DE TESTE — CINEQA

## 1. Contexto do teste
### 1.1 Objetivo
Avaliar as jornadas do portal fictício CineQA, conferir os critérios dos requisitos RF01–RF10 e RNF01–RNF03 e registrar diferenças entre o comportamento esperado e o observado.
### 1.2 Escopo
Incluídos: página inicial, catálogo e busca, detalhes dos filmes, seleção de data e sala (Dublada, Legendada e Dublada 3D), horários, poltronas, cadastro e login, cálculo de ingressos, checkout fictício, reservas, cancelamento e painel administrativo.
Fora do escopo: gateway de pagamento, cobrança real, envio de e-mail, serviços externos, backend de produção e uso de dados pessoais reais.
### 1.3 Base do teste
Requisitos do CineQA, 25 casos em Gherkin, regras de negócio da aplicação e interface disponível no laboratório.

## 2. Premissas e restrições
- O CineQA é uma aplicação fictícia executada no navegador; os dados ficam no armazenamento local do navegador.
- As falhas deliberadas permanecem ativas. Resultados divergentes devem ser registrados como defeitos, sem alterar o critério esperado.
- O checkout é demonstrativo e não deve solicitar nem enviar dados financeiros reais.
- As sessões devem oferecer horários ao longo do dia nas três opções de sala.
- A execução deve usar contas e dados fictícios e limpar ou preparar o estado antes de cada cenário que dependa de dados específicos.

## 3. Estratégia de teste
### 3.1 Níveis e tipos
| Nível / tipo | Aplicação no CineQA |
| --- | --- |
| Sistema | Percorrer as jornadas de catálogo, sessão, poltronas, pagamento e reserva. |
| Integração de interface | Conferir comunicação entre seleção de filme, sala, horário, poltronas, preço e checkout. |
| Funcional | Verificar busca, filtros, validações, cálculos, estados de reserva e funções administrativas. |
| Usabilidade e responsividade | Avaliar legibilidade, navegação, rolagem e controles em computador e celular. |
| Acessibilidade básica | Percorrer controles por teclado e verificar foco e nomes acessíveis. |
| Segurança funcional | Verificar autenticação, acesso administrativo e ausência de dados ou transações reais. |
### 3.2 Técnicas
Usar partição de equivalência para credenciais, campos obrigatórios e resultados de pagamento; valores limite para seleção de uma a sete poltronas; tabela de decisão para pagamento aprovado/recusado e usuário autorizado/não autorizado; transição de estado para sessão, poltronas, reserva e cancelamento; e exploração visual das três salas e horários.
### 3.3 Priorização
1. Compra ponta a ponta, cálculo de valores, pagamento e confirmação da reserva.
2. Autenticação, autorização administrativa e cancelamento de ingressos.
3. Seleção de sala, horários, poltronas e ocupação.
4. Catálogo, filtros, responsividade e navegação por teclado.

## 4. Ambiente e dados
### 4.1 Ambiente
Aplicação local no navegador, Chromium em Windows como referência e viewport de celular para a rodada responsiva. Repetir os fluxos principais em outro navegador quando disponível.
### 4.2 Dados de teste
| Dado | Uso |
| --- | --- |
| Conta de cliente fictícia | Cadastro, login, compra e consulta de reservas. |
| Perfil administrativo autorizado | Acesso ao painel e gerenciamento de filmes, sessões e usuários. |
| Filmes e sessões fictícios | Busca, detalhes, seleção de sala, data e horário. |
| Salas Dublada, Legendada e Dublada 3D | Verificar separação de horários por formato. |
| 50 poltronas por sessão | Conferir disponibilidade, ocupação e limite de seis lugares. |
| Ingressos inteiro e meia-entrada | Conferir valores individuais e total da reserva. |
| Resultados Aprovado, Recusado, Pendente e Cancelado | Verificar transições do checkout demonstrativo. |
Não usar CPF, e-mail, senha ou cartão de uma pessoa real.

## 5. Critérios de entrada e saída
### 5.1 Entrada
Aplicação disponível; requisitos e casos revisados; dados fictícios preparados; perfil de cliente e acesso administrativo disponíveis; navegador e viewports definidos.
### 5.2 Saída
Os 25 casos executados ou marcados com bloqueio justificado; os 13 requisitos rastreados; defeitos documentados com passos, resultado esperado, resultado observado e evidência; riscos de segurança e pagamentos fictícios revisados.
Para uso como laboratório, preservar a sinalização de ambiente fictício. O CineQA não está qualificado para processar pagamentos ou dados reais.

## 6. Produtos e métricas
Produtos: plano, casos Gherkin, evidências, registros de defeitos, resumo de cobertura e relatório de conclusão.
- Execução: casos executados ÷ 25.
- Cobertura de requisitos: requisitos avaliados ÷ 13.
- Taxa de aprovação: casos aprovados ÷ casos executados.
- Defeitos: contagem por severidade e situação.
- Responsividade: fluxos principais concluídos nos viewports de computador e celular.

## 7. Riscos e mitigação
| Risco | Impacto | Mitigação |
| --- | --- | --- |
| Dados locais antigos alterarem o cenário | Médio | Preparar o armazenamento local e registrar o estado inicial. |
| Falha de pagamento fictício ser confundida com cobrança real | Alto | Manter aviso claro e não inserir dados financeiros reais. |
| Horários ou salas aparecerem misturados | Alto | Validar data, formato e horário em cenários separados. |
| Acesso indevido ao painel administrativo | Alto | Executar casos com perfis distintos e registrar a rota e o resultado. |
| Conteúdo ilegível ou cortado em telas menores | Médio | Testar rolagem e navegação em viewport móvel. |
| Defeitos deliberados confundirem o resultado | Médio | Comparar cada execução ao requisito e documentar o comportamento observado. |

## 8. Comunicação e estimativa
Atualizar o registro de execução e defeitos durante a rodada; revisar bloqueios e riscos ao final de cada sessão; consolidar cobertura e conclusão no encerramento.
Estimativa de referência: 40 horas — 8 h para preparação e revisão, 24 h para execução e exploração e 8 h para evidências, regressão e relatório. Ferramentas locais sem custo adicional; estimativa financeira ilustrativa de R$ 2.000,00 a R$ 50,00/h.

## 9. Observações finais
O plano avalia um produto de demonstração com dados fictícios. Os resultados servem ao laboratório e ao portfólio; não representam certificação para operação comercial.
`;
const estimate = `# RELATÓRIO DE ESTIMATIVA DE TESTE — CINEQA

## 1. Identificação
**Projeto:** CineQA — portal de cinema fictício. **Base:** 13 requisitos e 25 casos de teste. **Responsável:** QA. **Tipo:** estimativa preliminar de um ciclo.

## 2. Objetivo e escopo estimado
Estimar o esforço para preparar e executar testes das jornadas do catálogo à reserva, validar o painel administrativo e registrar resultados. A estimativa cobre aplicação local, dados fictícios, navegadores e viewports definidos no Plano de teste.

Incluído: análise dos requisitos, preparação de dados, execução funcional, responsividade, acessibilidade básica, registro de defeitos, reteste e relatório. Excluído: correção do produto, integração com gateway, cobranças reais, backend de produção, infraestrutura externa e testes de carga de serviço real.

## 3. Premissas e limitações
- Uma pessoa QA, com disponibilidade de até oito horas por dia.
- A aplicação e o ambiente local estão disponíveis; o escopo permanece nos 13 requisitos atuais.
- Os 25 casos são executados uma vez, com repetição seletiva para confirmar defeitos e resultados críticos.
- A aplicação usa estado local e contém falhas deliberadas; a preparação do navegador faz parte do esforço.
- Não há histórico real de produtividade deste ciclo. Os valores abaixo são uma estimativa de referência, não horas já realizadas nem consenso de especialistas consultados.

## 4. Estimativa bottom-up
| Atividade | Esforço |
| --- | ---: |
| Revisar requisitos e rastrear casos de teste | 4 h |
| Preparar ambiente, contas e dados locais | 3 h |
| Testar página inicial, catálogo, busca e detalhes | 4 h |
| Testar salas, horários e seleção de poltronas | 5 h |
| Testar cadastro e autenticação | 4 h |
| Testar preço, checkout, reservas e cancelamento | 5 h |
| Testar painel administrativo e ocupação | 4 h |
| Testar responsividade, rolagem e teclado | 3 h |
| Registrar defeitos, evidências e retestes | 2 h |
| Consolidar cobertura e relatório de conclusão | 1 h |
| **Total estimado** | **40 h** |

## 5. Faixa de incerteza
Aplicando estimativa de três pontos: otimista (O) = 32 h, mais provável (M) = 40 h e pessimista (P) = 48 h.

\`\`\`text
E = O + 4M + P ÷ 6 = 40 h
\`\`\`

\`\`\`text
SD = P - O ÷ 6 ≈ 2,7 h
\`\`\`

A faixa considera retrabalho na preparação de dados locais, confirmação de defeitos e ajustes de viewport. O total de 40 h é o valor de planejamento; variações devem ser registradas durante a execução.

## 6. Custos de referência
| Item | Estimativa |
| --- | ---: |
| Ferramentas locais | R$ 0,00 |
| Infraestrutura local | R$ 0,00 |
| Trabalho QA (40 h × R$ 50,00/h) | R$ 2.000,00 |
| **Total ilustrativo** | **R$ 2.000,00** |

O valor/hora é apenas uma premissa de cálculo e deve ser substituído pelo valor acordado para o projeto. Não inclui publicação, licenças ou implementação de correções.

## 7. Riscos da estimativa
${riskTable}
As probabilidades são estimativas qualitativas e devem ser revistas conforme os resultados da execução.

## 8. Acompanhamento e revisão
Registrar horas por atividade e casos executados. Reestimar se o escopo aumentar, o ambiente ficar indisponível ou o esforço previsto ultrapassar 44 h. Ao encerrar, comparar estimativa e realizado para melhorar uma próxima rodada.

## Conclusão
O esforço preliminar para avaliar os 13 requisitos e executar os 25 casos do CineQA é de **40 horas**, com faixa de referência de **32 a 48 horas** e confiança **média**. A estimativa é destinada ao laboratório e ao portfólio.
`;
const completion = `# RELATÓRIO DE TESTE — CINEQA
## 1. Identificação
Projeto: CineQA — portal de cinema fictício. Versão: 1.0. Ciclo: 01. Ambiente: execução local em Chromium e Windows, com dados mantidos no navegador.

## 2. Resumo da avaliação
O ciclo cobriu as jornadas de catálogo e busca, detalhes de filmes, seleção de sessões e poltronas, checkout, reservas e administração. A documentação contém 13 requisitos e 25 casos de teste. Dez defeitos ativos foram reproduzidos e registrados com capturas de tela.

## 3. Resultados consolidados
| Indicador | Resultado |
| --- | ---: |
| Requisitos documentados | 13 |
| Casos de teste especificados | 25 |
| Defeitos reproduzidos e documentados | 10 |
| Capturas de evidência anexadas | 10 |
| Defeitos críticos | 2 |
| Defeitos altos | 6 |
| Defeitos médios | 2 |
| Defeitos baixos | 0 |
| Defeitos corrigidos neste ciclo | 0 |
| Defeitos ainda ativos | 10 |

Os dez defeitos ativos correspondem aos registros CIN-01 a CIN-10 na aba **Bugs encontrados**. A contagem de reproduções documentadas não representa a execução integral dos 25 casos.

## 4. Avaliação da qualidade
As jornadas principais estão disponíveis para exploração e permitem observar comportamento de cadastro, autenticação, seleção de lugares, cálculo de tarifas, pagamento e consulta de reservas. Os defeitos de autorização, exposição de reservas, integridade de poltronas e emissão após pagamento recusado impedem considerar o produto pronto para uso real.

O CineQA está adequado como laboratório local para prática de QA, análise de risco, reprodução de falhas e documentação de evidências. Os defeitos permanecem ativos por fazerem parte do desafio de teste.

## 5. Desvios, impedimentos e limitações
| Item | Efeito na avaliação | Tratamento |
| --- | --- | --- |
| Dados e sessão armazenados no navegador | Estado anterior pode influenciar execuções seguintes | Conferir a sessão e os dados locais antes de cada cenário |
| Ausência de backend e banco de produção | Não é possível avaliar persistência, concorrência ou disponibilidade de serviços reais | Manter a avaliação no comportamento local do portal |
| Pagamento sem gateway financeiro | Não há autorização, liquidação ou estorno real | Avaliar somente a interface e as transições demonstrativas |
| Rotas do portal servidas pela aplicação local | A carga HTTP mede respostas das rotas web, não processamento de APIs de negócio | Interpretar os indicadores da aba Performance dentro desse escopo |

## 6. Riscos e defeitos pendentes
Permanecem abertos os dez defeitos do ciclo. Os riscos mais altos envolvem acesso administrativo sem autenticação, login com credenciais incorretas, exposição de reservas após logout e emissão de ingresso após pagamento recusado. A seleção de poltronas ocupadas, a troca de sessão, a cobrança de meia-entrada, os cliques repetidos e o cancelamento também precisam de correção antes de qualquer uso produtivo.

## 7. Próximos passos
1. Corrigir os defeitos de autenticação, autorização e privacidade.
2. Proteger a disponibilidade de poltronas e limpar a seleção ao trocar sessão.
3. Ajustar o cálculo da meia-entrada e tornar o checkout idempotente.
4. Vincular a confirmação da reserva ao resultado do pagamento e liberar poltronas canceladas.
5. Executar os 25 casos em ambiente controlado, registrar aprovações e reprovações e retestar cada correção.
6. Se o sistema ganhar backend, repetir a avaliação com APIs, persistência e concorrência reais.

## 8. Conclusão
O ciclo documentou a cobertura prevista e reproduziu dez defeitos deliberados com evidência visual. O CineQA pode ser usado para treinamento e demonstração local. A liberação para produção não é recomendada enquanto os defeitos críticos e altos permanecerem ativos e enquanto não houver validação dos serviços de backend e pagamento.

## 9. Comunicação
O relatório atende equipes de QA e desenvolvimento com passos e evidências; apresenta à gestão cobertura, impacto e riscos pendentes. A revisão deve ocorrer após as correções e o reteste do conjunto de 25 casos.
`;

export const documents = [
  { id: 'requisitos', label: 'Requisitos', description: 'O que o sistema deve fazer', tag: '13 requisitos', content: requirements },
  { id: 'casos', label: 'Casos de teste', description: 'Cenários escritos em Gherkin', tag: '25 cenários', content: cases },
  { id: 'plano', label: 'Plano de teste', description: 'Escopo, estratégia e critérios', tag: 'Estratégia', content: plan },
  { id: 'estimativa', label: 'Relatório de estimativa', description: 'Técnicas e esforço de teste', tag: '40 horas', content: estimate },
  { id: 'bugs', label: 'Bugs encontrados', description: 'Reportes e gabarito do laboratório', tag: '10 defeitos', content: bugs },
  { id: 'performance', label: 'Performance', description: 'Simulação de carga com Locust e Python', tag: 'Locust', content: '' },
  { id: 'conclusao', label: 'Relatório de conclusão', description: 'Progresso, resultados e aprendizados', tag: 'Ciclo 01', content: completion },
  { id: 'grafana', label: 'Grafana', description: 'Painéis e consultas de observabilidade', tag: 'Observabilidade', content: 'Acesse o Grafana Cloud para consultar os painéis e os registros enviados ao Loki.' },
  { id: 'github', label: 'GitHub', description: 'Perfil e projetos públicos', tag: 'Código', content: 'Acesse meu perfil no GitHub para conhecer meus projetos.' },
  { id: 'automacao', label: 'Automação', description: 'Playwright com Python e CI/CD', tag: 'E2E · CI/CD', content: '' },
];
