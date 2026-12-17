# Contratos de integração · Remessa

*Contratos 1.9 · 17/12/2026 · vale para Revisão de Orçamento 1.9, Pedido de Orçamento 1.2, Central v15.22, Quadro do Time 2.9.0, Hub 2.3, Finanças do Grupo 1.7, Finanças do Time 1.5 e Mapa de Férias 1.5 (dentro da Central)*

A solução se chama **Remessa** ([ADR-0037](../docs/adr/0037-nome-remessa.md)): cada arquivo desta pasta é um envelope lacrado com a chave do time, deixado na caixa postal (a pasta compartilhada). Nas ferramentas, um arquivo que chegou e ainda não foi aplicado aparece como **nova remessa**.

Esta pasta é **tudo o que outra solução precisa respeitar** para gravar arquivos que as ferramentas da solução leem e conciliam, até a visão da **liderança** (líder de líderes): o Hub da liderança, as Finanças do Grupo da liderança e a página Férias da Central. Vale para um time com ferramenta própria, um gestor par com planilha ou sistema próprio, um agente que gera arquivos, ou qualquer ferramenta nova.

Ela é autossuficiente: não depende de rede, servidor, pacote npm nem do repositório. Vai inteira no .zip da solução (`python3 tools/empacotar.py`) e pode ser copiada para a pasta compartilhada como `Gestao-Compartilhado/contrato/` (em claro, porque não tem dados).

## Por onde começar

| Se você quer... | Leia |
|---|---|
| Entender quem escreve o quê e onde | [01 · Arquitetura, níveis e layout da pasta](01-arquitetura.md) |
| Cifrar e decifrar os arquivos | [02 · Criptografia, chaves e vetores de teste](02-criptografia.md) |
| Gravar sem conflito no OneDrive | [03 · Regras de escrita (anti-conflito)](03-regras-de-escrita.md) |
| Saber como nomear times, códigos e versões | [04 · Versionamento, identificadores e códigos](04-versionamento-e-codigos.md) |
| Integrar na prática, passo a passo | [05 · Como integrar](05-como-integrar.md) |
| Gerar um pedido de orçamento (ou fazer o de-para de outro sistema) | [06 · Pedido de orçamento](06-pedido-de-orcamento.md) |
| Ler ou gerar o arquivo da ferramenta do time de finanças (`{ v, rows }`) | [07 · Modelo de finanças](07-modelo-de-financas.md) |

## O que tem aqui

```
contratos/
  LEIA-ME.md                     este índice
  01-arquitetura.md … 07-modelo-de-financas.md
  schemas/                       JSON Schema (2020-12) de cada arquivo trocado
    gestao-envelope-1.schema.json        envelope cifrado (todo arquivo da pasta)
    gestao-catalogo-1.schema.json        iniciativas e features da Central para um time
    gestao-status-1.schema.json          backlog e andamento publicados pelo time
    gestao-metricas-1.schema.json        métricas do time
    dicionario-metricas.json             métricas padrão e apelidos aceitos
    gestao-financas-plano-1.schema.json  plano financeiro do time e consolidado do grupo
    gestao-financas-diretriz-1.schema.json  diretriz e teto (gestor → time, liderança → grupo)
    gestao-ferias-1.schema.json          férias e ausências (pessoa do time e consolidado do grupo)
    gestao-postits-1.schema.json         post-its do hub para o time
    gestao-postits-vistos-1.schema.json  recibo "Vi" dos post-its
    quadro-contrib-1.schema.json         quadro do time na pasta (base da Central e arquivo de cada pessoa; interno do Quadro)
    gestao-orcamento-pedido-1.schema.json   pedido de orçamento de um time (não cifrado, fora da pasta)
    gestao-orcamento-revisao-1.schema.json  base exportada pela Revisão de Orçamento (não cifrada)
    financas-preset-1.md                 pré-configuração embutida no HTML de finanças (não é arquivo da pasta)
  referencia/cripto.js           implementação de referência (navegador e Node 20+, sem dependências)
  validar.js                     validador: pasta inteira, um arquivo, conteúdo em claro; também cifra e decifra
  vetores/vetores-envelope.json  vetores de teste do envelope (casos que abrem e que devem falhar)
  exemplos/
    CHAVES-DE-EXEMPLO.txt        chaves públicas dos exemplos (nunca use em dados reais)
    conteudo/                    o JSON de cada arquivo, em claro
    Gestao-Compartilhado/        os mesmos arquivos cifrados, no layout real da pasta
    gerar.js                     regenera os exemplos
    orcamento/                   pedidos de orçamento de 5 times (orcamento/gerar.js) e a base revisada (revisao.json)
  testes/teste-contratos.js      prova que as ferramentas reais leem os exemplos (repositório; usa Playwright)
```

## Regras que não se negociam

Um arquivo que quebra uma destas regras é **ignorado** por quem lê (sem derrubar nada, mas também sem aparecer):

1. **Tudo cifrado** no envelope `gestao-envelope/1` (AES-256-GCM, chave GK1 de 32 bytes, AAD amarrando o cabeçalho). Nenhum dado em claro na pasta. Chave nunca na pasta.
2. **Caminho certo:** cada conteúdo tem um lugar fixo ([01, seção 3](01-arquitetura.md#3-layout-da-pasta-compartilhada)); o `team` do envelope e o `source.team` do conteúdo são o slug da pasta.
3. **Chave certa:** tarefas, finanças e grupo têm chaves diferentes ([02, seção 2](02-criptografia.md#2-chaves)). Chave de finanças nunca cifra status, métricas, férias ou post-its.
4. **Um dono por arquivo:** só quem é dono grava; arquivos com várias pessoas viram um arquivo por pessoa (`<pessoa>-<computador>.json`); `writer` no cabeçalho igual a `source.writer`.
5. **Retrato completo** a cada gravação, com `revision` sempre maior que qualquer revisão já vista na pasta e `generatedAt` com fuso.
6. **Só agregados sobem:** o nível de cima recebe o que precisa, nunca o detalhe pessoal (notas, métricas por pessoa, nomes de linhas dos times no consolidado).
7. **Leitor tolerante:** campos desconhecidos são ignorados; mudança que quebra vira versão nova do contrato (`/2`).

## Conferir antes de publicar

```bash
node contratos/validar.js conteudo meu-plano.json --como times/pagamentos/financas/plano.json
node contratos/validar.js cifrar meu-plano.json --chave GK1.pagamentos-fin-2611.… --saida plano.json
node contratos/validar.js pasta "C:\Users\voce\OneDrive - Empresa\Gestao-Compartilhado" --chave GK1.… --chave GK1.…
node contratos/validar.js vetores        # sua implementação de cripto bate com a nossa?
node contratos/validar.js exemplos       # o validador está íntegro?
```

O validador sai com código 1 quando há erro (bom para usar em CI ou num agente). Avisos não reprovam.

## Histórico dos contratos

| Data | O que mudou |
|---|---|
| 15/11/2026 | `gestao-envelope/1`, `gestao-catalogo/1`, `gestao-status/1`, `gestao-metricas/1`, dicionário de métricas (Central v14 e Quadro do Time) |
| 23/11/2026 | `gestao-financas-plano/1`, `gestao-financas-diretriz/1` (finanças do grupo e do time); `writer` em claro no envelope |
| 24/11/2026 | `gestao-postits/1`, `gestao-postits-vistos/1` (Hub); plano e diretriz multianuais (`fiscalYears`, `byYear`, `totalsByYear`); consolidado do grupo (`source.level = "group"`, `units`); `gestao-ferias/1` |
| 24/11/2026 | Contratos 1.0: esta pasta única, com especificação, vetores de teste, exemplos de todos os arquivos e validador ([ADR-0032](../docs/adr/0032-pasta-de-contratos.md)) |
| 24/11/2026 | Nenhum formato mudou. Quem lê e publica as férias do gestor e da liderança passou a ser a página Férias da Central ([ADR-0033](../docs/adr/0033-ferias-dentro-da-central.md)); os arquivos `times/<time>/ferias/` e `grupos/<grupo>/ferias/` continuam iguais |
| 25/11/2026 | Nenhum formato mudou. Só o gestor cadastra as férias, na Central ([ADR-0036](../docs/adr/0036-ferias-so-o-gestor-cadastra.md)): as pessoas dos times entram no consolidado com `people[].id` `<time>.<slug>` e `unit` do time, como já previa o schema; `times/<time>/ferias/` fica para outra solução do time |
| 26/11/2026 | `gestao-status/1` ganhou o campo opcional `items[].featureLocalId` (contratos 1.1, aditivo: leitor antigo ignora). Hierarquia Iniciativa › Feature › Card igual na Central e nos times ([ADR-0039](../docs/adr/0039-hierarquia-iniciativa-feature-card.md)): a feature criada pelo time vai como item `kind: "feature"` e os cards dentro dela levam `featureLocalId` com o `localId` dela; quando o gestor liga essa feature a uma feature da Central, os cards vão junto. O validador recusa `featureLocalId` que não aponta para um item `feature` da mesma iniciativa e avisa sobre item `feature` com `featureRef` |
| 26/11/2026 | Contratos 1.2 (aditivo: leitor antigo ignora). `gestao-status/1` ganhou `sprints[]` (sprints ao vivo do time: a última fechada, a em andamento e as próximas, com objetivo, capacidade, compromisso, feitos, entrou, saiu, bloqueados e features), `items[].sprintLocalId` e `features[].forecastBasis`. `gestao-metricas/1` ganhou no objeto `sprint` o resultado da sprint (`localId`, `goal`, `goalMet`, `note`, `committed`, `deliveredCommitted`, `delivered`, `added`, `removed`, `carriedOver`, `capacity`). Dicionário: métrica `sprint_goal_met`. Regras novas no validador: uma sprint `active` no máximo, `sprintLocalId` dentro de `sprints[]`, cumprido não passa do compromisso ([ADR-0042](../docs/adr/0042-sprint-sincronizada-com-a-central.md)) |
| 25/11/2026 | Nenhum formato mudou e o envelope continua igual. O Hub 2.0 (cockpit, [ADR-0035](../docs/adr/0035-hub-cockpit-de-gestao.md)) passou a ler `status.json` (iniciativas por situação e bloqueios) e `metricas.json` (até 3 métricas, as com `highlight` primeiro, com o último valor, a série e a faixa de `thresholds`; só métricas com série em `data.series[0].points`); a solução passou a se chamar Remessa ([ADR-0037](../docs/adr/0037-nome-remessa.md)) |
| 27/11/2026 | Contratos 1.3 (aditivo). `quadro-contrib/1` ganhou schema, exemplo e regras: a base do quadro do time `times/<time>/quadro/quadro-do-time.json`, gravada só pela Central ou pelo assistente (`writer` `central~gestor`, datas `upd` = 1), ao lado do arquivo de cada pessoa. No Quadro 2.9 o arquivo da pessoa em `times/<time>/quadro/` é o próprio arquivo de dados dela, cifrado com a chave de tarefas do time, sem senha pessoal; o envelope passa a levar `writer` em claro também nesses arquivos ([ADR-0045](../docs/adr/0045-quadro-do-time-na-pasta-com-a-chave-do-time.md)) |
| 15/12/2026 | Contratos 1.4 (aditivo). `gestao-orcamento-pedido/1` e `gestao-orcamento-revisao/1`, da Revisão de Orçamento ([ADR-0046](../docs/adr/0046-revisao-de-orcamento.md)): não passam pela pasta compartilhada e não são cifrados; dicionário em `06-pedido-de-orcamento.md`, exemplos em `exemplos/orcamento/`, regras no validador. Nada mudou nos arquivos da pasta |
| 15/12/2026 | Contratos 1.5 (aditivo). A Revisão de Orçamento 1.2 lê sozinha o `revisao-orcamento-dados.js` da pasta onde está: `window.REVISAO_ORCAMENTO_DADOS = <pedido, lista de pedidos ou exercício de revisão>;`. Os formatos `gestao-orcamento-pedido/1` e `gestao-orcamento-revisao/1` não mudaram ([06](06-pedido-de-orcamento.md)). |
| 15/12/2026 | Contratos 1.6 (aditivo). `gestao-orcamento-pedido/1` ganhou `grupoOrcamento` (um grupo de orçamento com várias linhas) e `responsavel` na linha e `orcadoAnoAnterior` na raiz (ponto de partida); `id` repetido passa de erro a aviso. `gestao-orcamento-revisao/1` ganhou `revisao.orcadoAnoAnterior` (orçado do ano anterior × solicitado × revisado), `_revisao.grupoOrcamento`, `_revisao.responsavel`, `pedidos[].responsavelRevisado` e `revisao.recorte` (arquivo de um time só). Revisão de Orçamento 1.3 e Pedido de Orçamento 1.1 ([ADR-0048](../docs/adr/0048-grupo-de-orcamento-e-arquivo-por-time.md)) |
| 15/12/2026 | Contratos 1.7 (aditivo). Novo [07 · Modelo de finanças](07-modelo-de-financas.md): o `{ v, rows }` da ferramenta do time de finanças, com schema `modelo-financas/1` (reconhecido pela forma, sem campo `schema`), de-para com o dicionário 06 e exemplo em `exemplos/orcamento/modelo-financas/`. Na base da Revisão, `pedidos[].conteudo` pode ser um arquivo de finanças (`rows` com `_revisao` por linha e `_revisao.mesesRevisados`). O validador reconhece o modelo, confere `minItems` e soma `conteudo.rows` no total revisado. |
| 15/12/2026 | Contratos 1.8. Na base da Revisão (`gestao-orcamento-revisao/1`), `pedidos[].time` traz o nome do time na revisão; nome do time e responsável corrigidos por quem revisa saem com os nomes novos em `conteudo.origem` (ou no `lider` das linhas, no modelo de finanças), com os originais em `pedidos[].origemOriginal`. Leitores que usavam `origem.responsavel` como o original devem olhar `origemOriginal`. |
| 17/12/2026 | Contratos 1.9 (aditivo). Na base da Revisão (`gestao-orcamento-revisao/1`), `_revisao.natureza` e `_revisao.classificacao` (opcionais) trazem o OPEX/CAPEX e a prioridade trocados por quem revisa. No modelo de finanças exportado pela Revisão, `tipo` sai com a prioridade revisada. |
Mudou um contrato? Atualize nesta pasta o schema, o exemplo (`exemplos/gerar.js`), a regra no `validar.js` e esta tabela, no mesmo PR da ferramenta ([ADR-0022](../docs/adr/0022-documentacao-no-mesmo-pr.md)).
