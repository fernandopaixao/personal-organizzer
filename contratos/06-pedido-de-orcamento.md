# 06 · Pedido de orçamento: dicionário do JSON de entrada e do exportado

Formatos: `gestao-orcamento-pedido/1` (entrada) e `gestao-orcamento-revisao/1` (saída) · 15/12/2026 · ferramentas: Revisão de Orçamento 1.9 ([ADR-0046](../docs/adr/0046-revisao-de-orcamento.md)) e Pedido de Orçamento 1.2 ([ADR-0047](../docs/adr/0047-pedido-de-orcamento.md)) · grupos de orçamento e arquivo por time: [ADR-0048](../docs/adr/0048-grupo-de-orcamento-e-arquivo-por-time.md)

Diferente dos outros contratos desta pasta, o pedido de orçamento **não passa pela pasta compartilhada nem é cifrado**: cada time (ou uma IA que faz o de-para do sistema de origem) entrega um JSON, e quem revisa importa na ferramenta. Schemas: [`schemas/gestao-orcamento-pedido-1.schema.json`](schemas/gestao-orcamento-pedido-1.schema.json) e [`schemas/gestao-orcamento-revisao-1.schema.json`](schemas/gestao-orcamento-revisao-1.schema.json). Confira um arquivo com `node contratos/validar.js conteudo pedido.json`.

Este documento diz exatamente o que a ferramenta **Revisão de Orçamento** espera ler. Ele foi escrito para quem faz o de-para (pessoa ou IA) a partir do JSON original de cada time.

**Sem de-para:** o time pode montar o pedido no **Pedido de Orçamento** (`pedido_orcamento.html`, [ADR-0047](../docs/adr/0047-pedido-de-orcamento.md)), digitando, colando do Excel ou trazendo do `plano.json`. Ele gera este formato e confere com as mesmas regras.

## As três regras

1. **Só três coisas são obrigatórias:** a lista `linhas`, e em cada linha a `descricao` e um valor (`valor` ou `meses`). Todo o resto é opcional e melhora a análise.
2. **Nada se perde.** Qualquer campo que a ferramenta não conhece, em qualquer nível (raiz, `origem`, cada linha, objetos dentro da linha), é guardado do jeito que chegou e volta **idêntico, no mesmo lugar**, no arquivo exportado. Não é preciso apagar campos do original: pode mandar o registro inteiro e acrescentar os campos deste dicionário ao lado.
3. **A ferramenta só acrescenta, nunca altera.** No arquivo exportado, cada linha é a linha original com uma única chave nova, `_revisao`, que traz a decisão da executiva. Por isso o nome `_revisao` é reservado: não use esse nome na entrada.

## Raiz do arquivo

| Campo | Tipo | Obrigatório | O que é | Exemplo |
|---|---|---|---|---|
| `schema` | texto | não | Identifica o formato. Se faltar, a ferramenta assume `gestao-orcamento-pedido/1`. | `"gestao-orcamento-pedido/1"` |
| `exercicio` | número inteiro | não (recomendado) | Ano do orçamento pedido. Se faltar, a ferramenta usa o ano dos `meses` ou pergunta na importação. | `2027` |
| `moeda` | texto, 3 letras | não | Código ISO da moeda. Padrão `BRL`. Arquivos de moedas diferentes não são somados. | `"BRL"` |
| `origem` | objeto | não (recomendado) | Quem pede. Ver abaixo. | |
| `orcadoAnoAnterior` | número (reais) | não | **Ponto de partida:** o total orçado do time no ano anterior ao `exercicio`. A Revisão compara com o solicitado e o revisado. | `1100000` |
| `linhas` | lista de objetos | **sim** | Os itens do pedido. Ver abaixo. | |

## `origem`

| Campo | Tipo | Obrigatório | O que é | Exemplo |
|---|---|---|---|---|
| `time` | texto | não (recomendado) | Nome do time como deve aparecer nas telas. Se faltar, usa o nome do arquivo. | `"Pagamentos"` |
| `timeId` | texto | não | Identificador estável do time. Reimportar um arquivo com o mesmo `timeId` atualiza o time em vez de duplicar. Se faltar, é derivado do nome. | `"pagamentos"` |
| `grupo` | texto | não | Grupo ou diretoria do time. Permite agrupar quando a executiva revisa vários grupos. | `"Tecnologia de Canais"` |
| `responsavel` | texto | não | Quem responde pelo pedido. | `"Ana Lima"` |
| `enviadoEm` | texto ISO 8601 | não | Quando o pedido foi gerado. | `"2026-12-10T14:00:00-03:00"` |

## Cada item de `linhas`

| Campo | Tipo | Obrigatório | O que é | Exemplo |
|---|---|---|---|---|
| `id` | texto | não (recomendado) | Identificador da linha **dentro do arquivo**, de preferência único. Mantém a decisão ligada à linha quando o time reenvia o pedido. Se faltar, a ferramenta gera um e o guarda em `_revisao.idGerado`. **Repetido é aceito, com aviso:** cada linha continua com a própria decisão (a 2ª, 3ª… de mesmo id são reconhecidas pela ordem no arquivo). Não use o id para juntar linhas: para isso existe `grupoOrcamento`. | `"PAG-L07"` |
| `grupoOrcamento` | texto, até 80 caracteres | não | **Grupo de orçamento** a que a linha pertence (pacote, squad, conta). **Pode se repetir: um grupo tem quantas linhas precisar.** A Revisão agrupa por ele, mostra o total do grupo e permite renomear. Se o sistema de origem tem um código de grupo, ele vai aqui. | `"Antifraude"` |
| `responsavel` | texto, até 80 caracteres | não | Quem responde pela linha ou pelo grupo de orçamento dela. Se faltar, vale `origem.responsavel`. | `"Rafael Costa"` |
| `descricao` | texto, até 160 caracteres | **sim** | O que está sendo pedido, em linguagem de quem decide. | `"Squad terceirizada de antifraude"` |
| `valor` | número (reais, ponto decimal) | **sim**, se não houver `meses` | Valor total pedido para o exercício, em reais. **Não use centavos inteiros, nem texto com R$.** | `624000.00` |
| `meses` | objeto `"AAAA-MM": número` | **sim**, se não houver `valor` | Valor pedido por mês, em reais. Se vier junto com `valor`, a soma dos meses precisa bater com `valor` (diferença até R$ 1); se não bater, a ferramenta avisa e usa `valor`. | `{"2027-01": 52000, "2027-02": 52000}` |
| `categoria` | texto | não (recomendado) | Categoria de custo. Texto livre; a ferramenta agrupa por igualdade, ignorando maiúsculas e acentos. Sem categoria vira "Sem categoria". | `"Pessoas"` |
| `natureza` | `"OPEX"` ou `"CAPEX"` | não (recomendado) | Tipo de gasto. Aceita também `"opex"`, `"capex"`, `"despesa"` (= OPEX) e `"investimento"` (= CAPEX). Sem natureza vira OPEX, com aviso. | `"OPEX"` |
| `tipo` | `"recorrente"` ou `"novo"` | não | Recorrente: custo que já existe e continua. Novo: gasto que não existia. Alimenta a análise "novo x recorrente". | `"novo"` |
| `valorAnoAnterior` | número (reais) | não | Quanto esta linha custou (ou foi orçada) no ano anterior. Alimenta a análise de crescimento. | `480000` |
| `prioridadeTime` | número inteiro ≥ 1, ou `"alta"`, `"media"`, `"baixa"` | não | Prioridade que o próprio time dá (1 = mais importante). Serve de ponto de partida para a ordem da executiva. | `2` |
| `justificativa` | texto | não (recomendado) | Por que o time precisa disso e o que acontece se não vier. Linhas sem justificativa aparecem em "Qualidade do pedido". | `"Exigência regulatória a partir de março"` |
| `iniciativa` | texto | não | Código ou nome da iniciativa. Se for um código da Central (ex.: `PAG-042`), a ferramenta mostra o nome dela quando conhecer. | `"PAG-042"` |
| `fornecedor` | texto | não | Fornecedor, se houver. Alimenta a análise de concentração. | `"Fornecedor A"` |
| `centroCusto` | texto | não | Centro de custo contábil. | `"CC-1020"` |
| `objetivoEstrategico` | texto | não | Objetivo estratégico que a despesa sustenta, independentemente do time. A ferramenta cria os objetivos a partir dos nomes que chegarem (ignorando maiúsculas e acentos); a executiva pode renomear, juntar e mudar a despesa de objetivo a qualquer momento. | `"Experiência do cliente"` |
| `obrigatorio` | `true` ou `false` | não | **Compromisso já assumido**: contrato vigente ou obrigação legal. Aparece com a marca "compromisso" nas telas e no bloco "Compromissos já assumidos" do resumo executivo. A executiva ainda pode mexer, mas a tela avisa. | `true` |

## Valores e formatos aceitos

- **Dinheiro:** número em reais com ponto decimal (`1234.56`). Para tolerar de-paras imperfeitos, a ferramenta também aceita texto no formato brasileiro (`"1.234,56"` ou `"R$ 1.234,56"`) e avisa na importação. Valores negativos são recusados na linha (a linha entra marcada com erro).
- **Datas e meses:** `AAAA-MM` nos meses; ISO 8601 em datas.
- **Textos:** UTF-8. Espaços nas pontas são ignorados.
- **Campos desconhecidos:** qualquer nome, qualquer tipo, qualquer profundidade. São preservados e exportados como chegaram; no CSV viram colunas extras com o caminho do campo (ex.: `extra.codigoSap`).

## O que a ferramenta mostra ao importar

Um relatório por arquivo: linhas lidas, total pedido, avisos (sem categoria, natureza assumida, soma dos meses diferente do valor, valor em texto convertido), erros que impedem a linha (sem descrição, sem valor, valor negativo) e a **lista dos campos não interpretados que serão preservados**. Assim quem fez o de-para confere se algum campo importante ficou com o nome errado.

## Também lido sem de-para

O `plano.json` que os times da Remessa já publicam (`gestao-financas-plano/1`) entra direto: cada linha vira uma linha do pedido com `valor` = soma do `budget` dos meses do ano escolhido (centavos convertidos para reais), `categoria`, `natureza` (`kind`), `iniciativa`, `fornecedor` e `centroCusto`.

O arquivo da ferramenta do **time de finanças** (`{ v, rows }`, sem campo `schema`) também entra direto, e a Revisão e o Pedido também exportam nele: de-para e regras em [07 · Modelo de finanças](07-modelo-de-financas.md) ([ADR-0049](../docs/adr/0049-dois-modelos-de-orcamento.md)).

## Exemplo mínimo

```json
{ "linhas": [ { "descricao": "Licenças de observabilidade", "valor": 42000 } ] }
```

## Exemplo completo, com campos do sistema de origem preservados

Ver [`exemplos/orcamento/pedidos/`](exemplos/orcamento/pedidos/) (um arquivo por time, gerados por `exemplos/orcamento/gerar.js`). Os campos `codigoSap`, `aprovadorOriginal`, `sistemaOrigem` e o objeto `rateio` não estão no dicionário: a ferramenta não os usa, mas eles voltam idênticos no exportado ([`exemplos/orcamento/revisao.json`](exemplos/orcamento/revisao.json)).

## O que sai no arquivo exportado (`gestao-orcamento-revisao/1`)

```json
{
  "schema": "gestao-orcamento-revisao/1",
  "exercicio": 2027,
  "moeda": "BRL",
  "revisao": { "por": "…", "em": "…", "orcamentoDisponivel": { "total": 0, "opex": 0, "capex": 0 },
    "objetivos": [ { "nome": "…", "meta": null, "solicitado": 0, "revisado": 0 } ],
    "totais": { "solicitado": 0, "revisado": 0, "diferenca": 0, "emEspera": 0 } },
  "decisaoFinal": null,
  "pedidos": [ { "arquivo": "pagamentos.json", "importadoEm": "…", "conteudo": { "…o JSON original inteiro, com cada linha acrescida de _revisao…" } } ]
}
```

`_revisao` em cada linha:

| Campo | O que é |
|---|---|
| `decisao` | `aprovado`, `ajustado`, `reprovado` ou `em-espera` |
| `grupoOrcamento` | Só quando quem revisa renomeou o grupo de orçamento: o nome novo. O `grupoOrcamento` original continua na linha |
| `responsavel` | Só quando quem revisa trocou o responsável do grupo de orçamento |
| `valorRevisado` | Valor aprovado pela executiva (B), em reais |
| `mesesRevisados` | Só quando a linha tinha `meses`: os meses revisados, proporcionais |
| `diferenca` | `valorRevisado − valor` (negativo = corte) |
| `prioridade` | Ordem da executiva (1 = primeira) |
| `natureza` | Só quando quem revisa trocou OPEX/CAPEX da linha (Revisão 1.9): `OPEX` ou `CAPEX`. O `natureza` original continua na linha |
| `classificacao` | Só quando quem revisa trocou a prioridade que o time marcou (Revisão 1.9): `Comprometido`, `Prioridade 1` a `Prioridade 3`, ou `null` para sem classificação. O original continua na linha (`obrigatorio`/`prioridadeTime`, ou `tipo` no modelo de finanças) |
| `despriorizado` | `true` quando a executiva despriorizou a linha no passo Priorizar (fica abaixo da linha d'água, no fim da ordem). Desde a Revisão 1.7.1, a linha despriorizada tem `valorRevisado` zero e não entra no total revisado. Só aparece quando é verdadeiro |
| `objetivo` | Objetivo estratégico em que a executiva deixou a despesa (pode ser diferente do `objetivoEstrategico` que veio) |
| `semDecisaoExplicita` | `true` quando a linha seguiu pelo valor pedido sem a executiva decidir |
| `comentario` | Comentário da executiva para o time |
| `idGerado` | Só quando a linha veio sem `id` |
| `valorFinal` | Só depois do passo 7 (decisão final da empresa): o valor que a empresa aprovou para a linha |
| `avisos` | Avisos da importação desta linha |

## Texto para a IA que fará o de-para

> Converta o JSON de origem para o formato `gestao-orcamento-pedido/1` descrito no dicionário. Não remova nenhum campo do original: mantenha todos e acrescente os campos do dicionário ao lado (`descricao`, `valor` ou `meses`, `grupoOrcamento`, `responsavel`, `categoria`, `natureza`, `tipo`, `objetivoEstrategico`, `prioridadeTime`, `justificativa`, `iniciativa`, `fornecedor`, `centroCusto`, `id`). Valores em reais como número com ponto decimal. Coloque as linhas do pedido numa lista `linhas` na raiz e os dados de quem pede em `origem`. Não use o nome `_revisao`. Quando várias linhas pertencem ao mesmo grupo (pacote, squad, conta), ponha o nome ou código do grupo em `grupoOrcamento` em todas elas e deixe um `id` próprio para cada linha. Quando não souber mapear um campo, deixe-o como está: ele será preservado.

`orcamentoDisponivel` é `null` quando a revisão foi feita sem orçamento definido (ele é opcional).

`orcadoAnoAnterior` (ponto de partida) é `null` quando ninguém informou o orçado do ano anterior; senão traz `{ ano, total, solicitado, revisado, porTime: [{ time, timeId, orcado, solicitado, revisado }] }`. O `total` é a soma do orçado de cada time: o `orcadoAnoAnterior` do pedido ou o valor que quem revisa digitou na linha do time.

Cada item de `pedidos` traz `time` (o nome do time na revisão). Quando quem revisa corrige o **nome do time** ou o **responsável** (no Preparar, tabela Pedidos recebidos, ou no Decidir), o arquivo sai com os **nomes novos**: `conteudo.origem.time` e `conteudo.origem.responsavel` (no modelo de finanças, o `lider` das linhas que tinham o líder antigo), `responsavelRevisado` quando o responsável mudou, e os valores que chegaram em `origemOriginal: { time, responsavel }`. É a única troca que a ferramenta faz dentro do pedido, a pedido de quem revisa; o resto segue como chegou.

### Consolidado ou por time

A Revisão exporta **um arquivo consolidado** (todos os times, o formato acima) e **um arquivo por time**. O arquivo de um time tem o mesmo formato, com só o pedido daquele time, os totais do time e `revisao.recorte = { "timeId": "…", "time": "…" }`; não traz `orcamentoDisponivel` (é do grupo) e, no passo 7, `decisaoFinal.totalInformado` é `null` e `total` é a soma das linhas do time. A `_revisao.prioridade` é a da rodada inteira. Sem `recorte`, o arquivo é o consolidado. A soma dos arquivos por time é igual ao consolidado.

### `decisaoFinal` (passo 7)

Começa `null`. A rodada de revisão termina no passo 6; quando a empresa decide de fato, quem revisou registra a decisão no passo 7 e o exportado passa a trazer:

| Campo | O que é |
|---|---|
| `registradaEm` | Quando a decisão foi registrada (ISO 8601), ou `null` se ainda está em edição |
| `observacao` | Texto livre (ex.: "aprovado no comitê de 10/01") |
| `totalInformado` | Total que a empresa informou, ou `null` (em branco: vale a soma das linhas) |
| `total` | `totalInformado` ou, sem ele, a soma das linhas |
| `distribuidoNasLinhas` | Soma de `_revisao.valorFinal` |
| `opex`, `capex` | Soma das linhas finais por natureza |
| `porTime` | `[{ time, timeId, revisado, final }]` |

## Pedidos lidos sozinhos da pasta da ferramenta

Para a Revisão de Orçamento abrir já com os pedidos, grave ao lado do `revisao_orcamento.html` um arquivo chamado `revisao-orcamento-dados.js` com uma única atribuição, cujo valor é um pedido ou uma lista de pedidos deste dicionário:

```js
window.REVISAO_ORCAMENTO_DADOS = [ { "schema": "gestao-orcamento-pedido/1", "exercicio": 2027, "origem": { "time": "Pagamentos" }, "linhas": [ ... ] }, { ... } ];
```

É um `.js` e não um `.json` porque o navegador não deixa uma página aberta do disco ler um `.json` vizinho sem um clique de quem usa. O conteúdo depois do `=` é JSON puro e segue as mesmas regras deste documento. A própria ferramenta regrava esse arquivo com o exercício em andamento quando a pessoa liga a pasta nos Ajustes.

## Histórico

- 1 (15/12/2026): primeira versão, com a Revisão de Orçamento 1.0. No mesmo dia, o Pedido de Orçamento 1.0 passou a gerar este formato (sem mudança no contrato).
- 15/12/2026, Revisão de Orçamento 1.2: os pedidos também podem chegar no `revisao-orcamento-dados.js` da pasta da ferramenta. O formato do pedido não mudou.
- 15/12/2026, contratos 1.6 (aditivo, [ADR-0048](../docs/adr/0048-grupo-de-orcamento-e-arquivo-por-time.md)): campos de linha `grupoOrcamento` (um grupo com várias linhas) e `responsavel`; na raiz, `orcadoAnoAnterior` (total orçado no ano anterior, ponto de partida); `id` repetido passa de erro a aviso; no exportado, `revisao.orcadoAnoAnterior`, `_revisao.grupoOrcamento`, `_revisao.responsavel`, `pedidos[].responsavelRevisado` e `revisao.recorte` (arquivo de um time só). Revisão de Orçamento 1.3 e Pedido de Orçamento 1.1.
- 15/12/2026, contratos 1.7 (aditivo, [ADR-0049](../docs/adr/0049-dois-modelos-de-orcamento.md)): a Revisão 1.4 e o Pedido 1.2 leem e escrevem também o modelo de finanças ([07](07-modelo-de-financas.md)). Na base exportada, `pedidos[].conteudo` pode ser esse arquivo, com `_revisao` (e `_revisao.mesesRevisados`) nas linhas de `rows`. O formato do pedido não mudou.
- 15/12/2026, contratos 1.8 (Revisão de Orçamento 1.5): nome do time e responsável corrigidos no Preparar saem com os nomes novos em `origem` (ou no `lider`, no modelo de finanças), com os originais em `pedidos[].origemOriginal`; `pedidos[].time` traz o nome na revisão.
- 15/12/2026, Revisão de Orçamento 1.6: o nome do time pode ser dado na importação; quando muda, `origem.timeId` sai com o novo e o original em `pedidos[].origemOriginal.timeId`. Contrato sem mudança de versão.
- 15/12/2026, Revisão de Orçamento 1.7: `_revisao.despriorizado` (aditivo, opcional).
- 15/12/2026, Revisão de Orçamento 1.7.1: linha despriorizada sai do revisado (`valorRevisado: 0`).
- 17/12/2026, contratos 1.9 (Revisão de Orçamento 1.9): `_revisao.natureza` e `_revisao.classificacao` (aditivos, opcionais); no modelo de finanças exportado, o `tipo` sai com a prioridade revisada.
- 15/12/2026, Revisão de Orçamento 1.8: botão Salvar o exercício gera o `revisao-orcamento-dados.js` (mesmo formato de sempre); times de mesmo nome e responsáveis diferentes ficam separados. Contrato sem mudança.
