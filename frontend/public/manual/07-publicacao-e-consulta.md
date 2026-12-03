# 7. Publicação e consulta

**Quem pode usar:** a publicação é feita pelo Administrador e pela comissão de horários. A consulta pública e o PDF estão abertos a todos, sem login.

## Publicar a grade

Publicar torna a grade visível para qualquer pessoa, sem login, em um endereço público.

Antes de publicar, confira todas as turmas e cursos do período:

- se há aulas faltando no catálogo **A alocar**;
- se as aulas têm sala;
- se há conflitos.

O sistema só bloqueia a publicação quando há conflito forte. Ele **não** verifica se todas as aulas foram colocadas na grade nem se todas têm sala.

1. Em **Planejamento de Horários**, confira o período no cabeçalho.
2. Clique em **Publicar**.
3. Leia a confirmação e clique em **Publicar**.
4. Aguarde a mensagem de sucesso, que informa o endereço da grade, por exemplo `/publica/2026.2`.

![Confirmação Publicar período, avisando que a grade fica acessível sem login e que só é possível publicar sem conflitos fortes](imagens/07-publicar.png)

Também é possível publicar pela tela **Períodos letivos**: clique no ícone de envio (**Publicar**) na linha do período.

Depois da primeira publicação, aparece na barra do planejamento o botão **Grade pública**, que abre a página pública em outra aba. Em **Períodos letivos**, o mesmo atalho é o ícone de globo (**Ver grade pública**).

### Quando a publicação é recusada

Se houver conflito forte em **qualquer** turma do período, o sistema recusa e mostra:

> **Não foi possível publicar**
>
> Não é possível publicar: existem conflitos fortes não resolvidos neste período.

O que fazer:

1. Percorra as turmas no planejamento e procure os contadores vermelhos (**fortes**) na barra.
2. Corrija cada conflito forte, como explicado no [capítulo 6](06-conflitos.md#localizar-e-corrigir-um-conflito).
3. Tente publicar de novo.

Conflitos potenciais não impedem a publicação, mesmo sem aceite.

### Atualizar a publicação

A publicação guarda uma cópia da grade naquele momento. **As mudanças feitas depois não aparecem sozinhas na página pública.**

1. Faça e confira as mudanças na grade.
2. No planejamento, clique em **Atualizar publicação**. Na tela **Períodos letivos**, o ícone de envio se chama **Atualizar grade pública**.
3. Confirme em **Publicar**.

O endereço público continua o mesmo. A mesma regra vale aqui: com conflito forte, a atualização é recusada, e a página pública continua mostrando a versão anterior.

PDFs baixados antes continuam com os dados antigos. Gere um novo PDF depois de atualizar.

## Consulta pública

A página **Grade horária pública** mostra a grade publicada, sem login e sem nenhuma opção de edição.

- Endereço de um período: endereço do sistema seguido de `/publica/` e do código do período, por exemplo `/publica/2026.2`.
- Endereço geral: endereço do sistema seguido de `/publica`. Ele abre o período publicado mais recente.

![Página Grade horária pública com a grade da turma SI — 2º Período e o botão Exportar PDF](imagens/07-grade-publica.png)

1. Se houver mais de um período publicado, escolha o período no canto superior direito.
2. Escolha **Por turma** ou **Por professor**.
3. No campo de busca, digite parte do nome e escolha a turma ou o professor na lista.
4. Consulte a grade: dias, horários, disciplinas, professores e salas.

Na consulta por professor, aparece também a **Carga atual** do professor naquela grade.

Se nenhum período foi publicado ainda, a página mostra **Nenhuma grade publicada até o momento.**

Para problemas nos horários publicados, procure a comissão de horários.

## Exportar em PDF

1. Na página pública, escolha uma turma ou um professor. O botão **Exportar PDF** só fica ativo depois disso.
2. Clique em **Exportar PDF**.
3. Escolha o que vai no arquivo:
   - **Esta grade**: só a turma ou o professor escolhido;
   - **Todas as turmas**: uma página por turma;
   - **Todos os professores**: uma página por professor.
4. Clique em **Baixar PDF** e aguarde.
5. O arquivo vai para a pasta de downloads do navegador, com um nome como `grade-2026.2-….pdf`.

![Janela Exportar em PDF com as opções Esta grade, Todas as turmas e Todos os professores e o botão Baixar PDF](imagens/07-exportar-pdf.png)

O PDF usa a grade publicada, não a grade de trabalho. Para que as últimas mudanças entrem no PDF, atualize a publicação antes.

---

Anterior: [6. Conflitos](06-conflitos.md) · Próximo: [8. Acompanhamento](08-acompanhamento.md) · [Índice](README.md)
