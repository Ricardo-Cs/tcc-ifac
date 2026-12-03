import { chromium, expect, request, type Locator } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const FRONT = process.env['E2E_BASE_URL'] ?? 'http://localhost:4200';
const API = process.env['E2E_API_URL'] ?? 'http://localhost:3000';
const email = process.env['E2E_EMAIL'];
const senha = process.env['E2E_SENHA'];
if (!email || !senha) throw new Error('defina E2E_EMAIL e E2E_SENHA');

const PERIODO = '2026.2';
const CURSO = 'Sistemas para Internet';
const TURMA = '2º Período';
const PENDENTE = 'Optativa';
const SEXTA = 5;
const LARGURA = 1536;
const ALTURA = 1100;

const SAIDA = resolve(
  dirname(fileURLToPath(import.meta.url)),
  '../../docs/tcc/figuras/resultados',
);
mkdirSync(SAIDA, { recursive: true });

const anonima = await request.newContext({ baseURL: API });
const login = await anonima.post('/auth/login', { data: { email, senha } });
if (!login.ok()) throw new Error(`login na API: ${login.status()}`);
const { token, usuario } = await login.json();
await anonima.dispose();

interface Aula {
  id: string;
  ofertaId: string;
  grupoBloco: string | null;
  salaId: string | null;
  slot: { id: string };
}

interface Recorte {
  x: number;
  y: number;
  width: number;
  height: number;
}

const api = await request.newContext({
  baseURL: API,
  extraHTTPHeaders: { Authorization: `Bearer ${token}` },
});

async function exigir(resposta: { ok(): boolean; status(): number }, acao: string): Promise<void> {
  if (!resposta.ok()) throw new Error(`${acao}: ${resposta.status()}`);
}

const periodos: { id: string; codigo: string }[] = await (await api.get('/periodos')).json();
const periodo = periodos.find((p) => p.codigo === PERIODO);
if (!periodo) throw new Error(`período ${PERIODO} não encontrado: rode o seed`);

async function voltarParaRascunho(): Promise<void> {
  await exigir(
    await api.patch(`/periodos/${periodo!.id}`, { data: { status: 'RASCUNHO' } }),
    `voltar ${PERIODO} para rascunho`,
  );
}

async function aulasDaGrade(): Promise<Aula[]> {
  return (await (await api.get(`/grade/${periodo!.id}`)).json()).aulas;
}

async function restaurar(original: Aula[]): Promise<void> {
  const ids = new Set(original.map((a) => a.id));
  const atuais = await aulasDaGrade();
  for (const aula of atuais.filter((a) => !ids.has(a.id))) {
    await exigir(await api.delete(`/alocacoes/${aula.id}`), 'remover aula criada pelas capturas');
  }
  const restantes = new Set(atuais.map((a) => a.id));
  for (const aula of original.filter((a) => !restantes.has(a.id))) {
    await exigir(
      await api.post('/alocacoes', {
        data: {
          ofertaId: aula.ofertaId,
          slotHorarioId: aula.slot.id,
          salaId: aula.salaId ?? undefined,
          grupoBloco: aula.grupoBloco ?? undefined,
        },
      }),
      'recriar aula da grade original',
    );
  }
  await voltarParaRascunho();
}

await voltarParaRascunho();

const navegador = await chromium.launch();
const contexto = await navegador.newContext({
  viewport: { width: LARGURA, height: ALTURA },
  deviceScaleFactor: 2,
  locale: 'pt-BR',
});
const page = await contexto.newPage();

const principal = page.locator('main');
const tabela = page.locator('app-grade-tabela');
const painel = page.locator('app-conflitos-painel');
const catalogo = page.locator('app-catalogo-ofertas .cdk-drag', { hasText: PENDENTE });
const celula = (dia: number) => tabela.locator('tbody tr').first().locator('td').nth(dia - 1);
const sumirAvisos = () =>
  expect(page.locator('[data-sonner-toast]')).toHaveCount(0, { timeout: 15_000 });

async function caixa(alvo: Locator): Promise<Recorte> {
  const box = await alvo.boundingBox();
  if (!box) throw new Error('elemento do recorte fora da tela');
  return box;
}

async function telaInteira(): Promise<Recorte> {
  const main = await caixa(principal);
  const grade = await caixa(tabela);
  const lateral = await caixa(painel);
  const fim = Math.max(grade.y + grade.height, lateral.y + lateral.height) + 24;
  return { x: main.x, y: main.y, width: LARGURA - main.x, height: Math.min(fim, ALTURA) - main.y };
}

async function ladoDosConflitos(): Promise<Recorte> {
  const inteira = await telaInteira();
  const quinta = await caixa(tabela.locator('thead th', { hasText: 'Quinta' }));
  const x = quinta.x - 12;
  const y = quinta.y - 12;
  return { x, y, width: LARGURA - x, height: inteira.y + inteira.height - y };
}

async function capturar(nome: string, clip: Recorte): Promise<void> {
  await page.mouse.move(clip.x + 4, clip.y + 4);
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${SAIDA}/${nome}.png`, clip });
  console.log(`${nome}.png`);
}

async function escolher(campo: Locator, texto: string): Promise<void> {
  await campo.click();
  await campo.fill(texto);
  await page.locator('hlm-combobox-item', { hasText: texto }).first().click();
}

async function abrirPlanejamento(): Promise<void> {
  await page.goto(`${FRONT}/planejamento`);
  await expect(page.getByRole('heading', { name: 'Planejamento de Horários' })).toBeVisible();
  const recolher = page.getByRole('button', { name: /Recolher menu/ });
  if (await recolher.count()) await recolher.click();
  await escolher(page.getByRole('combobox', { name: 'Curso' }), CURSO);
  await escolher(page.getByRole('combobox', { name: 'Turma' }), TURMA);
  await expect(painel).toContainText(TURMA);
  await page.waitForTimeout(400);
}

async function arrastar(origem: Locator, destino: Locator): Promise<void> {
  await origem.scrollIntoViewIfNeeded();
  const de = await caixa(origem);
  const para = await caixa(destino);
  const x = de.x + de.width / 2;
  const y = de.y + de.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 8, y + 8, { steps: 4 });
  await page.mouse.move(para.x + para.width / 2, para.y + para.height / 2, { steps: 12 });
  await page.mouse.up();
}

let original: Aula[] | undefined;

try {
  await page.addInitScript(
    ([t, u]) => {
      localStorage.setItem('sighora:token', t);
      localStorage.setItem('sighora:usuario', u);
    },
    [token, JSON.stringify(usuario)],
  );

  await abrirPlanejamento();
  if (
    !(await catalogo.isVisible()) ||
    (await painel.getByText('Forte', { exact: true }).count()) ||
    !(await painel.getByRole('button', { name: 'Aceitar conflito' }).count())
  ) {
    throw new Error(
      'A grade não está no estado do seed. Rode `npm run seed` no backend e execute de novo.',
    );
  }
  original = await aulasDaGrade();
  await capturar('montagem', await telaInteira());

  await painel.getByRole('button', { name: 'Aceitar conflito' }).click();
  await painel
    .getByPlaceholder('Justificativa da comissão…')
    .fill('Os professores dividem a disciplina em semanas alternadas.');
  await capturar('aceite', await ladoDosConflitos());

  await abrirPlanejamento();
  await arrastar(catalogo, celula(SEXTA));
  await expect(painel.getByText('Forte', { exact: true }).first()).toBeVisible();
  await capturar('conflito-forte', await ladoDosConflitos());

  const lateral = await caixa(painel);
  const alturaDoAviso = Math.ceil(lateral.y + lateral.height + 150);
  await page.setViewportSize({ width: LARGURA, height: alturaDoAviso });
  await page.getByRole('button', { name: 'Publicar' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Publicar' }).click();
  await expect(page.getByText('Não foi possível publicar')).toBeVisible();
  const aviso = await caixa(page.locator('[data-sonner-toast]').first());
  const esquerda = Math.min(lateral.x, aviso.x) - 12;
  await capturar('publicacao-recusada', {
    x: esquerda,
    y: lateral.y - 12,
    width: LARGURA - esquerda,
    height: alturaDoAviso - lateral.y + 12,
  });
  await page.setViewportSize({ width: LARGURA, height: ALTURA });
  await sumirAvisos();

  await celula(SEXTA)
    .locator('app-aula-cartao', { hasText: 'OPT' })
    .getByRole('button', { name: 'Remover alocação' })
    .click();
  await expect(painel.getByText('Forte', { exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Publicar' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Publicar' }).click();
  await expect(page.getByText(`${PERIODO} publicado`)).toBeVisible();

  const anonimo = await navegador.newContext({
    viewport: { width: 1100, height: 900 },
    deviceScaleFactor: 2,
    locale: 'pt-BR',
  });
  const publica = await anonimo.newPage();
  await publica.goto(`${FRONT}/publica/${PERIODO}`);
  await expect(publica.getByRole('heading', { name: 'Grade horária pública' })).toBeVisible();
  const busca = publica.getByRole('combobox').last();
  await busca.click();
  await busca.fill(TURMA);
  await publica.locator('hlm-combobox-item', { hasText: TURMA }).first().click();
  await expect(publica.locator('app-grade-tabela')).toContainText('ED');
  await publica.mouse.move(2, 2);
  await publica.waitForTimeout(600);
  await publica.screenshot({ path: `${SAIDA}/consulta-publica.png`, fullPage: true });
  console.log('consulta-publica.png');
  await anonimo.close();

  await sumirAvisos();
  await page.getByRole('button', { name: 'Limpar grade' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Limpar' }).click();
  await expect(page.getByText('Grade limpa')).toBeVisible();
  await expect(page.locator('app-aula-cartao')).toHaveCount(0);
  await page.getByRole('button', { name: 'Gerar rascunho inicial' }).click();
  await expect(page.getByText('Rascunho inicial gerado')).toBeVisible();
  await sumirAvisos();
  await capturar('rascunho', await caixa(tabela));
} finally {
  await navegador.close();
  if (original) await restaurar(original);
  await api.dispose();
}
