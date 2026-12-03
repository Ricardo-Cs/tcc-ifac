import { chromium, expect, request, type Locator, type Page } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const FRONT = process.env['E2E_BASE_URL'] ?? 'http://localhost:4200';
const API = process.env['E2E_API_URL'] ?? 'http://localhost:3000';
const email = process.env['E2E_EMAIL'];
const senha = process.env['E2E_SENHA'];
if (!email || !senha) throw new Error('defina E2E_EMAIL e E2E_SENHA (usuário do papel Comissão)');

const LOCAIS = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
if (!LOCAIS.test(FRONT) || !LOCAIS.test(API)) {
  throw new Error(`só o ambiente local é permitido (front ${FRONT}, API ${API})`);
}

const PERIODO = '2026.2';
const CURSO = 'SI — Sistemas para Internet';
const TURMA = 'SI — 2º Período';
const OPTATIVA = 'Optativa: Tópicos em Programação';
const LARGURA_PEDIDA = 1280;
const LARGURA_MAXIMA = 2560;
const ALTURA = 760;
const MARGEM = 12;

const SAIDA = resolve(dirname(fileURLToPath(import.meta.url)), '../capturas-tcc');
mkdirSync(SAIDA, { recursive: true });

const anonima = await request.newContext({ baseURL: API });
const login = await anonima.post('/auth/login', { data: { email, senha } });
if (!login.ok()) throw new Error(`login na API: ${login.status()}`);
const { token, usuario } = await login.json();
await anonima.dispose();
if (usuario?.papel !== 'COMISSAO') {
  throw new Error(`o usuário ${email} tem papel ${usuario?.papel}, e não COMISSAO`);
}

const navegador = await chromium.launch();
const contexto = await navegador.newContext({
  viewport: { width: LARGURA_PEDIDA, height: ALTURA },
  deviceScaleFactor: 3,
  reducedMotion: 'reduce',
  locale: 'pt-BR',
});
await contexto.addInitScript(
  ([t, u]) => {
    localStorage.setItem('sighora:token', t);
    localStorage.setItem('sighora:usuario', u);
    localStorage.setItem('sighora:sidebar-recolhida', '1');
  },
  [token, JSON.stringify(usuario)],
);
const page = await contexto.newPage();

const barra = page.locator('app-grade-toolbar');
const catalogo = page.locator('app-catalogo-ofertas');
const tabela = page.locator('app-grade-tabela');
const painel = page.locator('app-conflitos-painel');
const areaDaGrade = page.locator('[cdkdroplistgroup]');

async function caixa(alvo: Locator) {
  const box = await alvo.boundingBox();
  if (!box) throw new Error('elemento fora da tela');
  return box;
}

async function ladoALado(): Promise<boolean> {
  const [c, t, p] = await Promise.all([caixa(catalogo), caixa(tabela), caixa(painel)]);
  return c.x + c.width <= t.x && t.x + t.width <= p.x && Math.abs(c.y - p.y) < 2 && Math.abs(c.y - t.y) < 2;
}

async function escolher(campo: Locator, texto: string): Promise<void> {
  await campo.click();
  await campo.fill(texto);
  await page.locator('hlm-combobox-item', { hasText: texto }).first().click();
}

async function abrirMontagem(): Promise<void> {
  await page.goto(`${FRONT}/planejamento`);
  await expect(page.getByRole('heading', { name: 'Planejamento de Horários' })).toBeVisible();
  await escolher(page.getByRole('combobox', { name: 'Curso' }), CURSO);
  await escolher(page.getByRole('combobox', { name: 'Turma' }), TURMA);
  await expect(painel).toContainText(TURMA);
  await page.waitForLoadState('networkidle');
}

function linhaDas(hora: string): Locator {
  return tabela.locator('tbody tr').filter({ has: page.locator('th', { hasText: `${hora} –` }) });
}

async function celula(hora: string, dia: string): Promise<Locator> {
  const dias = (await tabela.locator('thead th').allInnerTexts()).map((d) => d.trim());
  const indice = dias.indexOf(dia);
  if (indice < 1) throw new Error(`coluna ${dia} não encontrada`);
  return linhaDas(hora).locator('td').nth(indice - 1);
}

async function conferirEstado(): Promise<{ lp: Locator; es1: Locator }> {
  const problemas: string[] = [];
  const oferta = catalogo.locator('.cdk-drag', { hasText: OPTATIVA });
  if ((await oferta.count()) !== 1) problemas.push(`catálogo sem "${OPTATIVA}"`);
  else if (!(await oferta.innerText()).includes('faltam 3')) problemas.push(`"${OPTATIVA}" não está com 3 aulas faltando`);

  const lp = (await celula('15:10', 'Quinta')).locator('app-aula-cartao').filter({ has: page.locator('strong', { hasText: /^LP$/ }) });
  const es1 = (await celula('15:10', 'Sexta')).locator('app-aula-cartao').filter({ has: page.locator('strong', { hasText: /^ES1$/ }) });
  if ((await lp.count()) !== 1) problemas.push('quinta 15:10 sem o cartão de LP');
  else if (await lp.locator('.sr-only').count()) problemas.push('cartão de LP na quinta 15:10 com conflito');
  if ((await es1.count()) !== 1) problemas.push('sexta 15:10 sem o cartão de ES1');
  else {
    const texto = await es1.innerText();
    if (!texto.includes('Túlio Arantes')) problemas.push('ES1 da sexta 15:10 sem Túlio Arantes');
    if ((await es1.locator('.sr-only').innerText().catch(() => '')).trim() !== 'Conflito potencial:') {
      problemas.push('ES1 da sexta 15:10 sem o alerta de conflito potencial');
    }
  }

  const conflito = painel.locator('div.rounded-md', { hasText: 'Professor em duas aulas' }).filter({ hasText: 'Túlio Arantes' });
  if ((await conflito.count()) !== 1) problemas.push('painel sem o conflito "Professor em duas aulas" de Túlio Arantes');
  else if (!(await conflito.innerText()).includes('codocência')) problemas.push('conflito do painel não é de codocência');
  else if (!(await conflito.innerText()).includes('Potencial')) problemas.push('conflito do painel não é potencial');

  if (problemas.length) {
    throw new Error(`a grade não está no estado esperado; nada foi alterado:\n- ${problemas.join('\n- ')}`);
  }
  return { lp, es1 };
}

async function deixarLimpa(alvo: Page): Promise<void> {
  await alvo.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  const area = await caixa(areaDaGrade);
  const x = area.x + area.width - 6;
  const y = area.y + 6;
  await alvo.mouse.move(x, y);
  const sob = await alvo.evaluate(([px, py]) => {
    const el = document.elementFromPoint(px, py);
    return el?.hasAttribute('cdkdroplistgroup') ? null : (el?.outerHTML.slice(0, 120) ?? 'nada');
  }, [x, y]);
  if (sob) throw new Error(`o mouse ficaria sobre um elemento: ${sob}`);
  await expect(alvo.locator('[data-sonner-toast]')).toHaveCount(0, { timeout: 15_000 });
  await expect(alvo.locator('[role="tooltip"]')).toHaveCount(0);
  await alvo.waitForLoadState('networkidle');
}

try {
  await abrirMontagem();

  let largura = LARGURA_PEDIDA;
  if (!(await ladoALado())) {
    let menor = LARGURA_PEDIDA;
    let maior = LARGURA_MAXIMA;
    await page.setViewportSize({ width: maior, height: ALTURA });
    if (!(await ladoALado())) throw new Error(`layout de desktop não aparece nem a ${maior} px`);
    while (maior - menor > 1) {
      const meio = Math.floor((menor + maior) / 2);
      await page.setViewportSize({ width: meio, height: ALTURA });
      if (await ladoALado()) maior = meio;
      else menor = meio;
    }
    largura = maior;
    await page.setViewportSize({ width: largura, height: ALTURA });
    await abrirMontagem();
    console.log(`a ${LARGURA_PEDIDA} px o layout muda; usando ${largura} px, a menor largura com as três colunas`);
  }
  if (!(await ladoALado())) throw new Error('catálogo, grade e painel não estão lado a lado');

  const { lp, es1 } = await conferirEstado();
  await deixarLimpa(page);

  const salvar = (nome: string) => {
    const caminho = `${SAIDA}/${nome}`;
    console.log(caminho);
    return caminho;
  };

  const alturaDaPagina = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.setViewportSize({ width: largura, height: Math.max(alturaDaPagina, ALTURA) });
  await deixarLimpa(page);
  await page.screenshot({ path: salvar('montagem_visao_geral.png') });
  await page.setViewportSize({ width: largura, height: ALTURA });
  await deixarLimpa(page);
  await barra.screenshot({ path: salvar('montagem_barra.png') });
  await deixarLimpa(page);
  await catalogo.locator('aside').screenshot({ path: salvar('montagem_catalogo.png') });
  await deixarLimpa(page);
  await painel.locator('aside').screenshot({ path: salvar('montagem_painel.png') });

  await es1.scrollIntoViewIfNeeded();
  await deixarLimpa(page);
  const a = await caixa(lp);
  const b = await caixa(es1);
  const x = Math.min(a.x, b.x) - MARGEM;
  const y = Math.min(a.y, b.y) - MARGEM;
  await page.screenshot({
    path: salvar('montagem_cartoes.png'),
    clip: {
      x,
      y,
      width: Math.max(a.x + a.width, b.x + b.width) + MARGEM - x,
      height: Math.max(a.y + a.height, b.y + b.height) + MARGEM - y,
    },
  });

  console.log(`viewport ${largura} x ${ALTURA}, deviceScaleFactor 3`);
} finally {
  await navegador.close();
}
