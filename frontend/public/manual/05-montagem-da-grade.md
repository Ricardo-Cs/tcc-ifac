# 5. Montagem da grade

**Quem pode usar:** Administrador e comissão de horários.

A grade é montada na tela **Planejamento de Horários**. Tudo o que você faz nela é gravado na hora: não existe um botão de "salvar a grade".

## A tela de montagem

1. No menu, clique em **Planejamento de Horários**.
2. Confira o período no cabeçalho. Só o período corrente pode ser editado.
3. Na barra superior, escolha o **Curso** e depois a **Turma**. Para ver todas as turmas do curso juntas, escolha **Todas as turmas**.

![Tela Planejamento de Horários com a turma SI — 2º Período: catálogo A alocar, painel de conflitos e a grade da semana](imagens/05-montagem.png)

A tela tem quatro partes.

**Barra superior.** Seleção de curso e turma, contadores de conflitos fortes e potenciais da visão atual e os botões **Limpar grade**, **Gerar rascunho inicial** e **Publicar**.

![Barra superior com os campos de curso e turma, os contadores 0 fortes e 1 potenciais e os botões Limpar grade, Gerar rascunho inicial e Publicar](imagens/05-barra.png)

**Catálogo "A alocar".** Lista as ofertas da visão atual que ainda têm aulas faltando. A etiqueta **faltam 3**, por exemplo, quer dizer que ainda faltam três aulas semanais dessa oferta. Quando tudo está na grade, aparece **Todas as ofertas já estão na grade.**

![Catálogo A alocar com a oferta Optativa: Tópicos em Programação e a etiqueta faltam 3](imagens/05-catalogo.png)

**Grade.** Uma coluna por dia e uma linha por aula do horário de funcionamento, agrupadas por turno. Cada aula aparece como um cartão.

**Painel "Conflitos".** Lista os conflitos que envolvem as aulas da visão atual. Veja o [capítulo 6](06-conflitos.md).

### O cartão da aula

Cada cartão mostra o código e o nome da disciplina, os professores e a sala. Quando você vê várias turmas juntas, o cartão mostra também a turma.

![Dois cartões de aula: LP, sem conflito, e ES1, com borda laranja e ícone de alerta de conflito potencial](imagens/05-cartoes.png)

- Cartão com borda vermelha e ícone de octógono: a aula tem conflito forte.
- Cartão com borda laranja e ícone de triângulo: a aula tem conflito potencial.
- Passe o mouse sobre um cartão com conflito para ler o motivo.

## Colocar uma aula na grade

1. No catálogo **A alocar**, clique no cartão da oferta e segure.
2. Arraste até a célula do dia e horário desejados e solte.
3. Aguarde: a grade, o catálogo e os conflitos se atualizam.

Cada arraste coloca **uma** aula. Repita até zerar as aulas faltantes.

Se a oferta tiver sala prevista, a aula já entra com uma delas. Veja [Salas previstas](04-ofertas-e-restricoes.md#salas-previstas).

O sistema só recusa a aula em dois casos:

- a oferta já tem todas as aulas semanais na grade;
- a oferta já tem uma aula nesse mesmo horário.

Fora isso, a aula é colocada mesmo que gere conflito. O conflito aparece no painel para a comissão decidir.

## Mover uma aula

Arraste o cartão que já está na grade para outro dia ou horário e solte. O sistema grava a mudança e recalcula os conflitos.

A aula mantém a sala ao ser movida. Confira se a sala está livre no novo horário.

## Remover uma aula

Clique no **X** do cartão (**Remover alocação**). A aula sai da grade na hora, sem pedido de confirmação, e volta a contar como faltante no catálogo. A oferta continua cadastrada.

Se removeu por engano, arraste a oferta do catálogo de novo para o horário.

## Definir ou trocar a sala

1. No cartão, clique no nome da sala ou em **Definir sala**, quando a aula ainda não tem sala.
2. Na janela **Sala da aula**, busque e escolha a sala.
3. Clique em **Definir**.

![Janela Sala da aula para Linguagens de Programação, com a sala LAB 1 escolhida](imagens/05-sala-da-aula.png)

Detalhes:

- A lista mostra as salas do tipo exigido pela disciplina e as salas comuns.
- Salas já usadas por outra aula no mesmo horário aparecem com a marca **ocupada** e não podem ser escolhidas.
- Para tirar a sala da aula, escolha **Sem sala** e clique em **Definir**.

## Limpar a grade

**Limpar grade** remove de uma vez todas as aulas da visão atual:

- com uma turma selecionada, remove as aulas dessa turma;
- com **Todas as turmas**, remove as aulas de todas as turmas do curso.

1. Clique em **Limpar grade**.
2. Leia a confirmação, que diz quais aulas serão removidas e de qual período.
3. Clique em **Limpar**.

![Confirmação Limpar grade: remover todas as aulas de SI — 2º Período em 2026.2](imagens/05-limpar-grade.png)

As aulas voltam para o catálogo. As ofertas continuam cadastradas. Essa ação não pode ser desfeita.

## Aula alterada por outra pessoa

Várias pessoas da comissão podem trabalhar na grade ao mesmo tempo. Se você tentar mover, remover ou trocar a sala de uma aula que outra pessoa acabou de alterar, o sistema recusa e mostra, no alto da tela:

> Esta aula foi alterada por outra pessoa. Recarregue a grade e refaça a ação.

A grade é recarregada sozinha, já com a mudança da outra pessoa. Confira a aula e refaça a sua ação, se ela ainda fizer sentido.

## Gerar o rascunho inicial

O botão **Gerar rascunho inicial** distribui automaticamente as aulas que ainda faltam. Ele serve para poupar o trabalho de arrastar uma a uma as ofertas mais simples.

1. Antes, cadastre as ofertas e lance as restrições conhecidas dos professores.
2. Clique em **Gerar rascunho inicial**.
3. Aguarde a mensagem **Rascunho inicial gerado**.
4. Revise a grade de **todas** as turmas: mova aulas, defina as salas e trate os conflitos.

**O que o rascunho faz:**

- trabalha com as aulas faltantes de **todo o período**, mesmo que a tela esteja mostrando uma só turma;
- mantém as aulas que já estão na grade e só completa o que falta;
- não coloca aula onde a turma ou o professor já têm aula, nem em horário restrito do professor (com ou sem amparo legal);
- prefere o turno padrão do curso (manhã e tarde no Técnico Integrado) e procura espalhar as aulas da oferta por dias diferentes, em blocos de até duas aulas seguidas.

**O que o rascunho não faz:**

- **não verifica as regras de jornada** do professor (descanso entre dias, intervalo entre turnos, três turnos no dia, carga diária). Esses conflitos podem aparecer depois do rascunho;
- **deixa as aulas sem sala**. A comissão define as salas depois;
- não busca a melhor grade possível. Ele pode usar horários fora do turno padrão quando não encontra espaço no turno, e pode deixar aulas no catálogo quando não encontra horário livre.

As aulas criadas pelo rascunho são aulas comuns: a comissão pode mover, remover ou limpar qualquer uma delas.

---

Anterior: [4. Ofertas e restrições](04-ofertas-e-restricoes.md) · Próximo: [6. Conflitos](06-conflitos.md) · [Índice](README.md)
