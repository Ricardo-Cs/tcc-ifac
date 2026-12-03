import type { Tokens } from 'marked';

export const ARQUIVO_INDICE = 'README.md';
export const SLUG_INDICE = slugArquivo(ARQUIVO_INDICE);

export interface Capitulo {
  arquivo: string;
  slug: string;
  titulo: string;
}

export interface DestinosMarkdown {
  link(arquivo: string | null, ancora: string | null): string;
  imagem(caminho: string): string;
  idTitulo(slug: string): string;
}

const LINK_INTERNO = /^(?:([\w-]+)\.md)?(?:#(.*))?$/;
const LINK_DE_CAPITULO = /\[([^\]]+)\]\((\d{2}-[\w-]+\.md)\)/g;
const RODAPE_DE_NAVEGACAO = /\n---\n(?:(?!\n---\n)[\s\S])*\[Índice\]\(README\.md\)[^\n]*\s*$/;

export function slugArquivo(arquivo: string): string {
  return arquivo.replace(/\.md$/, '');
}

export function slugTitulo(texto: string): string {
  return texto
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}_\s-]/gu, '')
    .replace(/\s/g, '-');
}

export function capitulosDoIndice(indice: string): Capitulo[] {
  const vistos = new Set<string>();
  const capitulos: Capitulo[] = [];
  for (const [, titulo, arquivo] of indice.matchAll(LINK_DE_CAPITULO)) {
    if (vistos.has(arquivo)) continue;
    vistos.add(arquivo);
    capitulos.push({ arquivo, slug: slugArquivo(arquivo), titulo });
  }
  return capitulos;
}

export function semRodapeDeNavegacao(markdown: string): string {
  return markdown.replace(RODAPE_DE_NAVEGACAO, '\n');
}

function escapar(texto: string): string {
  return texto
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export async function converterMarkdown(
  markdown: string,
  destinos: DestinosMarkdown,
): Promise<string> {
  const { Marked } = await import('marked');
  const marked = new Marked({ gfm: true });
  marked.use({
    renderer: {
      heading(
        this: { parser: { parseInline(t: Tokens.Generic[]): string } },
        token: Tokens.Heading,
      ) {
        const id = destinos.idTitulo(slugTitulo(token.text.replace(/[`*]/g, '')));
        return `<h${token.depth} id="${escapar(id)}">${this.parser.parseInline(token.tokens)}</h${token.depth}>\n`;
      },
      link(this: { parser: { parseInline(t: Tokens.Generic[]): string } }, token: Tokens.Link) {
        const texto = this.parser.parseInline(token.tokens);
        const interno = LINK_INTERNO.exec(token.href);
        if (interno && !/^[a-z]+:/i.test(token.href)) {
          const [, arquivo, ancora] = interno;
          const destino = destinos.link(arquivo ?? null, ancora ?? null);
          return `<a href="${escapar(destino)}">${texto}</a>`;
        }
        return `<a href="${escapar(token.href)}" target="_blank" rel="noopener">${texto}</a>`;
      },
      image(token: Tokens.Image) {
        return `<img src="${escapar(destinos.imagem(token.href))}" alt="${escapar(token.text)}" loading="lazy" />`;
      },
    },
  });
  return marked.parse(markdown, { async: false });
}
