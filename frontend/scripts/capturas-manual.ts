import {
  chromium,
  expect,
  request,
  type APIRequestContext,
  type Browser,
  type Locator,
  type Page,
} from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const FRONT = process.env['E2E_BASE_URL'] ?? 'http://localhost:4200';
const API = process.env['E2E_API_URL'] ?? 'http://localhost:3000';
const COMISSAO = { email: process.env['E2E_EMAIL'], senha: process.env['E2E_SENHA'] };
const ADMIN = { email: process.env['E2E_ADMIN_EMAIL'], senha: process.env['E2E_ADMIN_SENHA'] };
if (!COMISSAO.email || !COMISSAO.senha || !ADMIN.email || !ADMIN.senha) {
  throw new Error(
    'defina E2E_EMAIL e E2E_SENHA (Comissão) e E2E_ADMIN_EMAIL e E2E_ADMIN_SENHA (Administrador)',
  );
}

const LOCAIS = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
if (!LOCAIS.test(FRONT) || !LOCAIS.test(API)) {
  throw new Error(`só o ambiente local é permitido (front ${FRONT}, API ${API})`);
}

const PERIODO = '2026.2';
const CURSO = 'SI — Sistemas para Internet';
const TURMA = 'SI — 2º Período';
const OPTATIVA = 'Optativa: Tópicos em Programação';
const PROFESSOR_CONSULTA = 'Túlio Arantes';
const SALA_CONSULTA = 'LAB 1';
const LARGURA = 1280;
const ALTURA = 800;
const MARGEM = 12;
const COR_MASCARA = '#9ca3af';

const SAIDA = resolve(dirname(fileURLToPath(import.meta.url)), '../public/manual/imagens');
mkdirSync(SAIDA, { recursive: true });

interface Sessao {
  token: string;
  usuario: { papel: string; [campo: string]: unknown };
  api: APIRequestContext;
}

interface Periodo {
  id: string;
  codigo: string;
  status: string;
  ativo: boolean;
}

interface Aula {
  id: string;
  turma: string | null;
  slot: { id: string } | null;
}

interface OfertaAlocavel {
  ofertaId: string;
  turma: string;
  disciplina: { nome: string } | null;
  aulasRestantes: number;
}

interface Conflito {
  severidade: string;
}

async function entrarNaApi(
  credenciais: { email?: string; senha?: string },
  papel: string,
): Promise<Sessao> {
  const anonima = await request.newContext({ baseURL: API });
  const resposta = await anonima.post('/auth/login', { data: credenciais });
  if (!resposta.ok()) throw new Error(`login de ${credenciais.email} na API: ${resposta.status()}`);
  const { token, usuario } = await resposta.json();
  await anonima.dispose();
  if (usuario?.papel !== papel)
    throw new Error(`${credenciais.email} tem papel ${usuario?.papel}, e não ${papel}`);
  const api = await request.newContext({
    baseURL: API,
    extraHTTPHeaders: { Authorization: `Bearer ${token}` },
  });
  return { token, usuario, api };
}

async function exigir(
  resposta: { ok(): boolean; status(): number; text(): Promise<string> },
  acao: string,
): Promise<void> {
  if (!resposta.ok()) throw new Error(`${acao}: ${resposta.status()} ${await resposta.text()}`);
}

const comissao = await entrarNaApi(COMISSAO, 'COMISSAO');
const admin = await entrarNaApi(ADMIN, 'ADMIN');

const periodos: Periodo[] = await (await comissao.api.get('/periodos')).json();
const periodo = periodos.find((p) => p.codigo === PERIODO);
if (!periodo) throw new Error(`período ${PERIODO} não encontrado`);
if (!periodo.ativo) throw new Error(`o período ${PERIODO} precisa ser o corrente`);
const statusOriginal = periodo.status;

async function gradeDoPeriodo(): Promise<{ aulas: Aula[]; conflitos: Conflito[] }> {
  return (await comissao.api.get(`/grade/${periodo!.id}`)).json();
}

const inicial = await gradeDoPeriodo();
if (inicial.conflitos.some((c) => c.severidade === 'FORTE')) {
  throw new Error(`a grade de ${PERIODO} já tem conflito forte; nada foi alterado`);
}
const catalogoInicial: OfertaAlocavel[] = await (
  await comissao.api.get(`/grade/${periodo.id}/ofertas-alocaveis`)
).json();
const optativa = catalogoInicial.find((o) => o.disciplina?.nome === OPTATIVA && o.turma === TURMA);
if (!optativa) throw new Error(`"${OPTATIVA}" não está no catálogo de ${TURMA}; nada foi alterado`);

function salvar(nome: string): string {
  const caminho = `${SAIDA}/${nome}.png`;
  console.log(caminho);
  return caminho;
}

async function caixa(alvo: Locator) {
  const box = await alvo.boundingBox();
  if (!box) throw new Error('elemento fora da tela');
  return box;
}

async function limpar(page: Page): Promise<void> {
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  const largura = page.viewportSize()?.width ?? LARGURA;
  const altura = page.viewportSize()?.height ?? ALTURA;
  const pontos: [number, number][] = [
    [largura - 3, altura - 3],
    [largura - 3, 70],
    [largura / 2, altura - 3],
  ];
  let livre = false;
  for (const [x, y] of pontos) {
    await page.mouse.move(x, y);
    const interativo = await page.evaluate(
      ([px, py]) =>
        !!document
          .elementFromPoint(px, py)
          ?.closest(
            'a, button, input, textarea, label, [role="combobox"], .cdk-drag, app-aula-cartao, [cdkdroplist]',
          ),
      [x, y],
    );
    if (!interativo) {
      livre = true;
      break;
    }
  }
  if (!livre) throw new Error('não há ponto livre para deixar o mouse');
  await expect(page.locator('[data-sonner-toast]')).toHaveCount(0, { timeout: 15_000 });
  await expect(page.locator('[role="tooltip"]')).toHaveCount(0);
  await page.waitForLoadState('networkidle');
}

async function foto(
  page: Page,
  alvo: Locator,
  nome: string,
  mascaras: Locator[] = [],
): Promise<void> {
  await alvo.scrollIntoViewIfNeeded();
  await limpar(page);
  await alvo.screenshot({ path: salvar(nome), mask: mascaras, maskColor: COR_MASCARA });
}

async function fotoAlta(page: Page, alvo: Locator, nome: string): Promise<void> {
  const altura = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.setViewportSize({ width: LARGURA, height: Math.max(altura, ALTURA) });
  await page.evaluate(() => window.scrollTo(0, 0));
  await limpar(page);
  await alvo.screenshot({ path: salvar(nome) });
  await page.setViewportSize({ width: LARGURA, height: ALTURA });
}

async function fotoDaTela(page: Page, nome: string, mascaras: Locator[] = []): Promise<void> {
  await limpar(page);
  await page.screenshot({ path: salvar(nome), mask: mascaras, maskColor: COR_MASCARA });
}

async function contexto(
  navegador: Browser,
  sessao: Sessao | null,
  opcoes: { recolhida?: boolean; usuario?: object } = {},
) {
  const ctx = await navegador.newContext({
    viewport: { width: LARGURA, height: ALTURA },
    deviceScaleFactor: 2,
    reducedMotion: 'reduce',
    locale: 'pt-BR',
  });
  if (sessao) {
    await ctx.addInitScript(
      ([t, u, r]) => {
        localStorage.setItem('sighora:token', t);
        localStorage.setItem('sighora:usuario', u);
        localStorage.setItem('sighora:sidebar-recolhida', r);
      },
      [
        sessao.token,
        JSON.stringify(opcoes.usuario ?? sessao.usuario),
        opcoes.recolhida ? '1' : '0',
      ],
    );
  }
  return ctx;
}

async function escolher(page: Page, campo: Locator, texto: string): Promise<void> {
  await campo.click();
  await campo.fill(texto);
  await page.locator('hlm-combobox-item', { hasText: texto }).first().click();
  const lista = page.locator('hlm-combobox-item');
  try {
    await expect(lista).toHaveCount(0, { timeout: 2_000 });
  } catch {
    await page.keyboard.press('Escape');
    await expect(lista).toHaveCount(0);
  }
}

async function abrir(page: Page, rota: string, titulo: string): Promise<void> {
  await page.goto(`${FRONT}${rota}`);
  await expect(page.getByRole('heading', { name: titulo, exact: true }).first()).toBeVisible();
  await page.waitForLoadState('networkidle');
}

async function abrirMontagem(page: Page): Promise<void> {
  await abrir(page, '/planejamento', 'Planejamento de Horários');
  await escolher(page, page.getByRole('combobox', { name: 'Curso' }), CURSO);
  await escolher(page, page.getByRole('combobox', { name: 'Turma' }), TURMA);
  await expect(page.locator('app-conflitos-painel')).toContainText(TURMA);
  await page.waitForLoadState('networkidle');
}

const dialogo = (page: Page) => page.getByRole('dialog');

async function cancelar(page: Page): Promise<void> {
  await dialogo(page).getByRole('button', { name: 'Cancelar' }).click();
  await expect(dialogo(page)).toHaveCount(0);
}

async function telaDeEntrada(navegador: Browser): Promise<void> {
  const ctx = await contexto(navegador, null);
  const page = await ctx.newPage();
  await page.goto(`${FRONT}/login`);
  await expect(page.getByRole('heading', { name: 'Bem-vindo(a)!' })).toBeVisible();
  await fotoDaTela(page, '01-tela-de-entrada');
  await ctx.close();
}

async function trocaDeSenha(navegador: Browser): Promise<void> {
  const ctx = await contexto(navegador, comissao, {
    usuario: { ...comissao.usuario, senhaProvisoria: true },
  });
  const page = await ctx.newPage();
  await page.goto(`${FRONT}/trocar-senha`);
  await expect(page.getByRole('heading', { name: 'Troque sua senha' })).toBeVisible();
  await fotoDaTela(page, '02-troca-da-senha-provisoria');
  await ctx.close();
}

async function telasDaComissao(navegador: Browser): Promise<void> {
  const ctx = await contexto(navegador, comissao);
  const page = await ctx.newPage();

  await abrirMontagem(page);
  await fotoDaTela(page, '01-visao-geral');

  await page.getByRole('link', { name: 'Configurações' }).click();
  await expect(page.getByRole('heading', { name: 'Configurações' })).toBeVisible();
  const perfil = page.locator('app-configuracoes > div');
  await foto(page, perfil, '02-configuracoes', [
    page.locator('#cfg-email'),
    page.locator('app-configuracoes p', { has: page.locator('ng-icon[name="lucideMail"]') }),
  ]);

  await abrir(page, '/periodos', 'Períodos letivos');
  await foto(page, page.locator('app-listagem'), '03-periodos');
  await page.locator('tr', { hasText: PERIODO }).getByRole('button', { name: 'Editar' }).click();
  await expect(dialogo(page)).toContainText('Editar período');
  await foto(page, dialogo(page), '03-periodo-formulario');
  await cancelar(page);

  await abrir(page, '/cursos', 'Cursos');
  await foto(page, page.locator('app-listagem'), '03-cursos');

  await abrir(page, '/professores', 'Professores');
  await foto(page, page.locator('app-listagem'), '03-professores');
  const professores: { identificador: string; nome: string }[] = await (
    await comissao.api.get('/professores')
  ).json();
  const existente = professores.find((p) => p.nome === PROFESSOR_CONSULTA) ?? professores[0];
  const csv = [
    'identificador;nome;titulacao;grupoRegime',
    'EXEMPLO01;Ana Exemplo;Mestrado;G1',
    'EXEMPLO02;Bruno Exemplo;Doutorado;G3_40H',
    `${existente.identificador};${existente.nome};Doutorado;`,
    ';Carla Exemplo;Especialização;G2',
  ].join('\n');
  await page.getByRole('button', { name: 'Importar' }).click();
  await expect(dialogo(page)).toContainText('Importar professores');
  await page.setViewportSize({ width: LARGURA, height: 1100 });
  await dialogo(page)
    .locator('input[type="file"]')
    .setInputFiles({
      name: 'professores.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from(csv, 'utf-8'),
    });
  await expect(dialogo(page)).toContainText('a criar');
  await foto(page, dialogo(page), '03-importar-professores');
  await cancelar(page);
  await page.setViewportSize({ width: LARGURA, height: ALTURA });

  await abrir(page, '/ofertas', 'Ofertas');
  await foto(page, page.locator('app-listagem'), '04-ofertas');
  await page.getByRole('button', { name: 'Adicionar' }).click();
  await expect(dialogo(page)).toContainText('Nova oferta');
  await page.setViewportSize({ width: LARGURA, height: 1300 });
  const formulario = dialogo(page);
  await escolher(
    page,
    formulario.getByRole('combobox', { name: 'Busque o curso' }),
    'Sistemas para Internet',
  );
  await escolher(page, formulario.getByRole('combobox', { name: 'Busque a turma' }), '2º Período');
  await escolher(
    page,
    formulario.getByRole('combobox', { name: 'Busque a disciplina' }),
    'Banco de Dados I',
  );
  await formulario.getByRole('button', { name: 'Adicionar sala' }).click();
  await escolher(page, formulario.getByRole('combobox', { name: 'Busque a sala' }).last(), 'LAB 1');
  await formulario.getByRole('button', { name: 'Adicionar sala' }).click();
  await escolher(
    page,
    formulario.getByRole('combobox', { name: 'Busque a sala' }).last(),
    'SALA 1',
  );
  await escolher(
    page,
    formulario.getByRole('combobox', { name: 'Busque o professor' }).first(),
    'Bianca Figueira',
  );
  await formulario.getByRole('button', { name: 'Adicionar professor' }).click();
  await escolher(
    page,
    formulario.getByRole('combobox', { name: 'Busque o professor' }).last(),
    'Caio Vasconcelos',
  );
  await formulario.getByPlaceholder('%').first().fill('60');
  await formulario.getByPlaceholder('%').last().fill('40');
  await expect(formulario).toContainText('Soma: 100% / 100%');
  await formulario.locator('form').evaluate((f) => (f.style.maxHeight = 'none'));
  await foto(page, formulario, '04-oferta-formulario');
  await cancelar(page);
  await page.setViewportSize({ width: LARGURA, height: ALTURA });

  await abrir(page, '/disponibilidades', 'Disponibilidades');
  await page.getByRole('button', { name: 'Adicionar' }).click();
  await expect(dialogo(page)).toContainText('Nova restrição de horário');
  await page.setViewportSize({ width: LARGURA, height: 1100 });
  const restricao = dialogo(page);
  await escolher(
    page,
    restricao.getByRole('combobox', { name: 'Busque o professor' }),
    'Bianca Figueira',
  );
  const linhas = restricao.locator('tbody tr');
  for (const indice of [0, 1]) {
    await linhas.nth(indice).locator('input[type="checkbox"]').first().check();
  }
  await restricao.getByLabel('Motivo').fill('Curso de mestrado às segundas de manhã.');
  await restricao.getByLabel('Restrição amparada por dispositivo legal').check();
  await restricao.locator('table').evaluate((t) => t.parentElement?.scrollTo(0, 0));
  await foto(page, restricao, '04-restricao-formulario');
  await cancelar(page);
  await page.setViewportSize({ width: LARGURA, height: ALTURA });

  await abrirMontagem(page);
  const alturaDaPagina = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.setViewportSize({ width: LARGURA, height: Math.max(alturaDaPagina, ALTURA) });
  await fotoDaTela(page, '05-montagem');
  await page.setViewportSize({ width: LARGURA, height: ALTURA });
  await page.evaluate(() => window.scrollTo(0, 0));

  const barra = page.locator('app-grade-toolbar');
  const catalogo = page.locator('app-catalogo-ofertas aside');
  const tabela = page.locator('app-grade-tabela');
  const painel = page.locator('app-conflitos-painel aside');
  await foto(page, barra, '05-barra');
  await foto(page, catalogo, '05-catalogo');

  const cartaoComum = tabela
    .locator('app-aula-cartao', { has: page.locator('strong', { hasText: /^LP$/ }) })
    .first();
  const cartaoComConflito = tabela
    .locator('app-aula-cartao', { has: page.locator('strong', { hasText: /^ES1$/ }) })
    .filter({ has: page.locator('.sr-only') })
    .first();
  await expect(cartaoComConflito).toBeVisible();
  await cartaoComConflito.scrollIntoViewIfNeeded();
  await limpar(page);
  const a = await caixa(cartaoComum);
  const b = await caixa(cartaoComConflito);
  const x = Math.min(a.x, b.x) - MARGEM;
  const y = Math.min(a.y, b.y) - MARGEM;
  await page.screenshot({
    path: salvar('05-cartoes'),
    clip: {
      x,
      y,
      width: Math.max(a.x + a.width, b.x + b.width) + MARGEM - x,
      height: Math.max(a.y + a.height, b.y + b.height) + MARGEM - y,
    },
  });

  await cartaoComum
    .locator('button[title="Trocar a sala"], button[title="Definir a sala"]')
    .click();
  await expect(dialogo(page)).toContainText('Sala da aula');
  await foto(page, dialogo(page), '05-sala-da-aula');
  await cancelar(page);

  await barra.getByRole('button', { name: 'Limpar grade' }).click();
  await expect(dialogo(page)).toContainText('Limpar grade');
  await foto(page, dialogo(page), '05-limpar-grade');
  await cancelar(page);

  await foto(page, painel, '06-painel-conflitos');
  await painel.getByRole('button', { name: 'Aceitar conflito' }).click();
  await painel
    .getByPlaceholder('Justificativa da comissão…')
    .fill('Os professores se revezam em semanas alternadas.');
  await foto(page, painel, '06-aceite');
  await painel.getByRole('button', { name: 'Cancelar' }).click();

  await barra.getByRole('button', { name: /^(Publicar|Atualizar publicação)$/ }).click();
  await expect(dialogo(page)).toContainText(/Publicar período|Atualizar grade pública/);
  await foto(page, dialogo(page), '07-publicar');
  await cancelar(page);

  await abrir(page, '/horarios-professor', 'Grade por professor');
  await escolher(
    page,
    page.getByRole('combobox', { name: 'Buscar professor' }),
    PROFESSOR_CONSULTA,
  );
  await expect(page.locator('app-grade-tabela')).toContainText('ES1');
  await fotoAlta(page, page.locator('main'), '08-grade-por-professor');

  await abrir(page, '/horarios-sala', 'Grade por sala');
  await escolher(page, page.getByRole('combobox', { name: 'Buscar sala' }), SALA_CONSULTA);
  await expect(page.locator('app-grade-tabela app-aula-cartao').first()).toBeVisible();
  await fotoAlta(page, page.locator('main'), '08-grade-por-sala');

  await ctx.close();
}

async function telasDoAdministrador(navegador: Browser): Promise<void> {
  const ctx = await contexto(navegador, admin);
  const page = await ctx.newPage();

  await abrir(page, '/horarios', 'Horário de funcionamento');
  await expect(page.getByText('Carregando…')).toHaveCount(0);
  await foto(page, page.locator('app-horarios > div'), '03-horario-de-funcionamento');

  await abrir(page, '/usuarios', 'Usuários');
  await foto(page, page.locator('app-listagem'), '02-usuarios', [
    page.locator('app-listagem tbody td:nth-child(2)'),
  ]);

  await ctx.close();
}

async function gradePublica(navegador: Browser): Promise<void> {
  const ctx = await contexto(navegador, null);
  const page = await ctx.newPage();
  await page.goto(`${FRONT}/publica/${PERIODO}`);
  await expect(page.getByRole('heading', { name: 'Grade horária pública' })).toBeVisible();
  await escolher(page, page.getByRole('combobox', { name: 'Buscar turma' }), TURMA);
  await expect(page.locator('app-grade-tabela')).toContainText('ES1');
  const alturaDaPagina = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.setViewportSize({ width: LARGURA, height: Math.max(alturaDaPagina, ALTURA) });
  await fotoDaTela(page, '07-grade-publica');
  await page.setViewportSize({ width: LARGURA, height: ALTURA });
  await page.getByRole('button', { name: 'Exportar PDF' }).click();
  await expect(dialogo(page)).toContainText('Exportar em PDF');
  await foto(page, dialogo(page), '07-exportar-pdf');
  await ctx.close();
}

async function conflitoForte(navegador: Browser): Promise<void> {
  const ocupada = inicial.aulas.find((aula) => aula.turma === TURMA && aula.slot);
  if (!ocupada?.slot) throw new Error(`${TURMA} não tem aula na grade`);
  const criada = await comissao.api.post('/alocacoes', {
    data: { ofertaId: optativa!.ofertaId, slotHorarioId: ocupada.slot.id },
  });
  await exigir(criada, 'criar a aula temporária do conflito forte');
  const ids = new Set(inicial.aulas.map((aula) => aula.id));
  const temporaria = ((await criada.json()) as { aulas: Aula[] }).aulas.find(
    (aula) => !ids.has(aula.id),
  );
  if (!temporaria) throw new Error('aula temporária não encontrada');
  try {
    const ctx = await contexto(navegador, comissao);
    const page = await ctx.newPage();
    await abrirMontagem(page);
    const painel = page.locator('app-conflitos-painel aside');
    await expect(painel.getByText('Forte', { exact: true }).first()).toBeVisible();
    await foto(page, painel, '06-conflito-forte');
    await ctx.close();
  } finally {
    await exigir(
      await comissao.api.delete(`/alocacoes/${temporaria.id}`),
      'remover a aula temporária',
    );
  }
}

const navegador = await chromium.launch();
let publicou = false;
try {
  await telaDeEntrada(navegador);
  await trocaDeSenha(navegador);
  await telasDaComissao(navegador);
  await telasDoAdministrador(navegador);

  if (statusOriginal !== 'PUBLICADO') {
    await exigir(
      await comissao.api.patch(`/periodos/${periodo.id}`, { data: { status: 'PUBLICADO' } }),
      `publicar ${PERIODO}`,
    );
    publicou = true;
  }
  await gradePublica(navegador);
  await conflitoForte(navegador);
} finally {
  await navegador.close();
  if (publicou) {
    await exigir(
      await comissao.api.patch(`/periodos/${periodo.id}`, { data: { status: statusOriginal } }),
      `devolver ${PERIODO} ao status ${statusOriginal}`,
    );
  }
  const final = await gradeDoPeriodo();
  if (final.aulas.length !== inicial.aulas.length) {
    console.error(
      `atenção: a grade tinha ${inicial.aulas.length} aulas e agora tem ${final.aulas.length}`,
    );
  }
  await comissao.api.dispose();
  await admin.api.dispose();
}

console.log(`viewport ${LARGURA} x ${ALTURA}, deviceScaleFactor 2`);
