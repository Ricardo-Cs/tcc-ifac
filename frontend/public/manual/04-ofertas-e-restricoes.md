# 4. Ofertas e restrições

**Quem pode usar:** Administrador e comissão de horários.

## Ofertas

Uma **oferta** diz que uma turma terá uma disciplina no período, com quais professores e quantas aulas por semana. Só as disciplinas com oferta aparecem para montar a grade: cadastrar a disciplina, sozinha, não basta.

As ofertas pertencem ao período escolhido no topo da tela **Ofertas**. Só o período corrente aceita mudanças. Nos outros, a tela mostra **Somente leitura — período não é o corrente** e esconde os botões de cadastro.

![Tela Ofertas, com a busca, os filtros Curso e Regime e a lista de ofertas](imagens/04-ofertas.png)

### Cadastrar uma oferta

1. No menu, clique em **Ofertas**. Confira se o período corrente está selecionado.
2. Clique em **Adicionar**.
3. Selecione o **Curso**, depois a **Turma** e depois a **Disciplina**. A lista de disciplinas mostra só as do curso escolhido.
4. Confira o **Regime**. Ele é preenchido sozinho pela modalidade do curso: anual no Técnico Integrado, semestral nos demais.
5. Confira **Aulas por semana**. O sistema preenche com a sugestão explicada abaixo, e você pode mudar.
6. Em **Salas**, se quiser, clique em **Adicionar sala** e escolha uma sala. Repita para cada sala prevista.
7. Em **Professor**, selecione o professor. Para codocência, veja a seção seguinte.
8. Se quiser, preencha **Observações**.
9. Clique em **Salvar**.

![Formulário Nova oferta preenchido: Banco de Dados I para o 2º Período de SI, com sugestão de 4 aulas por semana, duas salas e dois professores em codocência com 60% e 40%](imagens/04-oferta-formulario.png)

O sistema não aceita duas ofertas da mesma disciplina para a mesma turma no mesmo período. Nesse caso, edite a oferta que já existe.

### Sugestão de aulas semanais

Ao escolher a disciplina, o formulário mostra o cálculo da sugestão logo abaixo de **Aulas por semana**, por exemplo:

`66h × 60/50 = 79,2 aulas ÷ 18 semanas = 4,4 por semana`

O cálculo usa:

- a carga horária da disciplina, em horas;
- a duração média das aulas do turno padrão do curso, em minutos (50 no exemplo), tirada do [horário de funcionamento](03-preparacao-do-periodo.md#horário-de-funcionamento-administrador);
- o número de semanas: 18 no regime semestral e 36 no anual.

O resultado é arredondado para o número inteiro mais próximo, com no mínimo 1 aula. No exemplo, 4,4 vira 4.

A sugestão é só uma ajuda. Se você mudar o valor e ele ficar diferente da sugestão, aparece o link **usar** seguido do número sugerido (por exemplo, **usar 4**), que volta ao valor sugerido.

### Codocência e proporções de carga

**Codocência** é quando mais de um professor divide a mesma oferta.

1. No formulário, selecione o primeiro professor.
2. Clique em **Adicionar professor** e selecione o segundo. Repita se houver mais.
3. Ao lado de cada professor, informe a proporção da carga, em porcentagem.
4. Confira o indicador **Soma**: ele precisa mostrar **100% / 100%**.

Com um único professor, a proporção é sempre 100% e o campo não aparece.

As proporções têm dois efeitos:

- **Conflitos:** um conflito de professor é forte quando ele tem 100% da carga em todas as ofertas envolvidas. Se alguma delas tem codocência, o conflito é potencial, porque não é certo que esse professor esteja presente em toda aula. Veja o [capítulo 6](06-conflitos.md).
- **Carga horária:** cada professor recebe, na carga atual, a sua parte da aula. Veja o [capítulo 8](08-acompanhamento.md#carga-horária-letiva-do-professor).

As proporções não definem em que dias ou semanas cada professor dá aula. Essa organização é da comissão.

### Salas previstas

A oferta pode ter nenhuma, uma ou várias salas previstas, por exemplo a sala comum da turma e um laboratório. Só aparecem as salas do tipo exigido pela disciplina e as salas comuns.

O que acontece na grade:

- Quando você arrasta uma aula do catálogo para a grade, ela já recebe uma das salas previstas. O sistema prefere a sala que não é comum (laboratório, auditório ou quadra). Se só houver salas comuns, usa a primeira.
- As outras salas previstas ficam só como referência. A sala de cada aula pode ser trocada na grade. Veja [Trocar a sala](05-montagem-da-grade.md#definir-ou-trocar-a-sala).
- O rascunho inicial deixa as aulas sem sala.

### Editar ou remover uma oferta

- **Editar** (ícone de lápis): altera os dados da oferta. Para reduzir as aulas por semana abaixo do que já está na grade, remova antes as aulas sobrando; senão, o sistema recusa a mudança e avisa quantas aulas a oferta já tem na grade.
- **Remover** (ícone de lixeira): apaga a oferta **e todas as aulas dela na grade**. Para tirar só uma aula de um horário, use o **X** do cartão na grade ([capítulo 5](05-montagem-da-grade.md#remover-uma-aula)).

### Ofertas anuais no 2º semestre

As ofertas do Técnico Integrado são anuais e são cadastradas no 1º semestre. No 2º semestre do mesmo ano, elas aparecem na lista com a indicação do período de origem (por exemplo, "de 2026.1"), sem os botões de editar e remover. Para mudá-las, é preciso que o período do 1º semestre seja o corrente.

## Restrições de horário dos professores

A tela **Disponibilidades** registra os horários em que o professor **não pode** dar aula. Marque os horários restritos, não os livres.

As restrições pertencem ao período escolhido no cabeçalho. Confira o período antes de lançar.

### Lançar uma restrição

1. No menu, clique em **Disponibilidades** e depois em **Adicionar**.
2. Em **Professor**, busque e selecione o professor.
3. Em **Horários restritos**, marque cada horário em que ele não pode dar aula. A tabela tem uma linha para cada aula do horário de funcionamento e uma coluna para cada dia.
4. Em **Motivo**, escreva o motivo da restrição. O campo é obrigatório.
5. Marque **Restrição amparada por dispositivo legal** se a restrição tem base em lei ou norma (por exemplo, horário especial de servidor estudante). Deixe desmarcado para pedidos pessoais.
6. Clique em **Salvar**.

![Formulário Nova restrição de horário, com o professor escolhido, dois horários de segunda de manhã marcados, o motivo preenchido e a opção de amparo legal marcada](imagens/04-restricao-formulario.png)

Cada horário marcado vira uma linha na lista, com o professor, o código do horário (por exemplo, `SEG-M1`), a indicação de amparo legal e o motivo.

### O que a indicação de amparo legal muda

| Restrição | Se houver aula nesse horário |
| --- | --- |
| Com amparo legal | Conflito **forte**: impede a publicação. |
| Sem amparo legal (pedido pessoal) | Conflito **potencial**: a comissão pode aceitar com justificativa. |

O rascunho inicial não coloca aulas em nenhum horário restrito, com ou sem amparo legal.

Professor sem restrição lançada é tratado como disponível em todos os horários. A ausência de aviso não prova que o professor pode dar aula naquele horário.

### Corrigir uma restrição

Não há edição de restrição. Remova a linha errada pela lixeira e lance a restrição correta.

---

Anterior: [3. Preparação do período](03-preparacao-do-periodo.md) · Próximo: [5. Montagem da grade](05-montagem-da-grade.md) · [Índice](README.md)
