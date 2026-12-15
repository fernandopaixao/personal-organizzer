# ADR-0046 · Revisão de Orçamento: pedidos dos times, rodada de revisão e decisão final

**Status:** aceita · **Data:** 15/12/2026 · **Origem:** pedido do Fernando: uma versão alternativa e simples do módulo financeiro para revisar os pedidos de orçamento dos times, com criptografia opcional, A-B (solicitado × revisado), envio da base por e-mail, recuperação do trabalho e foco em gestores de grupos.

## Contexto
O Finanças do Grupo controla o ano corrente: soma os planos que os times publicam e compara com o orçamento. A montagem do orçamento do ano seguinte é outro momento: cada time manda um pedido (muitas vezes de um sistema próprio, convertido por uma IA que faz o de-para), a executiva decide linha a linha, envia a revisão e, semanas depois, a empresa devolve o que aprovou de fato. Esse fluxo não cabe no Finanças do Grupo (não há plano mensal, nem pasta compartilhada, nem chave de time) e precisa ser simples para quem decide.

## Decisão
1. **Ferramenta própria, `revisao_orcamento.html`** (Revisão de Orçamento 1.0), no pacote ao lado das outras, montada de `financas/src/revisao.html` com o núcleo, o tema, a marca e o visual comuns. Não lê nem grava a pasta compartilhada.
2. **Entrada por arquivos JSON** no formato `gestao-orcamento-pedido/1` (dicionário em `contratos/06-pedido-de-orcamento.md`). Só `linhas`, `descricao` e `valor` (ou `meses`) são obrigatórios. **Campos desconhecidos são preservados**: o pedido volta idêntico no exportado, só com `_revisao` em cada linha. O `plano.json` dos times (`gestao-financas-plano/1`) também entra, sem de-para.
3. **Jornada em sete passos, cada um com "para que serve" em uma linha.** Os passos 1 a 6 são a **rodada de pedido e revisão** (Preparar, Visão geral, Decidir, Priorizar, Comparar A-B, Fechar a rodada). O passo 7, **Decisão final da empresa**, vem depois da rodada e serve para controlar o que a empresa aprovou de fato. Fica separado no trilho ("Depois da rodada") para não ser confundido com o fechamento da rodada.
4. **Decisão na própria linha, sem pop-up:** Aprovar, Ajustar (valor, "−15%", "480 mil"), Em espera e Reprovar, mais um comentário. As colunas da linha são configuráveis, inclusive com campos do sistema de origem. O detalhe da despesa só mostra informações, e os campos do sistema de origem ficam num bloco recolhido.
5. **Orçamento disponível e objetivos estratégicos são opcionais.** `obrigatorio` no pedido significa **compromisso já assumido** (contrato ou obrigação).
6. **Decisão final (passo 7):** o valor final de cada linha (C) começa igual ao revisado (B). Ele muda por linha, por time, por OPEX/CAPEX ou pelo total da empresa, e mudar um conjunto reparte o novo valor entre as linhas dele, na proporção atual, com arredondamento para reais e sem sobra. O total da empresa é opcional: em branco, vale a soma das linhas. A e B nunca mudam. O exportado ganha `decisaoFinal` e `_revisao.valorFinal`.
7. **Resumo executivo em uma página** (HTML autossuficiente, imprime em PDF). Mostra só valores, sem limites e sem o que foi pedido: o orçamento, OPEX e CAPEX, os compromissos já assumidos (com o percentual do orçamento alinhado a eles) e um painel interativo de onde está o dinheiro: barras por objetivo ou por time, separadas em OPEX e CAPEX e com a parte de compromissos destacada, uma matriz time × objetivo e um filtro Tudo/OPEX/CAPEX. Clicar numa barra ou célula abre o detalhe até o nome de cada linha (desde a 1.1.0, no lugar do diagrama de fluxo da 1.0). Quando as linhas trazem `valorAnoAnterior`, o resumo compara ano x ano: a variação considera só as despesas que já existiam, as sem valor anterior contam como novas e as reprovadas ficam na base do ano anterior, para o corte não sumir da conta. Há uma versão da rodada (passo 6) e uma da decisão final (passo 7).
8. **Envio:** um e-mail `.eml` pronto para o Outlook (`X-Unsent`), com a base JSON, o CSV e o resumo anexados. O plano B é `mailto` mais os downloads. Sem servidor e sem rede (ADR-0001).
9. **Recuperação:** cada mudança é gravada na hora neste navegador e, se a pessoa escolher, num arquivo de trabalho no disco. Recarregar a aba volta ao mesmo passo, e reabrir mostra "Continuar de onde parei".
10. **Criptografia opcional**, uma exceção consciente à [ADR-0003](0003-criptografia-sempre.md). O pedido de orçamento chega em claro (vem de outro sistema e vai por e-mail para quem consolida), então cifrar só o rascunho seria uma escolha da pessoa, não uma garantia. Com a senha ligada (Ajustes), o rascunho do navegador e o arquivo de trabalho usam a cifra local da solução (`gestao-local-cifrado/1`, PBKDF2 600 mil + AES-GCM). Os arquivos exportados para envio nunca são cifrados.
11. **Começa no modo claro.** `<html data-tema-padrao="claro">` faz o tema começar no claro quando a pessoa ainda não escolheu. O "Automático" escolhido de propósito passa a ficar gravado (`gestao.tema = 'auto'`) e continua valendo em todas as ferramentas.

## Consequências
- Os contratos ganham `gestao-orcamento-pedido/1` e `gestao-orcamento-revisao/1` (contratos 1.4, aditivo). Eles ficam fora da pasta compartilhada e não são cifrados, mas têm schema, exemplos e regra no validador.
- A IA do de-para tem um dicionário e um texto pronto de instrução. O que ela não souber mapear continua no arquivo e volta no exportado.
- Rascunho sem senha fica em claro neste navegador. O texto dos Ajustes diz isso, e a pessoa decide.
- Teste próprio na CI: `node financas/testes/teste-revisao.js`.

## Ao evoluir
- Ler a base revisada no Finanças do Grupo (orçamento do ano seguinte como teto inicial) é o próximo passo natural, se o Fernando pedir.
- O endereço de destino do e-mail pode vir embutido no HTML (marcador `/*EMAIL*/`), como a pré-configuração das outras ferramentas.
