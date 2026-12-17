# 07 · Modelo de finanças (`{ v, rows }`)

*Contratos 1.7 · 15/12/2026 · vale para Revisão de Orçamento 1.4 e Pedido de Orçamento 1.2 · [ADR-0049](../docs/adr/0049-dois-modelos-de-orcamento.md) · schema [`modelo-financas-1.schema.json`](schemas/modelo-financas-1.schema.json) · exemplo [`exemplos/orcamento/modelo-financas/pessoas-e-cultura.json`](exemplos/orcamento/modelo-financas/pessoas-e-cultura.json)*

É o arquivo de preenchimento do orçamento que a ferramenta do **time de finanças** baixa e consolida. Os times podem mandar o pedido assim, se baixarem direto de lá. A Revisão e o Pedido de Orçamento leem e escrevem **os dois modelos**: este e o dicionário da Remessa ([06](06-pedido-de-orcamento.md), `gestao-orcamento-pedido/1`).

## 1. Como as ferramentas reconhecem o modelo

O arquivo não tem campo `schema`. É do modelo de finanças quando a raiz é um objeto **sem `schema`**, com **`rows`** (lista) e com **`v`** ou linhas que tenham `m`, `forn` ou `resp`. Qualquer outro JSON segue as regras de sempre (pedido, plano do time, base da Revisão).

```json
{ "v": 1, "rows": [ { "id": "T1", "_id": "T1", "lider": "Paula Ramos", "resp": "Luís Prado", "grupo": "Consultorias",
  "classe": "Experiência do colaborador", "forn": "Agência Aurora", "m": [30000, …, 60000],
  "tipo": "Prioridade 1", "tema": "Clima", "desc": "Pesquisa de clima e plano de ação", "novo": false } ] }
```

## 2. Campos da linha e o de-para

| Modelo de finanças | Dicionário da Remessa (06) | Observação |
|---|---|---|
| `id` (`T…` linha do modelo, `N…` linha nova) | `id` | Mantido. Linha da Remessa sem id nesse padrão ganha um `N` + 10 dígitos estável (o mesmo a cada exportação) |
| `_id` | `_id` (campo de fora) | Mantido como veio |
| `lider` | `lider` (campo de fora) | Nível acima do responsável. O líder mais frequente do arquivo vira o **time** na Revisão |
| `resp` | `responsavel` | |
| `grupo` | `grupoOrcamento` | Grupo de conta. Na planilha de finanças a lista é fechada (ex.: "Consultorias RH", "Treinamento") |
| `classe` | `categoria` | Classe de valor contábil |
| `forn` | `fornecedor` | |
| `m` (12 posições, jan a dez, número ou `null`) | `meses` (`AAAA-MM`) e `valor` (soma) | O ano **não vem no arquivo**: vale o exercício da Revisão ou do Pedido |
| `tipo` = `Comprometido` | `obrigatorio: true` | Compromisso já assumido |
| `tipo` = `Prioridade 1` a `3` | `prioridadeTime` 1 a 3 | Na volta, prioridade maior que 3 vira 3; `alta`/`media`/`baixa` viram 1/2/3 |
| `tema` | `tema` (campo de fora) | Na volta, sem `tema` usa `iniciativa` |
| `desc` | `descricao` | Sem `desc`, a descrição na Remessa é o tema, ou "classe · fornecedor" |
| `novo` | `tipo` `novo` / `recorrente` | Na volta, `novo` = o id não começa com `T` |
| (não tem) | `natureza` | Entra como **OPEX** |
| (não tem) | `justificativa`, `objetivoEstrategico`, `valorAnoAnterior`, `centroCusto` | Não vão para o modelo de finanças (o schema dele é fechado) |

**Linhas vazias:** o modelo traz as linhas do template mesmo sem conteúdo (sem valor, `tipo`, `tema` nem `desc`). As ferramentas não as mostram na revisão, mas guardam e devolvem como vieram.

**Linhas de outros times do mesmo líder (Revisão 1.9.2):** o arquivo de um time pode ser a planilha inteira do líder. Linha sem valor no ano, de um `resp` que não tem nenhuma linha com valor no arquivo, é tratada como de outro time: fica fora da revisão (não conta como descontinuada) e volta como veio, como as linhas vazias.

## 3. Ler (Revisão de Orçamento)

- Cada arquivo vira o pedido do líder. O relatório de importação mostra **Modelo de finanças**, **Plano do time** ou **Dicionário da Remessa** em cada arquivo.
- **Dois arquivos do mesmo líder se juntam pelo `id`**, como na consolidação de finanças: a linha com conteúdo atualiza, a linha vazia não apaga, a linha nova entra. As decisões já tomadas nas linhas de mesmo id continuam.
- Avisos: `v` diferente de 1, `m` sem 12 posições, linha sem líder ou grupo, `tipo` fora da régua, linhas com valor e sem régua. Valor negativo deixa a linha de fora.

## 4. Escrever

**Revisão de Orçamento, em Fechar a rodada › Modelo do JSON:**
- **Remessa** (`gestao-orcamento-revisao/1`, padrão quando há algum pedido da Remessa): o arquivo de finanças vai **como veio** em `pedidos[].conteudo` (com `v`, `rows` e as linhas vazias). Cada linha com conteúdo ganha `_revisao` com a decisão e, quando o valor mudou, `_revisao.mesesRevisados` (os 12 meses na proporção do revisado). `m` não muda.
- **Modelo de finanças** (padrão quando todos os pedidos vieram nele): `{ v: 1, rows }` com o **valor revisado** nos 12 meses de cada linha (reprovada e em espera saem zeradas), o nome de grupo e o responsável corrigidos na revisão, as linhas vazias como vieram e as linhas dos pedidos da Remessa convertidas em linhas novas (`N…`). Sem decisão nem comentário. O nome do arquivo termina em `-modelo-financas.json`. Vale para o consolidado, o arquivo de cada time, o e-mail e a decisão final.

**Pedido de Orçamento, em Gerar o JSON › Modelo do arquivo:** o mesmo pedido em qualquer dos dois. Abrir um arquivo de finanças e gerar de novo sem mexer devolve o arquivo idêntico, com as linhas vazias. Despesa nova sai como linha `N…` com 12 meses (sem valor por mês, o valor é repartido em 12 partes iguais, com o resto em dezembro).

**Repartir nos meses:** com valor por mês, a proporção de cada mês é mantida e a diferença de arredondamento vai para o mês de maior valor.

## 5. O que o modelo tem e o dicionário pode aproveitar

- `lider` acima de `resp`: a hierarquia de quem responde (na Revisão, Decidir › Agrupar por › Responsável).
- A régua **Comprometido / Prioridade 1-2-3** (Visão geral › **Régua do time**; Decidir › Agrupar por › Classificação).
- `forn` em todas as linhas: **concentração por fornecedor** (Visão geral › **Fornecedores**; Agrupar por › Fornecedor).
- `classe` de valor contábil (já vira categoria).
- **Realizado do ano corrente:** a planilha de finanças tem o "Real Jan-Nov" por linha, mas ele **não vem no JSON** (só no CSV da planilha). Enquanto não vier, a comparação despesa a despesa usa o `valorAnoAnterior` do dicionário da Remessa.

## 6. Validar

```
node contratos/validar.js conteudo arquivo.json
```

Reconhece o modelo pela forma e confere o schema (raiz e linha fechadas, `m` com 12 posições, `tipo` na régua, `id` `T…`/`N…`), `novo` coerente com o id (erro), total do ano negativo (erro), id repetido, linha com valor sem régua e linha sem grupo (avisos).
