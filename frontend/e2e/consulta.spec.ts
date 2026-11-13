import {
  SessaoApi,
  abrirApi,
  apagar,
  avisoCredenciais,
  criar,
  expect,
  listar,
  semCredenciais,
  test,
} from './apoio';

const EMAIL_CONSULTA = 'consulta.e2e@ifac.edu.br';
const SENHA_PROVISORIA = 'senha123';
const SENHA_NOVA = 'consulta-e2e-456';

async function removerResiduos(sessao: SessaoApi): Promise<void> {
  const usuarios = await listar<{ id: string; email: string }>(sessao.api, '/usuarios');
  for (const usuario of usuarios.filter((u) => u.email === EMAIL_CONSULTA)) {
    await apagar(sessao.api, `/usuarios/${usuario.id}`);
  }
}

test.describe('papel Consulta', () => {
  test.skip(semCredenciais, avisoCredenciais);
  test.describe.configure({ mode: 'serial' });

  let admin: SessaoApi;

  test.beforeAll(async () => {
    admin = await abrirApi();
    await removerResiduos(admin);
    await criar(admin.api, '/usuarios', {
      nome: 'Consulta E2E',
      email: EMAIL_CONSULTA,
      papel: 'CONSULTA',
    });
  });

  test.afterAll(async () => {
    if (!admin) return;
    await removerResiduos(admin);
    await admin.api.dispose();
  });

  test('troca a senha provisória e fica restrito à consulta', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('E-mail').fill(EMAIL_CONSULTA);
    await page.getByLabel('Senha', { exact: true }).fill(SENHA_PROVISORIA);
    await page.getByRole('button', { name: 'Entrar' }).click();

    await expect(page).toHaveURL(/\/trocar-senha$/);
    await expect(page.getByRole('heading', { name: 'Troque sua senha' })).toBeVisible();

    await page.goto('/horarios-professor');
    await expect(page).toHaveURL(/\/trocar-senha$/);

    await page.getByLabel('Senha atual').fill(SENHA_PROVISORIA);
    await page.getByLabel('Nova senha', { exact: true }).fill(SENHA_NOVA);
    await page.getByLabel('Confirmar nova senha').fill(SENHA_NOVA);
    await page.getByRole('button', { name: 'Trocar senha' }).click();

    await expect(page).toHaveURL(/\/horarios-professor$/);
    await expect(page.getByRole('heading', { name: 'Grade por professor' })).toBeVisible();

    const menu = page.getByRole('navigation');
    await expect(menu.getByRole('link', { name: 'Grade por professor' })).toBeVisible();
    await expect(menu.getByRole('link', { name: 'Grade por sala' })).toBeVisible();
    await expect(menu.getByRole('link', { name: 'Configurações' })).toBeVisible();
    for (const oculto of [
      'Períodos letivos',
      'Cursos',
      'Professores',
      'Salas',
      'Ofertas',
      'Disponibilidades',
      'Planejamento de Horários',
      'Usuários',
    ]) {
      await expect(menu.getByRole('link', { name: oculto })).toHaveCount(0);
    }

    for (const rota of ['/planejamento', '/cursos', '/ofertas', '/usuarios']) {
      await page.goto(rota);
      await expect(page).toHaveURL(/\/horarios-professor$/);
    }

    await page.getByRole('link', { name: 'Grade por sala' }).click();
    await expect(page).toHaveURL(/\/horarios-sala$/);
    await expect(page.getByRole('heading', { name: 'Grade por sala' })).toBeVisible();
  });

  test('a API recusa escrita do papel Consulta', async () => {
    const consulta = await abrirApi({ email: EMAIL_CONSULTA, senha: SENHA_NOVA });
    const leitura = await consulta.api.get('/cursos');
    const escrita = await consulta.api.post('/salas', {
      data: { nome: 'Sala indevida E2E', tipo: 'COMUM' },
    });
    await consulta.api.dispose();
    expect(leitura.status()).toBe(200);
    expect(escrita.status()).toBe(403);
  });
});
