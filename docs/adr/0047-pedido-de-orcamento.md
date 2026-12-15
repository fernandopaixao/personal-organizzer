# ADR-0047 · Pedido de Orçamento: o time monta o pedido e gera o JSON da Revisão

**Status:** aceita · **Data:** 15/12/2026 · **Origem:** pedido do Fernando: "uma outra versão dessa ferramenta (a Revisão de Orçamento), mas agora focada em gerar o JSON".

## Contexto
A Revisão de Orçamento ([ADR-0046](0046-revisao-de-orcamento.md)) lê um JSON por time no formato `gestao-orcamento-pedido/1`. Até aqui, esse arquivo vinha do sistema do time, convertido por uma IA de de-para, ou era escrito à mão. Times que montam o pedido numa planilha (ou que nem têm sistema) precisam de um caminho simples para chegar ao JSON certo, sem conhecer o dicionário.

## Decisão
1. **Ferramenta própria, `pedido_orcamento.html`** (Pedido de Orçamento 1.0), no pacote ao lado da Revisão, montada de `financas/src/pedido.html` com o núcleo, o tema, a marca e o visual comuns. É a ponta do time; a Revisão continua sendo a ponta de quem decide. As duas não dividem arquivo de trabalho, só o contrato.
2. **Saída única: o contrato `gestao-orcamento-pedido/1`, sem mudança.** O que a ferramenta grava é exatamente o que a Revisão importa. Ela confere o pedido com as mesmas regras do schema (erros impedem a leitura de uma linha; avisos são os campos recomendados) e o teste valida o arquivo gerado com `contratos/validar.js`.
3. **Jornada em quatro passos, cada um com "para que serve" em uma linha:** Sobre o pedido (time, grupo, responsável, ano, moeda), Despesas (tabela editável na própria linha, com detalhe para justificativa, valor por mês, iniciativa, fornecedor, centro de custo e id), Conferir (o que falta, por linha, e como fica o pedido por categoria e objetivo, OPEX/CAPEX, novos, compromissos e ano anterior) e Gerar o JSON (prévia do arquivo, baixar, copiar, gravar direto no arquivo e e-mail `.eml` para quem revisa).
4. **Quatro jeitos de trazer as despesas, combináveis:** digitar; **colar do Excel** (colunas reconhecidas pelo nome do cabeçalho, inclusive meses como "jan/27" ou "01/2027", valores em formato brasileiro, e colunas fora do dicionário guardadas como campo extra); **trazer do plano do time** (`plano.json` do Finanças do Time, aberto ou o cifrado da pasta, com a chave de finanças do time, que não fica guardada; escolhe orçado ou previsão do ano); e **abrir um pedido já gerado** (para continuar ou reaproveitar no ano seguinte).
5. **Nada se perde.** Campos que a ferramenta não conhece (de um pedido aberto ou de colunas extras da planilha) ficam na linha e saem no JSON como chegaram. Abrir um pedido e gerar de novo devolve o mesmo arquivo, a menos da hora de envio. `_revisao` vindo de uma revisão anterior é retirado ao abrir.
6. **Id estável por linha**, gerado com o prefixo do time (`PAG-L01`), para a Revisão manter as decisões quando o time reenvia o pedido.
7. **Recuperação e segurança** iguais às da Revisão: rascunho gravado a cada mudança neste navegador, "Continuar de onde parei", e, se a pessoa escolher, gravação direta no arquivo do pedido (que já é o JSON final). A senha é opcional e protege só o rascunho do navegador: o pedido nunca é cifrado, porque é o arquivo que vai para quem revisa (contrato 06). Começa no modo claro.

## Consequências
- O time não precisa de IA nem de de-para quando monta o pedido do zero ou numa planilha; quem tem sistema próprio continua usando o dicionário.
- Os contratos não mudam (continuam 1.4). O dicionário ganha a indicação de que o Pedido de Orçamento gera o formato.
- Teste próprio na CI: `node financas/testes/teste-pedido.js` (inclui a leitura do JSON gerado pela Revisão).
- O rascunho sem senha fica em claro neste navegador, como na Revisão; os Ajustes dizem isso.

## Ao evoluir
- Pré-configurar o e-mail de quem revisa no HTML entregue a cada time, como já é previsto para a Revisão.
- Ligar a Revisão ao Pedido (por exemplo, devolver ao time o que foi decidido para o pedido do ano seguinte), se o Fernando pedir.
