import { expect, test } from '@playwright/test';

test.describe('acesso sem sessão', () => {
  test('rota protegida redireciona para o login', async ({ page }) => {
    await page.goto('/planejamento');
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole('heading', { name: 'Bem-vindo(a)!' })).toBeVisible();
  });

  test('login exige e-mail e senha', async ({ page }) => {
    await page.goto('/login');
    await page.getByRole('button', { name: 'Entrar' }).click();
    await expect(page.getByText('Informe o e-mail.')).toBeVisible();
    await expect(page.getByText('Informe a senha.')).toBeVisible();
  });

  test('login rejeita e-mail em formato inválido', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('E-mail').fill('sem-arroba');
    await page.getByLabel('Senha', { exact: true }).fill('qualquer');
    await page.getByRole('button', { name: 'Entrar' }).click();
    await expect(page.getByText('Informe um e-mail válido.')).toBeVisible();
  });

  test('botão do olho alterna a visibilidade da senha', async ({ page }) => {
    await page.goto('/login');
    const campo = page.getByLabel('Senha', { exact: true });
    await expect(campo).toHaveAttribute('type', 'password');
    await page.getByRole('button', { name: 'Mostrar senha' }).click();
    await expect(campo).toHaveAttribute('type', 'text');
  });

  test('grade pública não exige login', async ({ page }) => {
    await page.goto('/publica');
    await expect(page).toHaveURL(/\/publica$/);
  });
});
