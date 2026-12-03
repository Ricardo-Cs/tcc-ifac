# 9. Dúvidas frequentes e solução de problemas

**Quem pode usar:** todos. Cada item indica a tela envolvida.

Ao pedir ajuda, informe a tela, o período selecionado, o que você fez e a mensagem que apareceu. Nunca envie a sua senha.

## Acesso

### "Não foi possível entrar"

Confira o e-mail e a senha. Se o problema continuar, peça ao Administrador que confira a sua conta e, se for o caso, redefina a senha ([capítulo 2](02-papeis-e-acesso.md#esqueci-a-senha)).

### O sistema me levou de volta para a tela de entrada

A sessão terminou. Entre de novo e confira se a última ação foi gravada antes de repeti-la.

### Não vejo uma tela no menu

O menu mostra só as telas do seu papel. Veja a tabela de papéis no [capítulo 2](02-papeis-e-acesso.md#os-papéis). Se precisar de outro papel, fale com o Administrador.

## Período e edição

### Não consigo editar a grade do semestre

Só o **período corrente** pode ser editado. Se o cabeçalho mostra **Somente leitura**, você está vendo outro período:

1. No seletor do cabeçalho, escolha o período marcado com **atual**.
2. Se o período que você quer editar não é o corrente, um membro da comissão precisa marcá-lo como **Período corrente do sistema** em **Períodos letivos** ([capítulo 3](03-preparacao-do-periodo.md#período-letivo-e-período-corrente)).

Em período que não é o corrente, o catálogo **A alocar** e os botões **Limpar grade** e **Gerar rascunho inicial** não aparecem, e os cartões não podem ser arrastados.

### As aulas do Técnico Integrado aparecem no 2º semestre, mas não consigo mudá-las

As ofertas anuais são cadastradas no 1º semestre e valem para o ano todo. No 2º semestre, elas aparecem na grade e entram na verificação de conflitos, mas pertencem ao período do 1º semestre. Por isso, o sistema recusa mudanças nessas aulas com a mensagem:

> Período fechado para edição: só o período corrente aceita alterações.

Para mudar essas ofertas ou aulas, o período do 1º semestre precisa ser o corrente.

## Montagem da grade

### A aula não sai do catálogo

Confira, nesta ordem:

1. **O período é o corrente?** Em outro período, o catálogo nem aparece.
2. **A oferta já tem aula nesse horário?** O sistema recusa com a mensagem "Esta oferta já tem uma aula neste horário." Solte em outro horário.
3. **A oferta já está completa?** Se outra pessoa completou a oferta ao mesmo tempo, o sistema avisa que ela "já tem todas as aulas semanais alocadas". Recarregue a página.
4. **Você soltou dentro de uma célula da grade?** Solte o cartão sobre a célula do dia e horário.

### A oferta não aparece no catálogo

- Confira o curso e a turma selecionados na barra.
- A oferta pode já ter todas as aulas na grade. Nesse caso, ela some do catálogo.
- Confira em **Ofertas** se a oferta foi cadastrada no período certo.

### "Esta aula foi alterada por outra pessoa"

Outra pessoa mudou a mesma aula pouco antes de você. A grade é recarregada sozinha com a mudança dela. Confira a aula e refaça a sua ação, se ainda for necessária ([capítulo 5](05-montagem-da-grade.md#aula-alterada-por-outra-pessoa)).

### A sala aparece como "ocupada"

Outra aula já usa essa sala no mesmo horário. Escolha outra sala ou mude o horário. Para ver a semana da sala, use **Grade por sala** ([capítulo 8](08-acompanhamento.md#grade-por-sala)).

### O rascunho inicial deixou aulas no catálogo ou criou conflitos

É esperado. O rascunho não coloca aula onde não encontra horário livre e não verifica as regras de jornada. Complete e ajuste a grade manualmente ([capítulo 5](05-montagem-da-grade.md#gerar-o-rascunho-inicial)).

### Não consigo reduzir as aulas por semana de uma oferta

A oferta já tem mais aulas na grade do que o novo número. Remova as aulas sobrando na grade e depois edite a oferta.

## Conflitos e publicação

### A publicação foi recusada

Existe pelo menos um conflito forte no período, talvez em uma turma que não está na tela. Percorra as turmas, corrija os conflitos fortes e publique de novo ([capítulo 7](07-publicacao-e-consulta.md#quando-a-publicação-é-recusada)).

### Não aparece o botão "Aceitar conflito"

O conflito é forte. Conflito forte não pode ser aceito: o painel mostra **Colisão certa — não aceitável**. Corrija a grade.

### Um conflito que eu aceitei voltou

A situação mudou: uma das aulas mudou de horário, ou o conflito passou a ser forte. Analise de novo ([capítulo 6](06-conflitos.md#quando-o-aceite-deixa-de-valer)).

### A mudança não aparece na grade pública nem no PDF

A página pública mostra a última publicação. Clique em **Atualizar publicação**, recarregue a página pública e gere um novo PDF ([capítulo 7](07-publicacao-e-consulta.md#atualizar-a-publicação)).

### A página pública diz "Nenhuma grade publicada até o momento."

Nenhum período foi publicado ainda. Procure a comissão de horários.

## Cadastros

### Um registro não aparece na lista

Apague o texto da busca, clique em **Limpar** para tirar os filtros e confira as páginas no rodapé. Em **Ofertas** e **Disponibilidades**, confira também o período selecionado.

### A disciplina não aparece ao cadastrar a oferta

Escolha primeiro o curso e a turma. A lista só mostra as disciplinas do curso da turma. Se ela não estiver lá, cadastre a disciplina nesse curso em **Disciplinas**.

### "As proporções de carga devem somar 100%"

Na codocência, a soma das proporções de todos os professores da oferta precisa ser exatamente 100%. Confira o indicador **Soma** no formulário.

### Erro ao importar professores

Leia o motivo de cada linha na pré-visualização ou no resultado. Confira o formato (CSV ou XLSX), o tamanho (até 5 MB), os nomes das colunas, o identificador e os valores de regime ([capítulo 3](03-preparacao-do-periodo.md#importar-professores-de-uma-planilha)). As linhas sem erro podem já ter sido gravadas: importe de novo só as corrigidas, ou o arquivo inteiro, que atualiza quem já existe.

### Não consigo remover o período

O período corrente não pode ser removido. Marque outro período como corrente antes.

### Não consigo remover uma aula do horário de funcionamento

Há aula da grade ou restrição de professor nesse horário. Retire-as antes ([capítulo 3](03-preparacao-do-periodo.md#horário-de-funcionamento-administrador)).

---

Anterior: [8. Acompanhamento](08-acompanhamento.md) · Próximo: [10. Glossário](10-glossario.md) · [Índice](README.md)
