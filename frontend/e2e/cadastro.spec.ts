import {
  SessaoApi,
  abrirApi,
  apagar,
  avisoCredenciais,
  entrarComo,
  expect,
  listar,
  semCredenciais,
  test,
} from './apoio';

const PREFIXO = 'Laboratório E2E';

async function removerResiduos(sessao: SessaoApi): Promise<void> {
  const salas = await listar<{ id: string; nome: string }>(sessao.api, '/salas');
  for (const sala of salas.filter((s) => s.nome.startsWith(PREFIXO))) {
    await apagar(sessao.api, `/salas/${sala.id}`);
  }
}

test.describe('cadastro de salas', () => {
  test.skip(semCredenciais, avisoCredenciais);

  let sessao: SessaoApi;

  test.beforeAll(async () => {
    sessao = await abrirApi();
    await removerResiduos(sessao);
  });

  test.afterAll(async () => {
    if (!sessao) return;
    await removerResiduos(sessao);
    await sessao.api.dispose();
  });

  test('cadastra, edita e remove uma sala', async ({ page }) => {
    const nome = `${PREFIXO} ${Date.now()}`;
    const dialogo = page.getByRole('dialog');
    const linha = page.locator('tbody tr', {
      has: page.getByRole('cell', { name: nome, exact: true }),
    });

    await entrarComo(page, sessao);
    await page.goto('/salas');
    await expect(page.getByRole('heading', { name: 'Salas' })).toBeVisible();

    await page.getByRole('button', { name: 'Adicionar' }).click();
    await expect(dialogo.getByRole('heading', { name: 'Nova sala' })).toBeVisible();
    await dialogo.getByRole('button', { name: 'Salvar' }).click();
    await expect(dialogo.getByText('Nome e tipo são obrigatórios.')).toBeVisible();

    await dialogo.getByLabel('Nome').fill(nome);
    await dialogo.locator('hlm-select-trigger').click();
    await page.locator('hlm-select-item', { hasText: 'Laboratório' }).click();
    await dialogo.getByLabel('Capacidade').fill('30');
    await dialogo.getByRole('button', { name: 'Salvar' }).click();
    await expect(page.getByText(`${nome} cadastrada`)).toBeVisible();

    await page.getByPlaceholder('Buscar por nome…').fill(nome);
    await expect(linha).toHaveCount(1);
    await expect(linha).toContainText('Laboratório');
    await expect(linha).toContainText('30');

    await linha.getByTitle('Editar').click();
    await expect(dialogo.getByRole('heading', { name: 'Editar sala' })).toBeVisible();
    await dialogo.getByLabel('Capacidade').fill('45');
    await dialogo.getByRole('button', { name: 'Salvar' }).click();
    await expect(page.getByText(`${nome} atualizada`)).toBeVisible();
    await expect(linha).toContainText('45');

    await page.reload();
    await page.getByPlaceholder('Buscar por nome…').fill(nome);
    await expect(linha).toContainText('45');

    await linha.getByTitle('Remover').click();
    await expect(dialogo.getByRole('heading', { name: 'Remover sala' })).toBeVisible();
    await dialogo.getByRole('button', { name: 'Remover' }).click();
    await expect(page.getByText(`${nome} removida`)).toBeVisible();
    await expect(linha).toHaveCount(0);
  });
});
