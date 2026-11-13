import { Locator, Page } from '@playwright/test';
import {
  SessaoApi,
  abrirApi,
  apagar,
  arrastar,
  avisoCredenciais,
  criar,
  entrarComo,
  escolherNaBusca,
  expect,
  listar,
  semCredenciais,
  test,
} from './apoio';

const ANO = 2099;
const CODIGO = `${ANO}.1`;
const SIGLA = 'E2E';
const CURSO = 'Curso E2E';
const TURMA = 'Turma E2E';
const PROFESSOR = 'Professor E2E';
const IDENTIFICADOR = 'E2E-PROF';
const SALA = 'Sala E2E';
const DISCIPLINA_A = 'Disciplina E2E A';
const DISCIPLINA_B = 'Disciplina E2E B';
const CODIGO_A = 'E2E-A';
const CODIGO_B = 'E2E-B';
const SEGUNDA = 1;
const TERCA = 2;
const QUARTA = 3;
const QUINTA = 4;

interface Id {
  id: string;
}

interface Periodo extends Id {
  codigo: string;
  ativo: boolean;
}

interface Slot extends Id {
  diaSemana: number;
  turno: string;
  ordem: number;
}

interface AulaDaGrade extends Id {
  version: number;
  disciplina: { codigo: string } | null;
}

interface GradeDaApi {
  slots: Slot[];
  aulas: AulaDaGrade[];
}

async function removerResiduos(sessao: SessaoApi): Promise<void> {
  const { api } = sessao;
  const periodos = await listar<Periodo>(api, '/periodos');
  const periodo = periodos.find((p) => p.codigo === CODIGO);
  if (periodo?.ativo) {
    throw new Error(
      `O período ${CODIGO} ficou como corrente após uma execução interrompida. ` +
        'Defina o período corrente correto em Períodos letivos e rode de novo.',
    );
  }
  if (periodo) {
    const ofertas = await listar<Id>(api, `/ofertas?periodoLetivoId=${periodo.id}`);
    for (const oferta of ofertas) await apagar(api, `/ofertas/${oferta.id}`);
  }
  const cursos = await listar<Id & { sigla: string }>(api, '/cursos');
  for (const curso of cursos.filter((c) => c.sigla === SIGLA)) {
    const turmas = await listar<Id & { cursoId: string }>(api, '/turmas');
    for (const t of turmas.filter((t) => t.cursoId === curso.id)) {
      await apagar(api, `/turmas/${t.id}`);
    }
    const disciplinas = await listar<Id & { cursoId: string }>(api, '/disciplinas');
    for (const d of disciplinas.filter((d) => d.cursoId === curso.id)) {
      await apagar(api, `/disciplinas/${d.id}`);
    }
    await apagar(api, `/cursos/${curso.id}`);
  }
  const professores = await listar<Id & { identificador: string }>(api, '/professores');
  for (const p of professores.filter((p) => p.identificador === IDENTIFICADOR)) {
    await apagar(api, `/professores/${p.id}`);
  }
  const salas = await listar<Id & { nome: string }>(api, '/salas');
  for (const s of salas.filter((s) => s.nome === SALA)) await apagar(api, `/salas/${s.id}`);
  if (periodo) await apagar(api, `/periodos/${periodo.id}`);
}

function celula(page: Page, dia: number): Locator {
  return page.locator('app-grade-tabela tbody tr').first().locator('td').nth(dia - 1);
}

function cartao(page: Page, dia: number, codigo: string): Locator {
  return celula(page, dia).locator('app-aula-cartao', { hasText: codigo });
}

function ofertaNoCatalogo(page: Page, disciplina: string): Locator {
  return page.locator('app-catalogo-ofertas .cdk-drag', { hasText: disciplina });
}

function painel(page: Page): Locator {
  return page.locator('app-conflitos-painel');
}

test.describe('planejamento de horários', () => {
  test.skip(semCredenciais, avisoCredenciais);
  test.describe.configure({ mode: 'serial' });

  let sessao: SessaoApi;
  let periodoOriginal: Periodo | undefined;
  let periodo: Periodo;
  let slotDoDia: (dia: number) => Slot;

  async function abrirPlanejamento(page: Page): Promise<void> {
    await entrarComo(page, sessao);
    await page.goto('/planejamento');
    await expect(page.getByRole('heading', { name: 'Planejamento de Horários' })).toBeVisible();
    await escolherNaBusca(page, page.getByRole('combobox', { name: 'Curso' }), CURSO);
    await expect(page.locator('app-conflitos-painel')).toContainText(TURMA);
  }

  test.beforeAll(async () => {
    sessao = await abrirApi();
    const { api } = sessao;
    await removerResiduos(sessao);

    periodoOriginal = (await listar<Periodo>(api, '/periodos')).find((p) => p.ativo);
    periodo = await criar<Periodo>(api, '/periodos', {
      ano: ANO,
      semestre: 1,
      descricao: 'Período de teste E2E',
      dataInicio: `${ANO}-02-01`,
      dataFim: `${ANO}-06-30`,
    });
    const ativacao = await api.patch(`/periodos/${periodo.id}`, { data: { ativo: true } });
    expect(ativacao.ok(), 'tornar corrente o período de teste').toBeTruthy();

    const grade: GradeDaApi = await (await api.get(`/grade/${periodo.id}`)).json();
    const turno = ['MANHA', 'TARDE', 'NOITE'].find((t) => grade.slots.some((s) => s.turno === t));
    expect(turno, 'matriz de horários cadastrada').toBeTruthy();
    const slotsDoTurno = grade.slots.filter((s) => s.turno === turno);
    const primeiraOrdem = Math.min(...slotsDoTurno.map((s) => s.ordem));
    slotDoDia = (dia) =>
      slotsDoTurno.find((s) => s.diaSemana === dia && s.ordem === primeiraOrdem)!;

    const curso = await criar<Id>(api, '/cursos', {
      nome: CURSO,
      sigla: SIGLA,
      modalidade: 'SUPERIOR',
      turnoPadrao: turno,
    });
    const turma = await criar<Id>(api, '/turmas', {
      cursoId: curso.id,
      nome: TURMA,
      semestreEntrada: CODIGO,
    });
    const professor = await criar<Id>(api, '/professores', {
      nome: PROFESSOR,
      identificador: IDENTIFICADOR,
    });
    await criar<Id>(api, '/salas', { nome: SALA, tipo: 'COMUM' });
    for (const [codigo, nome] of [
      [CODIGO_A, DISCIPLINA_A],
      [CODIGO_B, DISCIPLINA_B],
    ]) {
      const disciplina = await criar<Id>(api, '/disciplinas', {
        cursoId: curso.id,
        codigo,
        nome,
        cargaHoraria: 60,
      });
      await criar<Id>(api, '/ofertas', {
        turmaId: turma.id,
        disciplinaId: disciplina.id,
        periodoLetivoId: periodo.id,
        aulasSemana: 2,
        professores: [{ professorId: professor.id, proporcaoCarga: 100 }],
      });
    }
    await criar<Id>(api, '/restricoes-professor', {
      professorId: professor.id,
      slotHorarioId: slotDoDia(QUARTA).id,
      periodoLetivoId: periodo.id,
      motivo: 'Preferência pessoal',
      amparoLegal: false,
    });
  });

  test.afterAll(async () => {
    if (!sessao) return;
    if (periodoOriginal) {
      await sessao.api.patch(`/periodos/${periodoOriginal.id}`, { data: { ativo: true } });
    } else if (periodo) {
      await sessao.api.patch(`/periodos/${periodo.id}`, { data: { ativo: false } });
    }
    await removerResiduos(sessao);
    await sessao.api.dispose();
  });

  test('aloca uma aula arrastando a oferta do catálogo', async ({ page }) => {
    await abrirPlanejamento(page);
    await expect(ofertaNoCatalogo(page, DISCIPLINA_A)).toContainText('faltam 2');
    await expect(ofertaNoCatalogo(page, DISCIPLINA_A)).toContainText(PROFESSOR);

    await arrastar(page, ofertaNoCatalogo(page, DISCIPLINA_A), celula(page, SEGUNDA));

    await expect(cartao(page, SEGUNDA, CODIGO_A)).toBeVisible();
    await expect(ofertaNoCatalogo(page, DISCIPLINA_A)).toContainText('faltam 1');
    await expect(painel(page)).toContainText('Nenhum conflito nesta turma.');
  });

  test('sinaliza conflito forte e impede a publicação', async ({ page }) => {
    await abrirPlanejamento(page);

    await arrastar(page, ofertaNoCatalogo(page, DISCIPLINA_B), celula(page, SEGUNDA));

    await expect(cartao(page, SEGUNDA, CODIGO_B)).toBeVisible();
    await expect(painel(page).getByText('Forte', { exact: true }).first()).toBeVisible();
    await expect(painel(page).getByText('Colisão certa — não aceitável').first()).toBeVisible();
    await expect(painel(page).getByRole('button', { name: 'Aceitar conflito' })).toHaveCount(0);
    await expect(page.getByText('0 fortes')).toHaveCount(0);

    await page.getByRole('button', { name: 'Publicar' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Publicar' }).click();
    await expect(page.getByText('Não foi possível publicar')).toBeVisible();
    await expect(page.getByText('existem conflitos fortes')).toBeVisible();
  });

  test('mover a aula para outro horário desfaz o conflito', async ({ page }) => {
    await abrirPlanejamento(page);

    await arrastar(page, cartao(page, SEGUNDA, CODIGO_B).locator('strong'), celula(page, TERCA));

    await expect(cartao(page, TERCA, CODIGO_B)).toBeVisible();
    await expect(cartao(page, SEGUNDA, CODIGO_B)).toHaveCount(0);
    await expect(painel(page)).toContainText('Nenhum conflito nesta turma.');
    await expect(page.getByText('0 fortes')).toBeVisible();
  });

  test('recusa alterar aula modificada por outra pessoa', async ({ page }) => {
    await abrirPlanejamento(page);
    await expect(cartao(page, TERCA, CODIGO_B)).toBeVisible();

    const grade: GradeDaApi = await (await sessao.api.get(`/grade/${periodo.id}`)).json();
    const aula = grade.aulas.find((a) => a.disciplina?.codigo === CODIGO_B)!;
    const outraPessoa = await sessao.api.patch(`/alocacoes/${aula.id}`, {
      data: { slotHorarioId: slotDoDia(QUINTA).id, versao: aula.version },
    });
    expect(outraPessoa.ok()).toBeTruthy();

    await cartao(page, TERCA, CODIGO_B).getByRole('button', { name: 'Remover alocação' }).click();

    await expect(page.getByText('Esta aula foi alterada por outra pessoa')).toBeVisible();
    await expect(cartao(page, QUINTA, CODIGO_B)).toBeVisible();
    await expect(cartao(page, TERCA, CODIGO_B)).toHaveCount(0);
  });

  test('aceita conflito potencial com justificativa', async ({ page }) => {
    await abrirPlanejamento(page);

    await arrastar(page, ofertaNoCatalogo(page, DISCIPLINA_A), celula(page, QUARTA));

    await expect(cartao(page, QUARTA, CODIGO_A)).toBeVisible();
    await expect(painel(page).getByText('Potencial', { exact: true })).toBeVisible();
    await expect(page.getByText('1 potenciais')).toBeVisible();

    await painel(page).getByRole('button', { name: 'Aceitar conflito' }).click();
    await painel(page).getByRole('button', { name: 'Confirmar aceite' }).click();
    await expect(painel(page).getByPlaceholder('Justificativa da comissão…')).toBeVisible();

    await painel(page)
      .getByPlaceholder('Justificativa da comissão…')
      .fill('Professor concordou com o horário.');
    await painel(page).getByRole('button', { name: 'Confirmar aceite' }).click();

    await expect(painel(page)).toContainText('Nenhum conflito nesta turma.');
    await page.reload();
    await escolherNaBusca(page, page.getByRole('combobox', { name: 'Curso' }), CURSO);
    await expect(cartao(page, QUARTA, CODIGO_A)).toBeVisible();
    await expect(painel(page)).toContainText('Nenhum conflito nesta turma.');
  });

  test('define a sala de uma aula', async ({ page }) => {
    await abrirPlanejamento(page);
    const dialogo = page.getByRole('dialog');

    await cartao(page, SEGUNDA, CODIGO_A).getByRole('button', { name: 'Definir sala' }).click();
    await expect(dialogo.getByRole('heading', { name: 'Sala da aula' })).toBeVisible();
    await escolherNaBusca(page, dialogo.getByRole('combobox', { name: 'Busque a sala' }), SALA);
    await dialogo.getByRole('button', { name: 'Definir' }).click();

    await expect(cartao(page, SEGUNDA, CODIGO_A)).toContainText(SALA);
  });

  test('publica a grade do período', async ({ page }) => {
    await abrirPlanejamento(page);

    await page.getByRole('button', { name: 'Publicar' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Publicar' }).click();

    await expect(page.getByText(`${CODIGO} publicado`)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Atualizar publicação' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Grade pública' })).toBeVisible();
  });

  test('consulta pública mostra a grade publicada sem login', async ({ page }) => {
    await page.goto(`/publica/${CODIGO}`);
    await expect(page.getByRole('heading', { name: 'Grade horária pública' })).toBeVisible();

    const tabela = page.locator('app-grade-tabela');
    await expect(tabela).toContainText(CODIGO_A);
    await expect(tabela).toContainText(CODIGO_B);
    await expect(tabela).toContainText(SALA);
    await expect(tabela.getByRole('button')).toHaveCount(0);

    await page.getByRole('button', { name: 'Por professor' }).click();
    await expect(page.getByText(PROFESSOR).first()).toBeVisible();
    await expect(tabela).toContainText(CODIGO_A);
  });

  test('alteração posterior só chega à consulta pública com nova publicação', async ({ page }) => {
    await abrirPlanejamento(page);
    await cartao(page, SEGUNDA, CODIGO_A).getByRole('button', { name: 'Remover alocação' }).click();
    await expect(cartao(page, SEGUNDA, CODIGO_A)).toHaveCount(0);
    await expect(ofertaNoCatalogo(page, DISCIPLINA_A)).toContainText('faltam 1');

    await page.goto(`/publica/${CODIGO}`);
    const publica = page.locator('app-grade-tabela tbody tr').first().locator('td').first();
    await expect(publica).toContainText(CODIGO_A);

    await page.goto('/planejamento');
    await escolherNaBusca(page, page.getByRole('combobox', { name: 'Curso' }), CURSO);
    await page.getByRole('button', { name: 'Atualizar publicação' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Publicar' }).click();
    await expect(page.getByText(`${CODIGO} atualizado`)).toBeVisible();

    await page.goto(`/publica/${CODIGO}`);
    await expect(page.locator('app-grade-tabela')).toContainText(CODIGO_B);
    await expect(publica).not.toContainText(CODIGO_A);
  });

  test('exporta a grade publicada em PDF', async ({ page }) => {
    await page.goto(`/publica/${CODIGO}`);
    await expect(page.locator('app-grade-tabela')).toContainText(CODIGO_B);

    await page.getByRole('button', { name: 'Exportar PDF' }).click();
    const dialogo = page.getByRole('dialog');
    await dialogo.getByRole('button', { name: 'Todas as turmas' }).click();
    const download = page.waitForEvent('download');
    await dialogo.getByRole('button', { name: 'Baixar PDF' }).click();

    expect((await download).suggestedFilename()).toMatch(/\.pdf$/);
  });

  test('limpa a grade e gera o rascunho inicial', async ({ page }) => {
    await abrirPlanejamento(page);

    await page.getByRole('button', { name: 'Limpar grade' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Limpar' }).click();
    await expect(page.getByText('Grade limpa')).toBeVisible();
    await expect(page.locator('app-aula-cartao')).toHaveCount(0);
    await expect(ofertaNoCatalogo(page, DISCIPLINA_A)).toContainText('faltam 2');
    await expect(ofertaNoCatalogo(page, DISCIPLINA_B)).toContainText('faltam 2');

    await page.getByRole('button', { name: 'Gerar rascunho inicial' }).click();
    await expect(page.getByText('Rascunho inicial gerado')).toBeVisible();
    await expect(page.getByText('Todas as ofertas já estão na grade.')).toBeVisible();
    await expect(page.locator('app-aula-cartao')).toHaveCount(4);
    await expect(cartao(page, QUARTA, CODIGO_A)).toHaveCount(0);
    await expect(cartao(page, QUARTA, CODIGO_B)).toHaveCount(0);
  });
});
