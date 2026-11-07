import { expect, test } from '@playwright/test';

const email = process.env['E2E_EMAIL'];
const senha = process.env['E2E_SENHA'];

test.describe('login com o backend', () => {
  test('credencial errada mostra erro e permanece no login', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('E-mail').fill('inexistente@ifac.edu.br');
    await page.getByLabel('Senha', { exact: true }).fill('senha-errada');
    await page.getByRole('button', { name: 'Entrar' }).click();
    await expect(page.getByText('Não foi possível entrar')).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
  });

  test.describe('com credenciais válidas', () => {
    test.skip(!email || !senha, 'defina E2E_EMAIL e E2E_SENHA');

    test.beforeEach(async ({ page }) => {
      await page.goto('/login');
      await page.getByLabel('E-mail').fill(email!);
      await page.getByLabel('Senha', { exact: true }).fill(senha!);
      await page.getByRole('button', { name: 'Entrar' }).click();
    });

    test('entra e abre o planejamento de horários', async ({ page }) => {
      await expect(page).toHaveURL(/\/planejamento$/);
      await expect(
        page.getByRole('heading', { name: 'Planejamento de Horários' }),
      ).toBeVisible();
    });

    test('sessão sobrevive a recarregar a página', async ({ page }) => {
      await expect(page).toHaveURL(/\/planejamento$/);
      await page.reload();
      await expect(page).toHaveURL(/\/planejamento$/);
    });

    test('sair encerra a sessão e volta ao login', async ({ page }) => {
      await expect(page).toHaveURL(/\/planejamento$/);
      await page.getByRole('button', { name: 'Sair do sistema' }).click();
      await page.getByRole('button', { name: 'Sair', exact: true }).click();
      await expect(page).toHaveURL(/\/login$/);
      await page.goto('/planejamento');
      await expect(page).toHaveURL(/\/login$/);
    });
  });
});
