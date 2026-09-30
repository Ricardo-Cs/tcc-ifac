# CLAUDE.md

SIGHORA — TCC do IFAC. O código está em `backend/` e `frontend/` (cada um com o seu `CLAUDE.md`); as seções do TCC em LaTeX que vivem no repositório estão em `docs/tcc/`. O projeto LaTeX completo do autor fica fora do repositório.

## Escrita do TCC

**O autor escreve o texto.** O Claude não redige seções nem parágrafos por conta própria. O papel dele é:

- **Roteiro antes da escrita:** fatos conferidos no código, perguntas que o trecho precisa responder, armadilhas (o que não afirmar) e fontes candidatas.
- **Revisão depois da escrita:** análise fria e direta. Sem abrir com elogio ("começou bem"). Dizer o que manter e o que mudar, item por item, com o motivo. Conferir se problemas já apontados voltaram em versões seguintes.
- **Reescrita só quando pedida**, e como referência: manter a estrutura e o vocabulário do autor, mudar só o que resolve os problemas e dizer o que foi mudado. O autor depois reescreve do jeito dele.

**Texto enxuto.** Preferir a versão mínima: uma frase em vez de um parágrafo, um quadro em vez de três. Sugestões de revisor são opcionais; propor a versão curta primeiro.

**O que conferir numa revisão:**

- Cada funcionalidade ligada ao seu requisito ou caso de uso (UCxx, RFxx, RNxx, RNFxx), como no resto do capítulo.
- Mesma terminologia em todo o capítulo (ex.: "rascunho inicial", não "rascunho automático"; "comissão de horários", não "usuários"; nomes das regras iguais aos do quadro de regras).
- Nenhuma afirmação além do que o código faz (ex.: o gerador de rascunho não "respeita os conflitos" nem "otimiza").
- Ortografia, acentuação e vírgula entre orações independentes.

**Escopo atual:** a entrega é só o capítulo 3 (Proposta). O Referencial Teórico fica para depois; até lá, conceitos que precisem de fonte são citados direto no capítulo 3.

**Honestidade sobre o processo:** parte dos requisitos surgiu durante o desenvolvimento; tratar como refinamento, sem inventar fases formais que não houve.

## Fluxo de trabalho

- Trabalhar direto na `main`, sem branch de feature. Commit e push só quando o autor pedir; commits sem a linha `Co-Authored-By` do Claude.
- Banco e servidor são do autor: não recriar schema, não rodar seed, não subir o backend. Entregar os comandos. Rodar build e testes pode.
