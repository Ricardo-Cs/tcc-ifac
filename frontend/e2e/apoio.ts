import {
  APIRequestContext,
  Locator,
  Page,
  expect,
  request,
  test as base,
} from '@playwright/test';

const API_DO_FRONT = 'http://localhost:3000';

export const API_URL = process.env['E2E_API_URL'] ?? API_DO_FRONT;
export const email = process.env['E2E_EMAIL'];
export const senha = process.env['E2E_SENHA'];
export const semCredenciais = !email || !senha;
export const avisoCredenciais = 'defina E2E_EMAIL e E2E_SENHA';

export const test = base.extend<{ apiRedirecionada: void }>({
  apiRedirecionada: [
    async ({ page }, use) => {
      if (API_URL !== API_DO_FRONT) {
        await page.route(`${API_DO_FRONT}/**`, (rota) =>
          rota.continue({ url: rota.request().url().replace(API_DO_FRONT, API_URL) }),
        );
      }
      await use();
    },
    { auto: true },
  ],
});

export { expect };

export interface SessaoApi {
  token: string;
  usuario: unknown;
  api: APIRequestContext;
}

export async function abrirApi(credenciais?: { email: string; senha: string }): Promise<SessaoApi> {
  const dados = credenciais ?? { email: email!, senha: senha! };
  const anonima = await request.newContext({ baseURL: API_URL });
  const resposta = await anonima.post('/auth/login', { data: dados });
  expect(resposta.ok(), `login na API como ${dados.email}`).toBeTruthy();
  const { token, usuario } = await resposta.json();
  await anonima.dispose();
  const api = await request.newContext({
    baseURL: API_URL,
    extraHTTPHeaders: { Authorization: `Bearer ${token}` },
  });
  return { token, usuario, api };
}

export async function entrarComo(page: Page, sessao: SessaoApi): Promise<void> {
  await page.addInitScript(
    ([token, usuario]) => {
      localStorage.setItem('sighora:token', token);
      localStorage.setItem('sighora:usuario', usuario);
    },
    [sessao.token, JSON.stringify(sessao.usuario)],
  );
}

export async function listar<T>(api: APIRequestContext, rota: string): Promise<T[]> {
  const resposta = await api.get(rota);
  expect(resposta.ok(), `GET ${rota}`).toBeTruthy();
  return resposta.json();
}

export async function criar<T>(api: APIRequestContext, rota: string, dados: object): Promise<T> {
  const resposta = await api.post(rota, { data: dados });
  expect(resposta.ok(), `POST ${rota}: ${await resposta.text()}`).toBeTruthy();
  return resposta.json();
}

export async function apagar(api: APIRequestContext, rota: string): Promise<void> {
  const resposta = await api.delete(rota);
  expect([200, 204, 404], `DELETE ${rota}: ${await resposta.text()}`).toContain(resposta.status());
}

export async function arrastar(page: Page, origem: Locator, destino: Locator): Promise<void> {
  await origem.scrollIntoViewIfNeeded();
  const de = await origem.boundingBox();
  const para = await destino.boundingBox();
  if (!de || !para) throw new Error('origem ou destino do arraste fora da tela');
  const x = de.x + de.width / 2;
  const y = de.y + de.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 8, y + 8, { steps: 4 });
  await page.mouse.move(para.x + para.width / 2, para.y + para.height / 2, { steps: 12 });
  await page.mouse.up();
}

export async function escolherNaBusca(page: Page, campo: Locator, texto: string): Promise<void> {
  await campo.click();
  await campo.fill(texto);
  await page.locator('hlm-combobox-item', { hasText: texto }).first().click();
}
