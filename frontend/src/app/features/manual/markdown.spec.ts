import {
  capitulosDoIndice,
  converterMarkdown,
  semRodapeDeNavegacao,
  slugTitulo,
  type DestinosMarkdown,
} from './markdown';

const destinos: DestinosMarkdown = {
  link: (arquivo, ancora) => `/ajuda/${arquivo ?? 'aqui'}${ancora ? `#${ancora}` : ''}`,
  imagem: (caminho) => `/manual/${caminho}`,
  idTitulo: (id) => id,
};

describe('slugTitulo', () => {
  it('segue o padrão de âncoras do GitHub', () => {
    expect(slugTitulo('Período letivo e período corrente')).toBe(
      'período-letivo-e-período-corrente',
    );
    expect(slugTitulo('Horário de funcionamento (Administrador)')).toBe(
      'horário-de-funcionamento-administrador',
    );
    expect(slugTitulo('"Esta aula foi alterada por outra pessoa"')).toBe(
      'esta-aula-foi-alterada-por-outra-pessoa',
    );
  });
});

describe('capitulosDoIndice', () => {
  it('lista os capítulos na ordem do índice, sem repetir', () => {
    const indice =
      '1. [Introdução](01-introducao.md)\n2. [Papéis](02-papeis.md)\n\nVeja [Introdução](01-introducao.md).';
    expect(capitulosDoIndice(indice)).toEqual([
      { arquivo: '01-introducao.md', slug: '01-introducao', titulo: 'Introdução' },
      { arquivo: '02-papeis.md', slug: '02-papeis', titulo: 'Papéis' },
    ]);
  });
});

describe('semRodapeDeNavegacao', () => {
  it('remove só o rodapé final com o link do índice', () => {
    const md = '# T\n\nTexto.\n\n---\n\nAnterior: [A](a.md) · [Índice](README.md)\n';
    expect(semRodapeDeNavegacao(md)).toBe('# T\n\nTexto.\n\n');
  });

  it('mantém o texto sem rodapé', () => {
    expect(semRodapeDeNavegacao('# T\n\nTexto.\n')).toBe('# T\n\nTexto.\n');
  });
});

describe('converterMarkdown', () => {
  it('dá id aos títulos e reescreve links internos e imagens', async () => {
    const html = await converterMarkdown(
      '## Publicar a grade\n\nVeja [o capítulo 6](06-conflitos.md#aceite) e [abaixo](#publicar-a-grade).\n\n![Tela](imagens/x.png)',
      destinos,
    );
    expect(html).toContain('<h2 id="publicar-a-grade">Publicar a grade</h2>');
    expect(html).toContain('<a href="/ajuda/06-conflitos#aceite">o capítulo 6</a>');
    expect(html).toContain('<a href="/ajuda/aqui#publicar-a-grade">abaixo</a>');
    expect(html).toContain('<img src="/manual/imagens/x.png" alt="Tela" loading="lazy" />');
  });

  it('abre links externos em outra aba', async () => {
    const html = await converterMarkdown('[site](https://ifac.edu.br)', destinos);
    expect(html).toContain('<a href="https://ifac.edu.br" target="_blank" rel="noopener">site</a>');
  });

  it('converte tabelas', async () => {
    const html = await converterMarkdown('| A | B |\n| --- | --- |\n| 1 | 2 |', destinos);
    expect(html).toContain('<table>');
    expect(html).toContain('<td>2</td>');
  });
});
