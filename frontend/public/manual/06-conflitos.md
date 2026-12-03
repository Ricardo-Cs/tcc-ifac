# 6. Conflitos

**Quem pode usar:** Administrador e comissão de horários. O papel Consulta vê os conflitos nas telas de acompanhamento, mas não aceita conflitos.

Um **conflito** é uma situação da grade que pode causar problema, como um professor em duas aulas ao mesmo tempo. O sistema verifica a grade inteira do período a cada mudança e mostra os conflitos na hora.

Lembre o princípio do sistema: o conflito é um aviso. O sistema não impede a montagem; quem decide o que fazer é a comissão.

## Conflito forte e conflito potencial

| | Conflito forte | Conflito potencial |
| --- | --- | --- |
| Cor | Vermelho | Laranja |
| O que significa | A situação não pode ficar na grade publicada. Por exemplo, a mesma turma com duas disciplinas no mesmo horário. | A situação pode ou não ser um problema real. A comissão analisa o caso. |
| O que fazer | Corrigir a grade. | Corrigir a grade ou aceitar o conflito com justificativa. |
| Pode ser aceito? | Não. O painel mostra **Colisão certa — não aceitável**. | Sim, com justificativa. |
| Impede a publicação? | Sim, enquanto existir em qualquer turma do período. | Não. |

**Por que o conflito forte impede a publicação?** Porque ele descreve algo que não pode acontecer na prática, como uma sala com duas turmas ou uma restrição prevista em lei. Publicar a grade assim levaria alunos e professores a um horário impossível de cumprir.

## Tipos de conflito

| Conflito (como aparece no painel) | Quando acontece | Forte ou potencial | Base normativa |
| --- | --- | --- | --- |
| **Professor em duas aulas** | O mesmo professor está em ofertas diferentes no mesmo horário. | Forte quando o professor tem 100% da carga em todas as ofertas envolvidas. Potencial quando alguma delas tem codocência. | — |
| **Turma em duas aulas** | A mesma turma tem disciplinas diferentes no mesmo horário. | Sempre forte. | — |
| **Sala ocupada** | A mesma sala tem aulas de ofertas diferentes no mesmo horário. | Sempre forte. | — |
| **Restrição do professor** | Há aula em um horário que o professor marcou como restrito. | Forte quando a restrição tem amparo legal. Potencial nos demais casos. | O dispositivo legal indicado na restrição, quando houver. |
| **Descanso entre dias** (interjornada) | Menos de 11 horas entre a última aula do professor em um dia e a primeira do dia seguinte. | Forte quando o professor tem 100% da carga nas aulas envolvidas. Potencial com codocência. | Resolução Consu/Ifac nº 116/2022 (RAD), Art. 8º |
| **Intervalo entre turnos** (intrajornada) | Menos de 1 hora entre aulas do professor em turnos diferentes no mesmo dia. | Forte quando o professor tem 100% da carga nas aulas envolvidas. Potencial com codocência. | Resolução Consu/Ifac nº 116/2022 (RAD), Art. 8º |
| **Três turnos no mesmo dia** | O professor tem aula de manhã, à tarde e à noite no mesmo dia. | Forte quando o professor tem 100% da carga nas aulas envolvidas. Potencial com codocência. | Resolução Consu/Ifac nº 116/2022 (RAD), Art. 5º, §1º |
| **Carga diária excedida** | O professor tem mais de 8 horas de aula no mesmo dia, somando a duração das aulas. | Forte quando o professor tem 100% da carga nas aulas envolvidas. Potencial com codocência. | Lei nº 8.112/1990, Art. 19 |

**Por que a codocência torna o conflito potencial?** Na codocência, a oferta tem outro professor. Não é certo que este professor esteja presente em toda aula, então cabe à comissão verificar se o problema de fato acontece.

As regras de jornada (as quatro últimas) olham só as aulas da grade. Outras atividades do professor fora da sala de aula não entram na conta.

## O painel de conflitos

O painel **Conflitos**, na tela **Planejamento de Horários**, mostra os conflitos que envolvem as aulas da turma (ou do curso) que está na tela. Os conflitos fortes aparecem primeiro.

![Painel Conflitos da turma SI — 2º Período com um conflito potencial do tipo Professor em duas aulas e o botão Aceitar conflito](imagens/06-painel-conflitos.png)

Cada conflito mostra:

- a severidade (**Forte** ou **Potencial**);
- o tipo, como na tabela acima;
- uma mensagem com o professor, a turma ou a sala e o horário. O horário aparece como código: `SEX-T3` quer dizer sexta-feira, turno da tarde, 3ª aula;
- **Também em**, quando o conflito envolve aula de outra turma, que não está na tela.

![Painel Conflitos com um conflito forte do tipo Turma em duas aulas, marcado como Colisão certa — não aceitável, acima de um conflito potencial](imagens/06-conflito-forte.png)

### Localizar e corrigir um conflito

1. Leia o tipo e a mensagem do conflito no painel.
2. Passe o mouse sobre o conflito: os cartões das aulas envolvidas ganham um contorno na grade.
3. Se aparecer **Também em**, abra também a turma indicada.
4. Corrija a causa: mova uma das aulas, troque a sala, ou ajuste o cadastro que provocou o conflito (por exemplo, a restrição ou os professores da oferta).
5. Confira o painel de novo. Uma correção pode criar outro conflito.

> O painel e os contadores da barra mostram só a visão atual. Uma turma sem conflitos não quer dizer que o período inteiro está sem conflitos. Antes de publicar, confira todas as turmas.

## Aceitar um conflito potencial

Aceite um conflito quando a comissão decidir que a situação pode ficar como está. Exemplo: dois professores em codocência que se revezam em semanas alternadas.

1. No painel, clique em **Aceitar conflito** no conflito potencial.
2. No campo **Justificativa da comissão…**, escreva o motivo da decisão. A justificativa é obrigatória.
3. Clique em **Confirmar aceite**. Para desistir, clique em **Cancelar**.

![Painel Conflitos com o campo de justificativa preenchido e os botões Confirmar aceite e Cancelar](imagens/06-aceite.png)

O conflito aceito sai do painel e dos contadores. O aceite só registra a decisão: ele não move aulas nem muda nada na grade.

### Quando o aceite deixa de valer

O aceite vale para aquela situação exata: o mesmo tipo de conflito, as mesmas ofertas, os mesmos horários e, no caso de sala, a mesma sala. Ele deixa de valer quando:

- uma das aulas envolvidas muda de horário, ou a situação muda de outra forma (por exemplo, outra aula entra no conflito). Se o conflito continuar existindo, ele volta ao painel e precisa de nova análise;
- o conflito passa a ser **forte**, por exemplo porque a oferta deixou de ter codocência. Um conflito forte nunca fica coberto por aceite, mesmo que tenha sido aceito quando era potencial.

Nesta versão, não há tela para listar ou desfazer os aceites já registrados.

---

Anterior: [5. Montagem da grade](05-montagem-da-grade.md) · Próximo: [7. Publicação e consulta](07-publicacao-e-consulta.md) · [Índice](README.md)
