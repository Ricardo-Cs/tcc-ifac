# Casos de uso do SIGHORA

Descrição resumida dos casos de uso representados nos quatro diagramas
(`casos-uso-acesso.puml`, `casos-uso-cadastros.puml`,
`casos-uso-planejamento.puml` e `casos-uso-consultas.puml`).

## Critérios adotados

1. Cada caso de uso é um **objetivo de ator**: o ator o encerra com algo de
   valor concluído. Operações isoladas da interface (mover uma aula, definir a
   sala de uma aula) são passos de um caso de uso, não casos de uso.
2. As operações de criação, edição, listagem e remoção de um mesmo conceito
   formam um único caso de uso **"Gerenciar X"**, com os quatro fluxos internos.
3. Os diagramas **não usam «include» nem «extend»**. A fatoração de
   comportamento comum e a extensão condicional não se justificaram em nenhum
   ponto: o que antes aparecia como «include» era recálculo automático do
   sistema, e o que aparecia como «extend» era subfuncionalidade ou variação do
   mesmo objetivo, representadas aqui como fluxos internos ou alternativos.
4. **Os atores são hierárquicos.** A Comissão realiza tudo o que o perfil
   Consulta realiza, e o Administrador realiza tudo o que a Comissão realiza,
   acrescido da gestão de usuários. O **Visitante** é o usuário não
   autenticado: não é um papel do sistema (RF01), e sim um ator previsto pelo
   RF28, que abre a grade publicada à consulta pública. O perfil Consulta
   generaliza o Visitante, de modo que todo usuário autenticado realiza também
   o que o anônimo realiza.
5. **Comportamento automático do sistema não é caso de uso.** A avaliação de
   conflitos (RF23, RN11–RN18) é disparada pelo próprio sistema a cada alteração
   da grade, sem ator que a invoque; ela está registrada como **pós-condição**
   dos casos de uso que alteram a grade (UC14, UC15 e UC16).

---

## Diagrama 1 — Acesso e usuários

### UC01 — Autenticar-se no sistema
- **Ator primário:** Consulta (herdado por Comissão e Administrador)
- **Objetivo:** obter acesso às funcionalidades internas correspondentes ao seu
  papel, informando e-mail e senha.
- **Fluxo alternativo:** quando a senha é provisória (primeiro acesso ou
  redefinição pelo administrador), o sistema exige a troca da senha antes de
  liberar o acesso.
- **RF:** RF01, RF02 — **RN:** —

### UC02 — Atualizar perfil e senha
- **Ator primário:** Consulta (herdado por Comissão e Administrador)
- **Objetivo:** manter atualizados os próprios dados de perfil e a própria senha.
- **RF:** RF04 — **RN:** —

### UC03 — Gerenciar usuários
- **Ator primário:** Administrador
- **Objetivo:** manter o conjunto de usuários do sistema e os seus papéis.
- **Fluxos internos:** cadastrar, editar, listar e remover usuário; atribuir
  papel; redefinir senha (que passa a ser provisória, conforme UC01).
- **RF:** RF03 — **RN:** —

---

## Diagrama 2 — Cadastros, ofertas e restrições

### UC05 — Gerenciar períodos letivos
- **Ator primário:** Comissão
- **Objetivo:** manter os períodos letivos e indicar qual deles está corrente.
- **Fluxos internos:** cadastrar, editar, listar e remover período; definir o
  período corrente.
- **RF:** RF06 — **RN:** RN02

### UC06 — Gerenciar cursos
- **Ator primário:** Comissão
- **Objetivo:** manter os cursos do campus, com modalidade e turno padrão.
- **RF:** RF07 — **RN:** RN04

### UC07 — Gerenciar professores
- **Ator primário:** Comissão
- **Objetivo:** manter o quadro de professores, com o grupo de regime de
  trabalho e os ajustes de carga horária.
- **RF:** RF08 — **RN:** RN07

### UC08 — Importar professores de planilha
- **Ator primário:** Comissão
- **Objetivo:** carregar em lote o quadro de professores a partir de uma
  planilha CSV ou XLSX.
- **Pré-condição:** existir arquivo com as colunas esperadas.
- **Fluxo principal:** enviar o arquivo, examinar a pré-visualização das linhas
  a criar, a atualizar e com erro, e confirmar a importação.
- **RF:** RF09 — **RN:** —

### UC09 — Gerenciar disciplinas
- **Ator primário:** Comissão
- **Objetivo:** manter as disciplinas, com código, carga horária, fase da matriz
  e tipo de sala exigido.
- **RF:** RF10 — **RN:** —

### UC10 — Gerenciar turmas
- **Ator primário:** Comissão
- **Objetivo:** manter as turmas vinculadas a cada curso.
- **RF:** RF11 — **RN:** —

### UC11 — Gerenciar salas
- **Ator primário:** Comissão
- **Objetivo:** manter as salas do campus, com tipo e capacidade.
- **RF:** RF12 — **RN:** —

### UC12 — Gerenciar ofertas
- **Ator primário:** Comissão
- **Objetivo:** definir, para o período letivo, quais disciplinas serão
  ministradas para quais turmas, por quais professores e com quantas aulas
  semanais.
- **Fluxos internos:** cadastrar, editar, listar e remover oferta; registrar
  codocência com a proporção de carga de cada professor; aceitar ou ajustar a
  quantidade de aulas semanais sugerida pelo sistema; definir as salas previstas
  para a oferta.
- **RF:** RF13, RF14, RF15, RF16 — **RN:** RN04, RN05, RN06, RN08, RN09

### UC13 — Gerenciar restrições de professor
- **Ator primário:** Comissão
- **Objetivo:** registrar as indisponibilidades de horário dos professores no
  período letivo, com motivo e indicação de amparo legal.
- **Fluxos internos:** lançar, listar e remover restrição.
- **RF:** RF17 — **RN:** RN10
- **Observação:** não há ator Professor no modelo. O levantamento das
  indisponibilidades acontece fora do sistema (formulário ou e-mail) e a
  comissão as registra no SIGHORA.

---

## Diagrama 3 — Planejamento da grade

### UC14 — Montar a grade horária
- **Ator primário:** Comissão
- **Objetivo:** distribuir as aulas das ofertas de uma turma nos dias e horários
  da semana até que a grade do período esteja completa.
- **Pré-condições:** o período letivo é o corrente (RN02) e há ofertas
  cadastradas com aulas a alocar.
- **Fluxos internos:** visualizar a grade da turma ao lado do catálogo de
  ofertas pendentes; alocar uma aula arrastando a oferta para um dia e horário;
  mover e remover aulas já alocadas; definir a sala de cada aula, com indicação
  das salas ocupadas no horário.
- **Fluxo alternativo:** se a aula tiver sido alterada por outra pessoa desde o
  carregamento, o sistema avisa e a comissão recarrega a grade antes de repetir
  a operação.
- **Pós-condição:** a cada alteração da grade, o sistema reavalia os conflitos
  do período e exibe tipo, severidade, descrição e aulas envolvidas (RF23,
  RN11–RN18). O sistema não impede a alocação conflitante (RN01).
- **RF:** RF18, RF19, RF20, RF21, RF23 — **RN:** RN01, RN02, RN09, RN11–RN18

### UC15 — Gerar rascunho inicial da grade
- **Ator primário:** Comissão
- **Objetivo:** obter uma primeira distribuição automática das aulas pendentes,
  para servir de ponto de partida à montagem manual.
- **Pós-condição:** o rascunho fica gravado como grade editável e os conflitos
  resultantes são reavaliados e exibidos (RF23, RN11–RN18).
- **RF:** RF22 — **RN:** RN01, RN02, RN09, RN11–RN18

### UC16 — Aceitar conflito com justificativa
- **Ator primário:** Comissão
- **Objetivo:** assumir formalmente um conflito que a comissão avaliou e decidiu
  manter na grade, registrando a justificativa.
- **Pré-condição:** o conflito existe na avaliação corrente e não é forte (RN19).
- **Pós-condição:** o aceite fica vinculado à identidade do conflito e deixa de
  valer quando essa situação muda ou quando a severidade passa a forte
  (RN20, RN21).
- **RF:** RF24 — **RN:** RN02, RN19, RN20, RN21

### UC17 — Publicar grade
- **Ator primário:** Comissão
- **Objetivo:** tornar pública a versão corrente da grade do período letivo.
- **Pré-condição:** ausência de conflitos fortes em todo o período (RN22).
- **Fluxo alternativo:** havendo publicação anterior, a operação a substitui,
  atualizando a versão pública.
- **Pós-condição:** a grade publicada é uma versão salva; alterações posteriores
  só se tornam públicas após nova publicação (RN23).
- **RF:** RF27 — **RN:** RN22, RN23

---

## Diagrama 4 — Consultas e exportação

### UC18 — Consultar grade por professor ou por sala
- **Ator primário:** Consulta (herdado por Comissão e Administrador)
- **Objetivo:** acompanhar a grade de trabalho em construção sob a ótica de um
  professor ou de uma sala.
- **Fluxos internos:** escolher a dimensão (professor ou sala) e o item; quando a
  dimensão é professor, o sistema exibe também a carga horária letiva atual dele
  no período.
- **RF:** RF25, RF26 — **RN:** RN07

### UC19 — Consultar grade publicada
- **Ator primário:** Visitante (usuário não autenticado; também realizado pelos
  usuários autenticados)
- **Objetivo:** consultar, sem autenticação, o horário publicado de uma turma ou
  de um professor.
- **RF:** RF28 — **RN:** RN23

### UC20 — Exportar grade publicada em PDF
- **Ator primário:** Visitante (herdado pelos papéis autenticados)
- **Objetivo:** obter em PDF a grade publicada, para impressão ou divulgação.
- **Fluxos internos:** exportar uma grade individual; exportar em lote todas as
  turmas ou todos os professores.
- **RF:** RF29 — **RN:** RN23
- **Observação:** os dois fluxos, individual e em lote, estão abertos ao
  Visitante, pois a grade publicada é pública (RF28).
