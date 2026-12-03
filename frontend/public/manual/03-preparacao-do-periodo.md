# 3. Preparação do período

**Quem pode usar:** Administrador e comissão de horários. O horário de funcionamento é exclusivo do Administrador.

Antes de montar a grade, o sistema precisa conhecer os horários das aulas, o período letivo e os cadastros básicos. Cursos, turmas, disciplinas, salas e professores valem para todos os períodos: cadastre uma vez e reaproveite.

Ordem sugerida:

1. Horário de funcionamento (Administrador, só quando os horários mudarem).
2. Período letivo, marcado como corrente.
3. Cursos.
4. Turmas e disciplinas.
5. Salas.
6. Professores.

Depois disso vêm as ofertas e as restrições, no [capítulo 4](04-ofertas-e-restricoes.md).

## Como funcionam as telas de cadastro

Todas as telas de cadastro seguem o mesmo modelo.

![Tela Cursos, com o campo de busca, os filtros, o botão Adicionar e a lista de cursos](imagens/03-cursos.png)

- **Busca:** digite parte do texto para filtrar a lista.
- **Filtros:** escolha um valor na lista ao lado da busca. Para tirar os filtros, clique em **Limpar**.
- **Adicionar:** abre o formulário de um novo registro. Clique em **Salvar** para gravar ou em **Cancelar** para desistir.
- **Editar** (ícone de lápis): abre o formulário do registro.
- **Remover** (ícone de lixeira): pede confirmação antes de apagar. A remoção não pode ser desfeita.
- **Páginas:** quando a lista é longa, use os números e as setas no rodapé.

Nos campos com busca (como Curso ou Professor), digite parte do nome e **clique no item da lista**. Só digitar o texto não seleciona o registro.

Se faltar algum dado obrigatório, o formulário mostra uma mensagem em vermelho e não salva.

## Horário de funcionamento (Administrador)

**Quem pode usar:** somente o Administrador.

Esta tela define os horários das aulas de cada turno (Manhã, Tarde e Noite). Esses horários formam as linhas da grade e valem para todos os dias da semana e todos os períodos letivos.

![Tela Horário de funcionamento, com as aulas dos turnos Manhã, Tarde e Noite](imagens/03-horario-de-funcionamento.png)

Para alterar um turno:

1. No menu, clique em **Horário de funcionamento**.
2. No quadro do turno, ajuste o início e o fim de cada aula.
3. Para incluir uma aula no fim do turno, clique em **Adicionar aula**. Para tirar a última aula, clique no **X** ao lado dela.
4. Clique em **Salvar** no quadro do turno. Para desfazer as mudanças ainda não salvas, clique em **Descartar**.

Cuidados:

- O início de cada aula precisa ser antes do fim, e uma aula não pode começar antes do fim da anterior.
- O turno precisa ter pelo menos uma aula.
- O sistema recusa a remoção de uma aula do turno se houver aula da grade ou restrição de professor nesse horário. Retire primeiro as aulas e as restrições.
- Mudar o início ou o fim de uma aula é permitido. Os conflitos passam a usar o novo horário.

## Período letivo e período corrente

O período letivo é identificado por ano e semestre, por exemplo `2026.2`.

**Período corrente** é o período de trabalho do sistema. Só um período é corrente por vez, e **só o período corrente pode ter a grade editada**. Os outros períodos podem ser consultados, mas aparecem como **Somente leitura**.

![Tela Períodos letivos, com o período 2026.2 marcado como corrente](imagens/03-periodos.png)

### Cadastrar um período

1. No menu, clique em **Períodos letivos** e depois em **Adicionar**.
2. Preencha **Ano** e **Semestre** (1 ou 2).
3. Preencha **Data de início** e **Data de fim** no formato dd/mm/aaaa. A data de fim não pode ser anterior à de início.
4. Se quiser, preencha **Descrição**, por exemplo "Segundo semestre de 2026".
5. Em **Status**, escolha **Rascunho** para um período em preparação.
6. Marque **Período corrente do sistema** se este for o período de trabalho.
7. Clique em **Salvar**.

![Formulário Editar período, com ano, semestre, datas, descrição, status e a opção Período corrente do sistema](imagens/03-periodo-formulario.png)

Ao marcar outro período como corrente, ele passa a ser o padrão do seletor no cabeçalho e o único com a grade editável.

### Status do período

| Status | Significado |
| --- | --- |
| Rascunho | Período em preparação. |
| Validado | Opção disponível no formulário. Nesta versão, não muda o funcionamento do sistema. |
| Publicado | A grade foi publicada. Veja o [capítulo 7](07-publicacao-e-consulta.md). |

> Escolher **Publicado** no formulário publica a grade, do mesmo jeito que o botão **Publicar**. Se houver conflito forte, o sistema recusa.

### Remover um período

O período corrente não pode ser removido. Marque outro período como corrente antes.

## Cursos

1. No menu, clique em **Cursos** e depois em **Adicionar**.
2. Preencha **Nome** (por exemplo, Sistemas para Internet) e **Sigla** (por exemplo, SI).
3. Em **Turno padrão**, escolha **Manhã**, **Tarde** ou **Noite**.
4. Em **Modalidade**, escolha **Superior**, **Técnico Integrado** ou **Técnico Subsequente**.
5. Clique em **Salvar**.

A modalidade define o regime das ofertas do curso: **anual** no Técnico Integrado e **semestral** no Superior e no Técnico Subsequente. O turno padrão define quais turnos aparecem na grade do curso e o tamanho da aula usado na [sugestão de aulas semanais](04-ofertas-e-restricoes.md#sugestão-de-aulas-semanais).

## Turmas

1. No menu, clique em **Turmas** e depois em **Adicionar**.
2. Em **Curso**, busque e selecione o curso.
3. Preencha **Nome** (por exemplo, SI 2024.1) e **Semestre de ingresso** (por exemplo, 2024.1).
4. Se quiser, preencha **Alunos** com a quantidade de alunos.
5. Clique em **Salvar**.

## Disciplinas

1. No menu, clique em **Disciplinas** e depois em **Adicionar**.
2. Em **Curso**, busque e selecione o curso.
3. Preencha **Código** e **Carga (h)**. A carga é em horas de 60 minutos.
4. Se quiser, preencha **Fase da matriz**, por exemplo 2 para o segundo período do curso.
5. Preencha **Nome**.
6. Em **Tipo de sala exigido**, escolha **Laboratório**, **Auditório**, **Quadra** ou **Comum**, ou deixe **Qualquer sala (comum)**.
7. Clique em **Salvar**.

O tipo de sala exigido limita as salas que aparecem para a disciplina: o sistema mostra as salas desse tipo e as salas comuns.

A fase da matriz não é o período letivo: "2º período do curso" e "2026.2" são coisas diferentes.

## Salas

1. No menu, clique em **Salas** e depois em **Adicionar**.
2. Preencha **Nome**, por exemplo Laboratório 1.
3. Em **Tipo**, escolha **Comum**, **Laboratório**, **Auditório** ou **Quadra**.
4. Se quiser, preencha **Capacidade**.
5. Clique em **Salvar**.

O sistema não compara a capacidade da sala com a quantidade de alunos da turma. Essa conferência é da comissão.

## Professores

A lista de professores mostra o regime e a **Carga atual** de cada um, calculada a partir das aulas já colocadas na grade do período corrente. Veja o [capítulo 8](08-acompanhamento.md#carga-horária-letiva-do-professor).

![Tela Professores, com os botões Importar e Adicionar e a lista com regime, carga atual e status](imagens/03-professores.png)

### Cadastrar um professor

1. No menu, clique em **Professores** e depois em **Adicionar**.
2. Preencha **Nome** e **Identificador** (SIAPE ou matrícula do SUAP).
3. Se quiser, escolha o **Regime**: G1, G2, G3 (20h), G3 (40h), G2.1, G2.2 ou G2.3.
4. Se quiser, preencha **E-mail** e **Titulação**.
5. Clique em **Salvar**.

O identificador é único: dois professores não podem ter o mesmo.

### Importar professores de uma planilha

Use a importação para cadastrar ou atualizar vários professores de uma vez, a partir de um arquivo CSV ou XLSX.

**Como preparar o arquivo:**

- A primeira linha deve ter os nomes das colunas. Maiúsculas, acentos e espaços nos nomes das colunas são ignorados. Colunas que o sistema não conhece são descartadas.
- No CSV, use codificação UTF-8 e separe as colunas por vírgula ou ponto e vírgula.
- No XLSX, o sistema lê só a primeira aba.
- O arquivo pode ter até 5 MB.

| Coluna | Obrigatória | Valores aceitos |
| --- | --- | --- |
| `identificador` | Sim | Até 50 caracteres. Também aceita os nomes `siape` e `matricula`. |
| `nome` | Para professor novo | Texto livre. |
| `email` | Não | Texto livre. |
| `titulacao` | Não | Texto livre. |
| `grupoRegime` | Não | `G1`, `G2`, `G3_20H`, `G3_40H`, `G2_1`, `G2_2`, `G2_3`. |
| `ajusteCargaHoras` | Não | Número inteiro. |
| `ajusteCargaMotivo` | Não | Texto livre. |
| `ativo` | Não | `sim`/`não`, `true`/`false` ou `1`/`0`. |

Exemplo de CSV, com dados fictícios:

```csv
identificador;nome;titulacao;grupoRegime
EXEMPLO01;Ana Exemplo;Mestrado;G1
EXEMPLO02;Bruno Exemplo;Doutorado;G3_40H
```

**Passo a passo:**

1. Em **Professores**, clique em **Importar**.
2. Clique em **Selecionar arquivo** e escolha a planilha.
3. Confira a pré-visualização. Ela mostra quantas linhas serão criadas, quantas serão atualizadas e quais têm erro, com o motivo.
4. Se houver erro, corrija a planilha e selecione o arquivo de novo.
5. Clique em **Importar** para gravar.

![Janela Importar professores, com a tabela de colunas aceitas e a pré-visualização: duas linhas a criar, uma a atualizar e uma com erro](imagens/03-importar-professores.png)

Como o sistema decide:

- Identificador que ainda não existe: **cria** um professor. Nesse caso, a coluna `nome` é obrigatória.
- Identificador que já existe: **atualiza** o cadastro desse professor.

A pré-visualização não grava nada. Ao clicar em **Importar**, as linhas válidas são gravadas mesmo que outras tenham erro. Se tudo der certo, a janela fecha. Se alguma linha falhar, a janela mostra o resultado e o motivo de cada erro: corrija essas linhas e importe de novo.

---

Anterior: [2. Papéis e acesso](02-papeis-e-acesso.md) · Próximo: [4. Ofertas e restrições](04-ofertas-e-restricoes.md) · [Índice](README.md)
