# ADR-0049 · Dois modelos de orçamento: dicionário da Remessa e modelo de finanças

*15/12/2026 · aceita · vale para a Revisão de Orçamento 1.4 e o Pedido de Orçamento 1.2 · contratos 1.7*

## Contexto

O time de finanças da empresa tem a própria ferramenta de preenchimento do orçamento, que baixa e consolida um JSON `{ v, rows }`: uma linha por despesa, com líder, responsável, grupo de conta, classe de valor contábil, fornecedor, os 12 meses do ano, a régua **Comprometido / Prioridade 1-2-3**, tema, descrição e se a linha é nova. O arquivo não tem campo `schema`, não diz o ano e traz as linhas vazias do template. Os times podem mandar o pedido assim, se baixarem direto de lá, ou no dicionário da Remessa (`gestao-orcamento-pedido/1`, [06](../../contratos/06-pedido-de-orcamento.md)). Quem consolida em finanças precisa receber de volta no modelo deles.

## Decisão

1. **Reconhecer pela forma.** Raiz sem `schema`, com `rows` e com `v` ou linhas com `m`/`forn`/`resp` é o modelo de finanças. A Revisão, o Pedido e o validador dos contratos usam a mesma regra; o relatório de importação diz o modelo de cada arquivo.
2. **Um conversor só, nas duas direções** (`financas/src/orcamento-modelos.js`, injetado pelo build na Revisão e no Pedido): de-para campo a campo em [07](../../contratos/07-modelo-de-financas.md). O que o dicionário da Remessa não tem (`lider`, `tema`, `_id`) segue como campo de fora; o que o modelo de finanças não tem (natureza, justificativa, objetivo) não vai para ele, porque o schema de finanças é fechado. Natureza entra como OPEX; o ano é o exercício da ferramenta.
3. **O original continua intacto.** Na Revisão, o arquivo de finanças é guardado como veio (com as linhas vazias) e a decisão vai em `_revisao` por linha, como no dicionário. Dois arquivos do mesmo líder se juntam pelo `id`, com a regra da consolidação de finanças (conteúdo atualiza, vazio não apaga, novo entra).
4. **Exportar nos dois modelos.** A Revisão (Fechar a rodada › Modelo do JSON) e o Pedido (Gerar o JSON › Modelo do arquivo) escolhem o modelo; o padrão é o de finanças quando tudo veio nele. No modelo de finanças, a Revisão grava o **valor revisado** nos 12 meses (proporcional aos meses pedidos), sem decisão nem comentário; linhas da Remessa viram linhas novas `N…` com id estável. No Pedido, abrir e gerar sem mexer devolve o arquivo idêntico.
5. **Visões que o modelo de finanças habilita**, em qualquer pedido que tenha os campos: na Visão geral, **Régua do time** (Comprometido e prioridades, com o que está sem classificação), **Fornecedores** (concentração, parte dos 5 maiores) e, até a 1.6.1, **Líder › responsável** (retirado a pedido; a leitura por responsável ficou no Decidir); no Decidir e no Comparar A-B, agrupar por classificação, fornecedor e responsável.

## Consequências

- Finanças recebe o arquivo no formato que já consolida, e quem revisa continua com a base completa (decisões, comentários, campos de origem) no modelo da Remessa.
- O validador reconhece o modelo e confere o schema de finanças (`modelo-financas/1`), que fica nos contratos para outras soluções.
- Limites: o **realizado do ano corrente** ("Real Jan-Nov" da planilha de finanças) não vem no JSON, então não entra na comparação; o grupo renomeado na Revisão pode sair de uma lista fechada da planilha de finanças; o modelo não tem OPEX/CAPEX, então tudo dele conta como OPEX.
