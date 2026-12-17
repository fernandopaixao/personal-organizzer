# ADR-0048 · Grupo de orçamento com várias linhas, ponto de partida e arquivo revisado por time

*15/12/2026 · aceita · vale para o Pedido de Orçamento 1.1 e a Revisão de Orçamento 1.3 · contratos 1.6*

## Contexto

No orçamento da empresa, um **grupo** (um pacote, uma squad, uma conta) costuma ter **várias linhas de orçamento**: pessoas, licenças, infraestrutura. O dicionário `gestao-orcamento-pedido/1` não tinha onde dizer que linhas pertencem ao mesmo grupo, e o `id` da linha precisava ser único. Quando o sistema de origem mandava o código do grupo no `id`, o Pedido acusava erro, o validador recusava o arquivo e a Revisão juntava as linhas de mesmo `id` numa decisão só.

Depois da revisão, quem revisa também precisa devolver a cada time só o que é dele, além de mandar a base consolidada para quem consolida, e precisa corrigir o nome do grupo e o responsável sem mexer no pedido original.

## Decisão

1. **Campo novo na linha, `grupoOrcamento`** (texto, até 80 caracteres, opcional, pode se repetir): um grupo tem quantas linhas precisar. Campo novo `responsavel` na linha: quem responde pela linha ou pelo grupo; sem ele, vale `origem.responsavel`. Mudança aditiva: o schema continua `gestao-orcamento-pedido/1` e leitor antigo guarda os dois campos como desconhecidos.
2. **`id` repetido deixa de ser erro e vira aviso**, no Pedido, no validador e na Revisão. Na Revisão, cada linha tem a própria decisão: a primeira mantém a chave de sempre (`time|id`) e as seguintes ganham `~2`, `~3` pela ordem no arquivo, o que preserva as decisões já tomadas. O Pedido continua gerando ids únicos (e, ao colar da planilha, troca o código repetido por um id novo), porque o id é o que liga a decisão à linha quando o time reenvia.
3. **Na Revisão, o grupo de orçamento é uma dimensão**: agrupar por grupo no Decidir (com aprovar o grupo e −10% no grupo), coluna da linha, Comparar A-B por grupo, coluna no CSV. No Pedido: coluna **Grupo** na tabela, total por grupo no Conferir, reconhecimento da coluna "Grupo" ao colar do Excel.
4. **Renomear o grupo e trocar o responsável sem alterar o original.** A regra "a ferramenta só acrescenta" continua: o novo nome e o novo responsável do grupo saem em `_revisao.grupoOrcamento` e `_revisao.responsavel`; o novo responsável do time sai em `pedidos[].responsavelRevisado`. O `grupoOrcamento`, o `responsavel` e o `origem.responsavel` originais ficam como chegaram.
5. **Exportar consolidado e por time.** O arquivo consolidado é a base de sempre. O arquivo de um time usa o mesmo formato (`gestao-orcamento-revisao/1`) com só o pedido daquele time, `revisao.recorte = { timeId, time }`, totais do time, prioridade da rodada inteira e sem o orçamento disponível do grupo (que é do grupo, não do time). No Chrome e no Edge, **Baixar um arquivo por time** grava o .json e o .csv de cada time na pasta escolhida; nos outros navegadores, baixa um a um.

6. **Ponto de partida: o orçado do ano anterior.** Campo opcional `orcadoAnoAnterior` na raiz do pedido (total do time, em reais), preenchido no Pedido em **Sobre o pedido**. Na Revisão, o orçado fica na linha de cada time, na tabela **Pedidos recebidos** do Preparar (coluna **Orçado <ano anterior>**, editável), e o total é sempre a soma dos times: um cadastro só, alinhado ao time. A comparação aparece na barra do topo, no Preparar (por time), no Comparar A-B (orçado → solicitado → revisado), no resumo executivo e no exportado (`revisao.orcadoAnoAnterior`, também no arquivo de cada time). É diferente do `valorAnoAnterior` da linha: aquele compara despesa a despesa; este, o tamanho total.

## Consequências

- Quem faz o de-para tem um lugar certo para o código do grupo e não precisa inventar ids únicos para importar.
- Um arquivo de time passa no mesmo validador da base consolidada; quem lê sabe que é um recorte pelo `revisao.recorte`.
- A soma dos arquivos por time é igual à base consolidada (testado em `financas/testes/teste-revisao.js`).
- Grupos com o mesmo nome em times diferentes aparecem juntos ao agrupar por grupo; renomear vale para todas as linhas com aquele nome.

## Revisão em 15/12/2026 (Revisão de Orçamento 1.5, contratos 1.8)

A pedido do Fernando, o **nome do time** e o **responsável** passam a ser corrigidos no Preparar (tabela Pedidos recebidos) e o arquivo exportado sai **com os nomes novos**: `conteudo.origem.time` e `conteudo.origem.responsavel` (no modelo de finanças, o `lider` das linhas que tinham o líder antigo). Para não perder a ligação com o que chegou, os valores originais vão em `pedidos[].origemOriginal`, e `pedidos[].time` traz o nome na revisão. É a única exceção à regra "a ferramenta só acrescenta": nome de grupo de orçamento e responsável do grupo continuam em `_revisao`.

Revisão 1.6 (15/12/2026): o nome do time passa a ser dado **na importação**, antes de juntar, porque o nome define o time (`timeId`): renomear depois só troca o rótulo e não separa arquivos que já foram juntados. O `timeId` original vai em `origemOriginal.timeId` quando muda.

Revisão 1.9 (17/12/2026): arquivos de finanças diferentes nunca caem no mesmo time sozinhos (o líder é o nome padrão e os ids se repetem entre times); o que colidiria chega na importação como "Líder · responsável" ou "Líder · arquivo", e juntar exige dar o mesmo nome. O rótulo do time é único em todas as telas e no resumo executivo.

Revisão 1.8 (15/12/2026): o time de cada despesa é sempre o `timeId` do pedido importado, nunca o nome nem o líder. Mesmo nome com responsáveis diferentes, na importação, vira "Nome · Responsável" (times separados); nas telas, dois times com o mesmo nome levam o responsável no rótulo.
