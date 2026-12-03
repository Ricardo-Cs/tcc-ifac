import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { dirname, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ARQUIVO_INDICE,
  SLUG_INDICE,
  capitulosDoIndice,
  converterMarkdown,
  semRodapeDeNavegacao,
} from '../src/app/features/manual/markdown.ts';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PASTA = resolve(RAIZ, 'public/manual');
const SAIDA = resolve(PASTA, 'manual-do-usuario.pdf');
const ESCALA_DOS_PRINTS = 2;

const TIPOS: Record<string, string> = {
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};

function dataUri(caminho: string): string {
  const tipo = TIPOS[extname(caminho)] ?? 'application/octet-stream';
  return `data:${tipo};base64,${readFileSync(caminho).toString('base64')}`;
}

function ler(arquivo: string): string {
  return readFileSync(resolve(PASTA, arquivo), 'utf8');
}

async function secao(slug: string, arquivo: string): Promise<string> {
  const html = await converterMarkdown(semRodapeDeNavegacao(ler(arquivo)), {
    link: (destino, ancora) => {
      const alvo = destino ?? slug;
      return ancora ? `#${alvo}--${ancora}` : `#${alvo}`;
    },
    imagem: (caminho) => dataUri(resolve(PASTA, caminho)),
    idTitulo: (id) => `${slug}--${id}`,
  });
  return `<section id="${slug}" class="manual-conteudo">${html}</section>`;
}

const capitulos = capitulosDoIndice(ler(ARQUIVO_INDICE));
const secoes = [await secao(SLUG_INDICE, ARQUIVO_INDICE)];
for (const c of capitulos) secoes.push(await secao(c.slug, c.arquivo));

const geradoEm = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long' }).format(new Date());

const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<title>Manual do usuário do SIGHORA</title>
<style>
@font-face {
  font-family: 'Nunito Variable';
  font-weight: 200 1000;
  src: url('${dataUri(resolve(RAIZ, 'public/fonts/Nunito-Variable.woff2'))}') format('woff2');
}
@font-face {
  font-family: 'Nunito Variable';
  font-style: italic;
  font-weight: 200 1000;
  src: url('${dataUri(resolve(RAIZ, 'public/fonts/Nunito-Variable-Italic.woff2'))}') format('woff2');
}
:root {
  --foreground: #18181b;
  --primary: #2d3b87;
  --muted: #f4f4f5;
  --border: #e4e4e7;
}
@page {
  size: A4;
  margin: 18mm 16mm 20mm;
}
html {
  font-family: 'Nunito Variable', sans-serif;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
body {
  margin: 0;
}
.capa {
  display: flex;
  flex-direction: column;
  justify-content: center;
  height: 240mm;
  break-after: page;
}
.capa img {
  width: 70mm;
  margin-bottom: 18mm;
}
.capa h1 {
  margin: 0 0 4mm;
  font-size: 30pt;
  line-height: 1.15;
}
.capa p {
  margin: 0;
  color: #52525b;
  font-size: 13pt;
}
section + section {
  break-before: page;
}
${readFileSync(resolve(RAIZ, 'src/app/features/manual/manual.css'), 'utf8')}
.manual-conteudo {
  max-width: none;
  font-size: 10.5pt;
}
.manual-conteudo :is(h1, h2, h3) {
  break-after: avoid;
}
.manual-conteudo :is(img, tr, blockquote) {
  break-inside: avoid;
}
.manual-conteudo table {
  display: table;
  width: 100%;
}
</style>
</head>
<body>
<div class="capa">
  <img src="${dataUri(resolve(RAIZ, 'public/Logo.svg'))}" alt="SIGHORA" />
  <h1>Manual do usuário</h1>
  <p>Sistema de apoio à montagem da grade horária do Ifac</p>
  <p>Versão de ${geradoEm}</p>
</div>
${secoes.join('\n')}
</body>
</html>`;

const navegador = await chromium.launch();
try {
  const pagina = await navegador.newPage();
  await pagina.setContent(html, { waitUntil: 'load' });
  await pagina.evaluate(async (escala) => {
    await document.fonts.ready;
    for (const imagem of Array.from(document.querySelectorAll<HTMLImageElement>('section img'))) {
      imagem.style.width = `${imagem.naturalWidth / escala}px`;
    }
  }, ESCALA_DOS_PRINTS);
  await pagina.pdf({
    path: SAIDA,
    format: 'A4',
    printBackground: true,
    preferCSSPageSize: true,
    displayHeaderFooter: true,
    headerTemplate: '<span></span>',
    footerTemplate: `<div style="width:100%;padding:0 16mm;font-size:8pt;color:#71717a;display:flex;justify-content:space-between;font-family:sans-serif">
      <span>SIGHORA · Manual do usuário</span>
      <span><span class="pageNumber"></span> de <span class="totalPages"></span></span>
    </div>`,
  });
  console.log(`PDF gerado em ${SAIDA}`);
} finally {
  await navegador.close();
}
