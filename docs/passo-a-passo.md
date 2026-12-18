# Passo a passo · como lidar com a solução

*17/12/2026 · Remessa · Central v15.22, Quadro do Time 2.9.0, Hub 2.4.2, Finanças do Grupo 1.7.2 e do Time 1.5.2, Revisão de Orçamento 1.10.0, Pedido de Orçamento 1.2.0, Mapa de Férias 1.5.2 (dentro da Central), assistente 2.9.0, contratos 1.8 · visual experimental em `experimental/`*

Guia prático, na ordem em que as coisas costumam acontecer. Cada seção é independente. Antes de começar: use **Edge ou Chrome** no computador, abrindo o arquivo com dois cliques (não pela pré-visualização do Outlook, Teams ou OneDrive, nem de dentro do .zip), e tenha à mão um **cofre de senhas** (o gerenciador de senhas da empresa).

**Sumário**
1. [Montar a solução pela primeira vez](#1-montar-a-solução-pela-primeira-vez)
2. [Cadastrar um time e entregar a ferramenta](#2-cadastrar-um-time-e-entregar-a-ferramenta)
3. [Primeiro uso do Quadro do Time (time)](#3-primeiro-uso-do-quadro-do-time-time)
4. [Rotina diária do gestor](#4-rotina-diária-do-gestor)
5. [Rituais: 1:1, fóruns e reunião de status](#5-rituais-11-fóruns-e-reunião-de-status)
6. [Compartilhar o portfólio e conciliar com os times](#6-compartilhar-o-portfólio-e-conciliar-com-os-times)
7. [Usar os agentes de reuniões, chats e e-mails](#7-usar-os-agentes-de-reuniões-chats-e-e-mails)
8. [Finanças: do lançamento ao consolidado](#8-finanças-do-lançamento-ao-consolidado)
9. [Atualizar para uma versão nova](#9-atualizar-para-uma-versão-nova)
10. [Trocar de computador](#10-trocar-de-computador)
11. [Uma chave vazou](#11-uma-chave-vazou)
12. [Problemas comuns](#12-problemas-comuns)
13. [Férias: do gestor à liderança](#13-férias-do-gestor-à-liderança)
14. [Integrar outra solução pelos contratos](#14-integrar-outra-solução-pelos-contratos)
15. [Experimentar o visual novo](#15-experimentar-o-visual-novo)
16. [Revisar os pedidos de orçamento dos times](#16-revisar-os-pedidos-de-orçamento-dos-times)

---

## 1. Montar a solução pela primeira vez

0. Descompacte o **.zip da solução** (`gestao-solucao-AAAA-MM-DD.zip`) numa pasta qualquer; ele traz o `inicio.html`, as ferramentas, a documentação e um LEIA-ME. Para mostrar a solução a alguém antes de começar, abra `apresentacao.html`.
1. Crie uma **pasta pessoal**, só sua, de preferência dentro do **seu OneDrive** (por exemplo `OneDrive - Empresa\GestaoPessoal`). Ela é o seu backup se trocar de computador. Não use a pasta compartilhada com os times.
2. Garanta que a **biblioteca do SharePoint** do grupo (`Gestao-Compartilhado`) está sincronizada no seu computador pelo OneDrive. Depois, clique com o botão direito na pasta e escolha **Sempre manter neste dispositivo** (Windows: no Explorador de Arquivos; Mac: no Finder). O ícone vira um círculo verde cheio. Sem isso, os arquivos ficam só na nuvem e as ferramentas não leem o que os outros publicam. Vale fazer o mesmo na sua pasta pessoal.
3. Copie `inicio.html` para a pasta pessoal e abra com dois cliques. As boas-vindas (**Vamos montar sua Remessa**) explicam o nome da solução: envelopes lacrados numa caixa postal.
4. **Perfil:** responda **Você lidera times?** (2 ou mais, 1, ou não) e **O que você quer organizar?** (tarefas, finanças ou os dois).
5. **Chaves:** se o seu líder mandou chaves (`GK1.…`), escolha **Sim, recebi**, cole uma por linha, clique **Conferir chaves** e informe o nome da pasta sincronizada que ele indicou. O assistente mostra o que cada chave é. Sem chave, escolha **Não, ainda não**: dá para colar depois dentro de cada ferramenta.
6. **Dados:** nome, prefixo de código, ano fiscal e moeda. Com chave, o identificador já vem dela e fica travado. O gestor lista os times que lidera.
7. Em **Pastas**, escolha a pasta pessoal e a pasta compartilhada. Se a ferramenta avisar que a pasta pessoal parece ser a compartilhada, escolha outra.
8. Em **Senha**, crie a senha, **guarde no cofre** e marque "Já guardei no cofre".
9. Em **Pronto**, a pasta pessoal passa a ter os HTMLs, os arquivos cifrados (já com as chaves), o `hub.html` e o `onde-fica-cada-coisa.html`. A tela explica os **dois tipos de arquivo**: o pessoal, cifrado com a sua senha e numa pasta só sua, e os comuns, cifrados com a chave de cada time na pasta compartilhada. Siga os **próximos passos** do seu perfil.
   Se você lidera vários times, o assistente já gerou a **chave de cada time** (tarefas e finanças) e a pasta `para-os-times/<time>/`: copie cada chave para o cofre com os botões da tela e mande cada pasta ao responsável por mensagem direta ou e-mail.
10. Abra o hub como diz o quadro **Agora abra o hub** no fim da tela: feche o assistente, abra a pasta pessoal no Explorador de Arquivos e clique duas vezes em `hub.html` (Edge ou Chrome). Digite a senha uma vez: ela vale para todas as ferramentas abertas pelo hub. (O assistente não tem mais botão para abrir o hub: aberto de outra pasta, o navegador não deixava o hub abrir com os links funcionando.) Cada ferramenta aberta pelo hub abre sozinha o seu arquivo, com a pasta sincronizada ligada: não precisa escolher pasta nem colar chave neste computador. Em outro computador, cada ferramenta pede a pasta pessoal uma vez. A partir de agora o hub é a sua tela inicial; no dia a dia, abra o `hub.html` da pasta pessoal (dica: crie um atalho).

**Atalho: Estou com sorte.** Na primeira tela do assistente, quem lidera times pode clicar **Estou com sorte**:
1. Preencha o nome do grupo, o seu nome, os times (um por linha, com o prefixo se quiser), o ano e a moeda.
2. Escolha a pasta pessoal (só sua, **já dentro do seu OneDrive**, por exemplo `OneDrive - Empresa\GestaoPessoal`) e crie a senha.
3. Responda **Sua liderança também usa a Remessa?**: *não*; *sim, gere agora a chave do meu grupo*; ou *sim, ela já me mandou a chave* (cole a chave).
4. Clique **Gerar tudo** e confirme o aviso de cofre das chaves. Todas as chaves de integração ficam prontas e já dentro dos arquivos.
5. A tela final é um **passo a passo em quatro passos, com um desenho em cada**:
   - **Sua mesa** (pasta pessoal): o que fica com você e não vai pelo correio (hub, Central, Finanças do Grupo e os seus `.json`, cifrados com a sua senha).
   - **Remessas para os times**: cada `para-os-times/<time>/` é um envelope já lacrado com a chave do time. A tabela diz quem recebe cada arquivo: `quadro_<time>.html` é para todo o time; `financas_<time>.html` só para quem cuida do dinheiro do time. Mande a pasta ao responsável por mensagem direta ou e-mail, nunca pela pasta compartilhada.
   - **Remessa para a liderança**: com a chave gerada, mande `para-a-lideranca/LEIA-ME.txt` à liderança (traz a chave e onde ela cola); com a chave colada, não há nada para mandar. O que sobe é o consolidado de finanças e as férias do grupo, em `grupos/<grupo>/`.
   - **Aponte a caixa postal**: a única escolha que falta. Sincronize a pasta do SharePoint, marque **Sempre manter neste dispositivo** e clique **Apontar a pasta sincronizada**. O assistente cria as subpastas, atualiza os envelopes dos times com o nome da pasta e deixa a Central, o hub, as finanças e as férias apontando para ela.
6. Siga o checklist e abra o `hub.html` da pasta pessoal, como diz o quadro **Agora abra o hub** no fim da tela.
7. O time abre o `quadro_<time>.html` ou o `financas_<time>.html` e cria a própria senha: a chave já está dentro. As férias de todos ficam na página **Férias** da Central, cadastradas por você: o time não recebe ferramenta de férias.

**Gestor: equipar cada time com o assistente.** Se preferir que o time rode o próprio assistente, depois de gerar as chaves dos times (seção 1 ou 2), mande a cada time o `inicio.html` e, por mensagem direta, a chave e o nome da pasta sincronizada. O responsável abre o assistente, escolhe "Sim, lidero 1 time", cola a chave e sai com o Quadro e/ou o Finanças do Time prontos. É o caminho recomendado; gerar o HTML do time pela Central (seção 2) continua valendo.

## 2. Cadastrar um time e entregar a ferramenta

**Tarefas (Quadro do Time)**
Times criados pelo assistente já têm prefixo, pasta e chave: pule para o passo 3.
1. Na Central, **Times › + Time**: o nome basta (prefixo e pasta podem ficar em branco).
2. Abra o time: o aviso em destaque mostra **Gerar chave de integração**. Um clique gera a chave e, se faltar, define a pasta e o prefixo (dá para mudar em **Editar time**). **Guarde no cofre**.
3. Ainda no cartão da chave, clique **Criar o quadro do time na pasta** (precisa da pasta compartilhada conectada em **Integração**): a Central grava `times/<time>/quadro/quadro-do-time.json`, cifrado com a chave do time, com o nome e as pessoas do time. Times criados pelo assistente com a pasta compartilhada ligada já têm esse arquivo. Pode clicar de novo quando entrar gente no time: o que o time fez no quadro continua.
4. Na aba **Integração** do time, clique **HTML do time (com a chave)** (a tela mostra o aviso de cofre). Prefira enviar a chave separada do HTML.
5. Envie o HTML ao responsável e, **à parte, por mensagem direta no Teams ou por e-mail**, o texto da chave (`GK1.…`). Nunca coloque a chave na pasta compartilhada.
6. No hub, **Importar da Central** para poder mandar post-its a esse time.

**Finanças (Finanças do Time)**
1. No Finanças do Grupo, **Times**: cadastre o time, defina o **teto de cada ano** e a diretriz, e clique **Gerar chave** (chave de finanças, diferente da de tarefas).
2. **Publicar diretriz** para que o time veja tetos e categorias.
3. **Gerar HTML** de finanças do time e envie ao responsável financeiro, com a chave à parte (ou mande o `inicio.html` com a chave, como na seção 1).
4. No hub, **Importar do Finanças do Grupo**: os times e as chaves de finanças entram no hub, que passa a mostrar o plano de cada time na **Visão dos times**.

## 3. Primeiro uso do Quadro do Time (time)

1. Salve o HTML recebido numa pasta só sua (de preferência no seu OneDrive, nunca na pasta compartilhada) e abra no Edge ou Chrome.
2. Clique **Abrir o quadro do time na pasta compartilhada** (2.9). Se o HTML não trouxe a chave, cole a chave do time (`GK1.…`) que o gestor mandou. Escolha a pasta sincronizada (`Gestao-Compartilhado`). **Não há senha pessoal**: o quadro do time é cifrado com a chave do time.
3. Responda **Quem é você neste quadro?** (as pessoas do time já aparecem na lista).
4. Pronto: você grava só o seu arquivo em `times/<time>/quadro/`, e o Quadro traz o que os outros mudaram a cada 20 s. Já tinha um quadro com senha? Abra como antes e use **Ajustes › Arquivo de dados › Passar para a pasta do time**. Se aparecer "Ainda não há quadro do time nesta pasta", peça ao gestor para clicar **Criar o quadro do time na pasta** na Central.
5. Em **Iniciativas**, ligue os épicos do time às iniciativas que vieram da Central, ou use **Trazer** para as que ainda não têm épico. Para criar uma iniciativa do time, clique **+ Iniciativa do time**: o formulário (2.4) pede o nome e mostra as iniciativas da Central como opções (escolher uma preenche o nome; as que já têm épico ficam apagadas), a previsão com atalhos (+2 semanas, +1 mês, +3 meses) e, ao lado, situação, link e a primeira atualização de status. **Criar iniciativa** ou Ctrl+Enter cria; Esc fecha.
6. Para agrupar cards, use **features** (2.5): no detalhe da iniciativa, **+ Feature do time** cria uma feature (nome, responsável, prazo); **+ Card nesta feature** cria o card já dentro dela. No card, o campo **Feature** mostra as da Central e as do time. O gestor vê a feature e os cards dela na Central, embaixo da iniciativa. Card antigo do tipo feature: abra e clique **Transformar em feature**.
7. Pronto: cada movimentação de card publica o backlog sozinha. Ao **fechar a sprint**, confirme a publicação das métricas.
8. Para chamar o resto do time, envie o mesmo HTML e a chave por mensagem direta. Cada pessoa repete os passos 1 a 3 e abre o mesmo quadro.
9. **Refinar com o time** (2.6): abra **Refinamento** no menu do topo e compartilhe a tela.
   - **Organizar:** escolha a feature na árvore à esquerda. Para mudar entregáveis de feature, marque os cards e arraste para outra feature da árvore, ou tecle **M** e escolha no formulário. Use **Dividir** (um card vira vários, um por linha) e **Juntar** (vários viram um). Errou? **Desfazer** ou Ctrl+Z. Ideias novas entram pela caixa **Nova ideia…** da coluna **Sem feature**. Feature nova: **+ Feature do time** embaixo da iniciativa.
   - **Refinar:** passe feature por feature (‹ anterior / próxima ›), digite o tamanho na tabela e abra cada card para escrever os **critérios de aceite** e marcar o **pronto para sprint**. Os itens do pronto são do time: **Ajustes › Refinamento**.
   - **Desenhar sprints:** a grade mostra cada feature nas próximas sprints. Arraste os cards entre as sprints até nenhuma passar da capacidade (barra âmbar) e confira a coluna **Previsão × prazo**: vermelho é feature que termina depois do prazo da Central. Mexer na sprint em andamento pede confirmação.
   - **Planejar a sprint:** escolha a próxima sprint, escreva o **objetivo**, confira a capacidade, use **Trazer** nos cards prontos e clique **Iniciar sprint** (depois de fechar a atual em **··· › Sprints**). Ao fechar uma sprint, marque se o objetivo foi atingido e escreva uma linha sobre ela.
   - **Resumo:** marque quem participou, escreva decisões e o próximo refinamento e clique **Copiar para o Teams e encerrar**.
   - O gestor vê as features novas do time na conciliação da Central; critérios e pronto ficam só no time.
   - A sprint vai para a Central sozinha (2.8): o desenho e a sprint em andamento seguem com o backlog a cada movimentação; o resultado (objetivo atingido, a linha, compromisso × cumprido) segue quando você fecha a sprint e confirma **Publicar** as métricas.
10. **Exportar os dados em claro** (2.5): **Exportar** na barra do quadro (ou Ajustes › Exportar dados legíveis), escolha **Planilha dos cards (.csv)** ou **JSON legível**, marque **Entendo que o arquivo sai sem criptografia** e clique **Exportar sem cifra**. Guarde o arquivo numa pasta só sua e apague quando não precisar mais; nunca na pasta compartilhada. Para backup, use **Baixar cópia cifrada**.

## 4. Rotina diária do gestor

1. Abra o `hub.html`. O seu arquivo do hub já vem escolhido no passo **1 · Arquivo** (se não vier, clique **Escolher o arquivo** e aponte a sua pasta pessoal); digite a senha no passo **2 · Senha**. É a única vez no dia.
2. Leia o **cockpit**: a frase do dia no topo, os cards da **Visão geral** (meu dia, delegadas, iniciativas, fora hoje, finanças, quadros) e a lista **Pede sua atenção**. Clique num item para abrir a ferramenta certa.
3. Desça até **Times e post-its** para ver, por time, iniciativas no prazo, bloqueios, métricas do quadro, finanças e **quem publicou**.
4. Abra a **Central** pelo hub (menu do topo ou o módulo). A página **Hoje** mostra atrasos, 1:1 da semana, fóruns dos próximos 7 dias, iniciativas pedindo atenção e o cartão **Dos times**.
5. Se o cartão **Dos times** mostrar uma **nova remessa**, vá em **Integração › Remessas**, revise a prévia e aplique.
6. Registre e delegue em **Tarefas** (tecla 2). A barra rápida aceita texto livre.
7. Para mandar um recado a um time, volte ao hub (**← Hub**), clique **Novo post-it**, escolha o(s) time(s) e, se quiser, a pessoa e o "mostrar até". Depois acompanhe o **Visto por…**.

**Uma senha por dia.** Abra o hub com a senha do cofre e abra as outras ferramentas pelos links dele. O Finanças do Grupo e o Finanças do Time abrem sem pedir a senha de novo; a Central (15.10) entra direto quando o navegador já liberou o arquivo, e senão fica com o arquivo escolhido e a senha preenchida e pede um clique em **Abrir**. A senha fica só na memória das janelas abertas e some ao fechar ([ADR-0029](adr/0029-uma-senha-por-sessao.md), [ADR-0035](adr/0035-hub-cockpit-de-gestao.md)).

**Se a Central tem outra senha.** O cockpit mostra "A Central usa outra senha". Clique **Digitar a senha da Central** uma vez: o hub passa a mostrar o resumo dela e os links do hub para a Central levam essa senha até você encerrar a sessão. Se o hub não achar o arquivo da Central, clique **Escolher o arquivo da Central**.

**Sair do computador.** Clique **Encerrar sessão** no topo do hub: ele grava o que falta e esquece as senhas. Feche também as abas das ferramentas que abriu.

## 5. Rituais: 1:1, fóruns e reunião de status

**1:1**
1. **1:1** (tecla 3): escolha a pessoa na lista.
2. Revise a aba **Pauta** (seus itens, itens dos agentes, combinados abertos e sugestões).
3. Clique **▶ Iniciar 1:1** para o modo **Em conversa**: anote, crie combinados e tarefas.
4. Ao encerrar, **copie o resumo** e envie por e-mail ou Teams.

**Fóruns**
1. **Fóruns** (tecla 6): escolha o fórum na lista lateral.
2. Em **Pautas**, marque o que foi discutido (o resto passa sozinho para a próxima ocorrência).
3. Registre **decisões** e **compromissos** (quem, o quê, até quando). Compromissos viram tarefas.
4. Em **Acordos**, copie ou imprima a folha para compartilhar.

**Reunião de status do time**
1. **Times** (tecla 7): abra o time e vá em **Reunião de status** (ou, no fórum do time, **Conduzir como reunião de status**).
2. O status vem pré-preenchido com o que o time publicou; o downstream aparece abaixo de cada feature.
3. Registre a atualização e gere a **folha para o Teams**.

**Acompanhar a sprint dos times (15.19)**
1. Em **Times**, abra o time e clique na aba **Sprints** (ou clique na linha da sprint no card do time em **Hoje**, ou num aviso do cartão **Sprints dos times**).
2. Leia a sprint em andamento: objetivo, compromisso, feitos, o que entrou e saiu e os bloqueados.
3. Confira **Previsão × prazo**: feature em vermelho termina depois do prazo da Central. Converse com o time; quem muda o desenho é ele, no Quadro.
4. Em **Sprints fechadas**, acompanhe o compromisso cumprido e o objetivo atingido de cada sprint. "Sem métricas publicadas" quer dizer que o time fechou a sprint e ainda não publicou as métricas: peça para ele publicar no Quadro (**··· › Central › Publicar métricas**).

## 6. Compartilhar o portfólio e conciliar com os times

1. Em **Iniciativas**, cadastre a iniciativa (código gerado com o prefixo do time), as features e as fases.
2. Marque como "não compartilhar" o que deve ficar só com você.
3. Em **Integração › Compartilhar**, revise o que é novo, alterado ou sai, e clique **Compartilhar**.
4. Quando o time publicar épicos ou itens sem vínculo, vá em **Integração › Conciliação**:
   - **Unir** o épico a uma iniciativa da Central, **Trazer para a Central** ou **Ignorar**;
   - **Ligar** o item a uma feature, **Criar feature** ou **Ignorar**; uma **feature do time** (◆, com a contagem de cards) ligada ou criada aqui leva todos os cards dela junto (15.18);
   - **Desfazer** uma união, se necessário.
5. Compartilhe de novo para que o time receba os vínculos.

## 7. Usar os agentes de reuniões, chats e e-mails

1. Na Central, **Importar e agentes › Prompts para agentes**, escolha o prompt (ata, preparar 1:1, pautas, status…). Ele já vem com o contexto atual.
2. Cole o prompt no agente, junto com a reunião, o chat ou o e-mail.
3. Copie o **JSON** que o agente devolver.
4. Em **Importar JSON**, cole ou escolha o arquivo e revise a **prévia**.
5. Desmarque as linhas que não quer trazer (por exemplo, uma tarefa que o agente entendeu errado). Elas ficam riscadas na prévia e não entram; marque de novo para trazer. Em listas grandes, use **Descartar todos** no grupo e marque só o que quer.
6. Aplique. Reimportar o mesmo conteúdo não duplica nada.
7. Para séries de reuniões do Outlook, importe o `.ics` e associe cada série a um fórum ou 1:1 na prévia.

## 8. Finanças: do lançamento ao consolidado

**No time (Finanças do Time)**
1. **Plano › Plano mês a mês:** crie as linhas (categoria, centro de custo, OPEX/CAPEX, iniciativa opcional) e o orçado por mês. O "orçado mensal" de uma linha pode se repetir nos anos seguintes do plano.
2. **Plano › Contratos:** cadastre os compromissos recorrentes; eles geram o previsto dos meses seguintes.
3. **Lançamentos:** registre cada gasto numa linha do plano.
4. **Painel › Hoje:** leia os cards (folga ou excesso contra o orçado, ritmo do realizado, mês atual, teto), a curva do ano e "Onde vai o dinheiro".
5. **Painel › Futuro e cenários:** simule um cenário "e se" e use **Aplicar ao previsto** se for o caso.
6. Fim do mês: **Plano › Fechar mês**.
7. **Publicar para o grupo** (topo) ou **Ajustes › Grupo e pasta › Ver o que vai** e **Publicar plano**. Só o agregado por mês e linha vai para a pasta, com todos os anos do horizonte.

**Planejar mais de um ano**
1. No topo, **+ Adicionar ano…** e escolha começar vazio ou copiar o previsto/orçado do ano anterior com um reajuste em %.
2. Troque o ano no seletor do topo para editar o mês a mês daquele ano, ou use **Plano › Todos os anos** para ver linhas × anos (clique num ano para abrir o mês a mês).
3. Em **Painel › Futuro e cenários**, o card **Vários anos** mostra o total por ano e a variação contra o ano anterior.
4. Na virada do ano, em **Ajustes › Time e segurança**, mude o **ano base** para o novo ano. Tirar um ano do horizonte não apaga os valores.

**No grupo (Finanças do Grupo)**
1. Em **Ajustes**, informe o **orçamento aprovado de cada ano**; em **Times**, o teto de cada time por ano, e **Publicar diretriz**.
2. **Painel › Planos recebidos:** revise os planos novos de cada time e clique **Aplicar** (ou **Aplicar todos**). Confira a **Saúde da soma**.
3. **Painel › Consolidado:** escolha o ano no topo e leia os cards e as barras por time; a tabela **Por ano** mostra o horizonte inteiro; exporte CSV se precisar.
4. **Painel › Versões:** ao aprovar um orçamento ou reforecast, **Fechar versão**; depois, compare com hoje no ano em exibição.

**Consolidar em níveis (gestor → liderança)**
1. **Liderança:** em **Times › + Grupo de outro gestor**, cadastre o gestor com o mesmo identificador do grupo dele, gere a chave de finanças dele e mande por mensagem direta.
2. **Gestor:** cole a chave em **Ajustes › Nível acima · sua liderança** (se você montou pelo assistente com essa chave, ela já está lá).
3. **Gestor:** clique **Publicar para a liderança**, confira o que sobe (totais por ano e unidades que entram ou ficam de fora) e confirme.
4. **Liderança:** em **Painel › Planos recebidos**, aplique o consolidado do gestor; ele soma ano a ano como uma unidade.
5. **Liderança:** defina o teto do gestor por ano e **Publicar diretriz**; o gestor vê o teto no card do nível acima.

**Ver as finanças dos times na Central (15.5 e 15.6, só leitura)**
1. Na Central, vá em **Integração › Pasta e chaves** e confira se a pasta compartilhada está conectada.
2. Clique **Chaves do Finanças do Grupo**, escolha o arquivo `financas-grupo-<grupo>.json` e digite a senha dele. A Central só lê as chaves de finanças dos times; os times entram pela pasta (`pagamentos`, `cartoes`…). Para um time só, use **Chave de finanças** na linha do time e cole a chave `GK1.<time>-fin-…`.
3. A Central lê o plano publicado por cada time e o teto da diretriz. Depois disso, **Atualizar da pasta** traz os planos novos.
4. Leia o card **Finanças dos times** na Hoje e a linha de finanças no card de cada time. Na reunião de status, o bloco **Finanças** aparece quando o time passou do teto ou não publica o plano há mais de 35 dias.
5. **Custo por iniciativa (15.6):** no Finanças do Time, marque cada linha do plano com o código da iniciativa (`PAG-042`) ou da feature (`PAG-042.F2`). Na Central, a lista de Iniciativas mostra o previsto do ano ao lado do código, e o painel da iniciativa ganha a aba **Finanças**: orçado, previsto, realizado e folga, com uma barra por time. A soma inclui todos os times que marcaram linhas com o código.
6. Em **Integração › Conciliação**, o cartão **Códigos nas finanças do time sem iniciativa na Central** lista os códigos que não batem com nenhuma iniciativa. Corrija o código no Finanças do Time, ou crie ou una a iniciativa na Central.
7. Para mudar orçamento, teto ou plano, continue no Finanças do Grupo ou no Finanças do Time: a Central não grava nada de finanças.

**Liderança: ver os gestores no hub (Hub 1.3)**
1. No hub da liderança, clique **Importar do Finanças do Grupo**, escolha o arquivo do Finanças do Grupo da liderança e digite a senha dele.
2. Cada gestor cadastrado como **Grupo de outro gestor** entra como um card "gestor", com o consolidado que ele publicou (`grupos/<grupo>/financas/`).
3. O painel do topo vira **Visão dos gestores**: previsto, realizado e barras por gestor.

## 9. Atualizar para uma versão nova

1. Baixe o **.zip** novo e **substitua** os HTMLs antigos na pasta local (mesmo nome, se possível, para o hub encontrar).
2. Abra e escolha **o mesmo arquivo de dados** de sempre.
3. Se o formato mudou, a ferramenta migra sozinha e **baixa um backup** do arquivo anterior. Guarde o backup até confirmar que está tudo certo.
4. Confira a versão em **Onde estou?** (a Central também mostra na barra lateral).
5. Tinha o `ferias.html` (Mapa de Férias separado)? Ele não vem mais no pacote desde a Central 15.11: o gestor traz o arquivo antigo em **Central › Férias › Trazer do Mapa de Férias separado** e depois pode apagar o HTML. As pessoas dos times não precisam fazer nada ([ADR-0036](adr/0036-ferias-so-o-gestor-cadastra.md)).

## 10. Trocar de computador

1. Se a sua pasta pessoal está no seu OneDrive, ela já está no computador novo: entre no OneDrive e espere sincronizar. Senão, copie a **pasta pessoal inteira** do computador antigo (ou baixe uma cópia de cada arquivo: **Ajustes › Baixar cópia cifrada** nas Finanças e **Baixar cópia** nos Ajustes do Quadro).
2. Feche as ferramentas no computador antigo: use um computador de cada vez, para o OneDrive não criar cópia de conflito.
3. Sincronize a biblioteca `Gestao-Compartilhado` pelo OneDrive e marque-a como **Sempre manter neste dispositivo** (botão direito na pasta).
4. Abra o `hub.html` e cada ferramenta com a **senha do cofre**; reconecte as pastas quando o navegador pedir.
5. No Quadro e em Finanças do Time, informe o novo nome de computador. Você passa a gravar um arquivo novo (`<você>-<computador novo>.json`); o antigo continua sendo lido.

## 11. Uma chave vazou

1. **Gestor:** na Central, **Integração › Pasta e chaves**, clique **Vazou: trocar chave** no time afetado; a chave antiga deixa de abrir os arquivos na hora e uma nova é gerada (para finanças, o mesmo em Finanças do Grupo › Times › **Revogar chave**).
2. Envie a nova chave ao responsável por mensagem direta.
3. No hub, importe as chaves da Central de novo.
4. **Time:** cole a nova chave em **··· › Central** (Quadro) ou em **Ajustes › Grupo e pasta** (Finanças do Time). A próxima publicação já sai com a chave nova.

Os outros times não são afetados.

## 12. Problemas comuns

| Sintoma | Causa provável | O que fazer |
|---|---|---|
| "Senha incorreta" | Senha diferente da guardada | Tente a do cofre; não há recuperação |
| Ferramenta diz que o arquivo é de outra ferramenta | Arquivo errado | Abra no HTML indicado na mensagem |
| Aviso "cópia de conflito encontrada" | O OneDrive gravou duas versões | Aceite a resolução; a ferramenta fica com a maior revisão |
| Time não aparece como atualizado no hub ou na Central | Sincronização do OneDrive atrasada, pasta só na nuvem, ou time sem chave | Botão direito na pasta compartilhada › **Sempre manter neste dispositivo**; espere alguns minutos; confira a chave e a pasta em **Onde estou?** |
| Post-it não chegou ao Quadro | Atraso de sincronização, post-it vencido ou chave errada | Confira o "mostrar até" e a chave do time no hub |
| ← Hub abre uma aba nova | O hub não estava aberto | Normal; abra as ferramentas sempre a partir do hub |
| Hub não acha as ferramentas | O hub não está na mesma pasta dos HTMLs | Mova o `hub.html` para a pasta local das ferramentas |
| Não consigo gravar | Navegador sem File System Access API ou pasta sem permissão | Use Edge ou Chrome e autorize a pasta de novo |
| Aviso vermelho "Daqui não dá para abrir pastas" e os botões não seguem | O arquivo foi aberto no Safari, no Firefox, no celular ou numa pré-visualização (Outlook, Teams, OneDrive, SharePoint, biblioteca de outro aplicativo) | Faça o que o aviso diz: baixe o arquivo para uma pasta só sua e abra com dois cliques, ou botão direito > **Abrir com** > Microsoft Edge ou Google Chrome. A última linha do aviso mostra o navegador e o endereço detectados |
| Aviso para extrair o .zip | O HTML foi aberto de dentro do .zip ou de um anexo (pasta temporária) | Botão direito no .zip > **Extrair tudo**, leve a pasta para um lugar só seu e abra o HTML de lá |
| Quero a tela escura (ou ela ficou escura sem eu pedir) | O tema está em Automático e segue o sistema | Clique no botão redondo no canto inferior direito (na Central, também no botão **Preferências** do topo) e, em **Modo**, escolha **Claro**, **Escuro** ou **Automático**. Fica salvo só neste computador e vale para todas as ferramentas |
| A tela tem cor e decoração demais para mim | O estilo padrão é o **Remessa**, com trilho e faixas marinhas | No painel **Preferências** (botão redondo do canto ou Ajustes da ferramenta), em **Estilo visual**, escolha **Sereno**: mesmas telas e informações, sem gradiente, faixas nem sombras. Vale com claro e escuro; para voltar, escolha **Remessa** |
| Prefiro o visual de antes (trilho branco com siglas) | Desde a Central 15.20 o padrão é o estilo **Remessa** | Em **Preferências › Estilo visual**, escolha **Clássico**. Para o visual da pasta `experimental/`, escolha **Experimental**: a mesma ferramenta abre lá, com os mesmos dados, e você volta pelo mesmo painel |
| Aviso de que a pasta parece ser a compartilhada | Você escolheu a pasta dos times como pasta pessoal | Escolha uma pasta só sua (de preferência no seu OneDrive) |
| Uma ferramenta pediu a senha mesmo aberta pelo hub | A senha dessa ferramenta é diferente da do hub, ou passaram mais de 90 segundos do clique | Digite a senha do cofre; abra as ferramentas pelos links do hub |

---

## 13. Férias: do gestor à liderança

O **Mapa de Férias** é apoio para enxergar e planejar ausências; o pedido oficial continua na ferramenta da empresa. Fica na página **Férias da Central** ([ADR-0033](adr/0033-ferias-dentro-da-central.md)), sem outro arquivo nem outra senha, e **só o gestor cadastra** (Central 15.11, [ADR-0036](adr/0036-ferias-so-o-gestor-cadastra.md)): as pessoas dos times não usam ferramenta de férias.

**No gestor (Central › Férias)**
1. Na Central, abra **Férias** (menu Pessoas, tecla 5). Na primeira vez, informe o nome do grupo e o identificador, o mesmo das Finanças do Grupo (ex.: `tecnologia`), e clique **Começar**. As pessoas cadastradas na Central entram sozinhas, cada uma com o seu time. Se você já usava o Mapa de Férias separado, clique **Trazer do Mapa de Férias separado**, escolha o `ferias-<grupo>.json` e digite a senha dele: tudo vem para a Central.
2. **Pessoas:** a aba mostra **Você e diretos** e um grupo por time. Marque as férias de cada pessoa pela barra rápida ("Ana 05/01 a 23/01 férias") ou por **+ Ausência**. Para alguém novo, **+ Pessoa** e escolha o time; se cadastrou gente nova na Central, clique **Trazer pessoas da Central**. A página **Hoje** da Central passa a mostrar quem está fora hoje.
3. **Unidades:** todos os times da Central já aparecem. Os que têm pasta e chave de tarefas na Integração também somam o que outra solução publicar em `times/<time>/ferias/`. Para gestores abaixo de você, **+ Grupo de outro gestor** (ou importe das Finanças do Grupo).
4. **Mapa:** leia os cards, o mapa de calor (vermelho = acima do limite) e as semanas mais tranquilas; clique num dia para ver quem está fora. Ajuste o limite em **Ajustes**.
5. **Nível acima:** em **Ajustes**, cole a chave que a sua liderança gerou para o seu grupo (ou **Trazer das Finanças do Grupo**: a mesma chave `GK1.<grupo>-fin-…` serve) e **Publicar consolidado para a liderança**, depois de conferir o que sobe. Quando o consolidado muda, o Mapa avisa para publicar de novo.

**Na liderança**
1. Use a página **Férias** da sua Central, com o seu identificador.
2. **Unidades › + Grupo de outro gestor**, com o identificador do grupo dele. Se você já gerou a chave dele nas Finanças do Grupo, cole a mesma; senão, **Gerar chave para o gestor** e envie por mensagem direta.
3. O consolidado do gestor entra como uma unidade, com a unidade de origem de cada pessoa.

---

## 14. Integrar outra solução pelos contratos

Quando um time ou um gestor par usa uma ferramenta própria e quer aparecer no seu hub ou na visão da liderança. Tudo está em `contratos/` (no repositório e no .zip).

**Quem administra (você)**
1. Cadastre o time (Central, inclusive a página Férias, ou Finanças do Grupo) ou, se você é a liderança, o gestor como unidade **grupo**. Combine o **identificador** (slug) e, para times, o **prefixo**.
2. Gere as chaves que ele vai usar e envie por mensagem direta: tarefas (`GK1.<time>-AAMM`) e/ou finanças (`GK1.<time>-fin-AAMM`) para um time; a chave do grupo (`GK1.<grupo>-fin-AAMM`) para um gestor que vai publicar para a liderança.
3. Envie a pasta `contratos/` e diga por onde começar: `contratos/LEIA-ME.md` e a receita certa em `contratos/05-como-integrar.md` (A: tarefas para a Central; B: finanças do time; C: gestor para a liderança; D: férias; E: post-its).

**Quem integra (a outra solução)**
1. Rode `node contratos/validar.js vetores` com a sua implementação de criptografia (ou use `contratos/referencia/cripto.js`).
2. Monte o conteúdo seguindo o schema e o exemplo do arquivo; confira com `node contratos/validar.js conteudo <arquivo> --como <caminho na pasta>`.
3. Publique seguindo as regras de escrita (um dono, revisão maior, gravação atômica) e confira a pasta real com `node contratos/validar.js pasta <pasta> --chave GK1.…`.

**Conferir do seu lado:** o arquivo aparece na ferramenta que lê (hub, Central e a página Férias dela, ou Finanças do Grupo). Finanças e consolidados entram pela prévia, como os de qualquer time. Se não aparecer, a tabela "Quando algo não aparece" do guia diz a causa provável.

## 15. Experimentar o visual novo

O .zip traz a pasta **`experimental/`** com as mesmas ferramentas num visual novo (trilho marinho, fontes novas). O ícone da aba é o mesmo das atuais. Elas fazem tudo o que as atuais fazem e usam **os mesmos arquivos de dados**.

1. Copie a pasta `experimental/` do .zip para dentro da sua pasta local (ao lado dos HTMLs atuais).
2. Abra o `hub.html` de sempre. Na tela de entrada, no painel azul à esquerda, clique em **Experimentar o visual novo** (a mesma caixa aparece em todas as ferramentas e na primeira tela do assistente).
3. O hub abre de novo, no visual novo. Escolha o mesmo arquivo de sempre, com a mesma senha. As ferramentas que o hub abre daí também são as experimentais.
4. A escolha fica lembrada neste navegador: da próxima vez, o `hub.html` de sempre já abre no visual novo.
5. Para voltar, clique em **Voltar ao visual atual** na tela de entrada. Nada precisa ser convertido. Se a pasta `experimental/` sumir, abra o `hub.html` com `?visual=atual` no fim do endereço.
6. Quer gerar as ferramentas dos times já no visual novo? Use a Central ou o `experimental/inicio.html`: tudo o que eles geram sai no visual novo. O Quadro e o Finanças do Time de um time não trocam pela caixa, porque levam a configuração do time no próprio HTML.
7. O selo "Visual experimental", no canto inferior direito, mostra em qual versão você está.

Achou algo estranho só na versão experimental (uma cor fora do lugar, um texto difícil de ler)? Anote a tela e a ferramenta: o ajuste vai em `experimental/src/` ([ADR-0034](adr/0034-visual-experimental.md)).

---

## 16. Revisar os pedidos de orçamento dos times

Ferramenta: **Revisão de Orçamento** (`revisao_orcamento.html`, no pacote). Detalhes em [funcionalidades, seção 12](funcionalidades.md#12-revisão-de-orçamento-revisao_orcamentohtml-17).

**Antes:** peça a cada time o pedido em JSON. O jeito mais simples para o time é o **Pedido de Orçamento** ([seção 17](#17-montar-o-pedido-de-orçamento-do-time)): ele gera o arquivo certo. Se o sistema do time gera outro formato, entregue à IA do de-para o [dicionário](../contratos/06-pedido-de-orcamento.md): ele traz o texto pronto de instrução. Para conferir um arquivo: `node contratos/validar.js conteudo pedido.json`.

**A rodada (passos 1 a 6):**
1. Abra `revisao_orcamento.html` e clique em **Importar os pedidos dos times** (ou arraste os arquivos para a janela). Confira o relatório: o modelo de cada arquivo (Remessa, plano do time ou modelo de finanças), linhas lidas, avisos e campos preservados. Os arquivos baixados da ferramenta do time de finanças entram como vieram. Antes de clicar em **Importar**, confira o **nome do time** e o **responsável** de cada arquivo: arquivos com o mesmo nome viram um time só; para separar (por exemplo, dois arquivos do mesmo líder), dê nomes diferentes.
2. **Preparar:** se o nome de algum time ou do responsável veio errado, corrija direto na tabela **Pedidos recebidos** (o exportado sai com os nomes novos). Se quiser comparar com o ano anterior, preencha a coluna **Orçado 2026** na linha de cada time, em **Pedidos recebidos** (o total é a soma). Diga se há um orçamento disponível (opcional) e revise os objetivos estratégicos (opcionais; renomeie, junte, crie).
3. **Visão geral:** comece pelos cartões de ação.
4. **Decidir:** as linhas sem pedido para o ano (despesas descontinuadas) ficam ocultas; desmarque **Ocultar … linhas sem pedido** para vê-las. Elas aparecem agrupadas por time na Visão geral e no resumo executivo. Em cada linha, **Aprovar**, **Ajustar** (digite o valor ou "−15%" e tecle Enter para ir à próxima), **Em espera** ou **Reprovar**, e escreva o comentário ao lado. Se o time marcou errado, troque na própria linha **OPEX/CAPEX** e a **Prioridade do time** (Comprometido, Prioridade 1 a 3); embaixo fica o que o time tinha marcado. Dentro de cada grupo, as despesas já vêm na ordem de prioridade do time (Comprometido primeiro). Use **Colunas** para escolher o que aparece na linha. O nome da despesa abre os detalhes. Para ver as linhas de cada grupo de orçamento juntas, escolha **Agrupar por › Grupo de orçamento**; para corrigir o nome do grupo ou quem responde por ele, clique em **✎ Nome e responsável** no cabeçalho do grupo (agrupado por time, **✎ Responsável** troca o responsável do time).
5. **Priorizar** (se houver orçamento): ordene com ↑ e ↓ (ou arrastando) e use **✕** para despriorizar uma linha, que vai para baixo da linha d'água e sai do revisado (↩ volta). Depois, **Comparar A-B**.
6. **Fechar a rodada:** em **Modelo do JSON**, escolha **Remessa** (com as decisões) ou **Modelo de finanças** (para quem consolida em finanças). Informe o e-mail de destino e clique em **Gerar e-mail com anexos**. Dê dois cliques no `.eml`: ele abre no Outlook com a base, a planilha e o resumo executivo; confira e clique em Enviar. Se não abrir, use o **Plano B**.
7. **Devolver a cada time:** no cartão **Um arquivo por time**, baixe o .json e o .csv de um time ou clique em **Baixar um arquivo por time** e escolha a pasta: cada time recebe só o pedido dele, com as decisões. A **base consolidada** (todos os times) fica nos botões **Base consolidada** e **Planilha consolidada**.

**Vários arquivos de finanças do mesmo líder:** traga todos de uma vez (arraste ou marque vários em **Escolher arquivos**). Cada um já chega com nome próprio ("Líder · responsável"); só dê o mesmo nome se quiser juntar dois arquivos num time.

**Para mostrar a outras pessoas o que mudou:** em **Fechar a rodada**, clique em **Baixar (.html)** no cartão **Versão de leitura do exercício** (todos os times) ou em **leitura** ao lado de um time em **Um arquivo por time** (só aquele time). Mande o arquivo: abre em qualquer navegador, só para leitura.

**Para mandar o exercício a outra pessoa:** clique em **💾 Salvar o exercício** (no topo). Envie o `revisao-orcamento-dados.js` junto com o `revisao_orcamento.html` (por exemplo, num .zip com os dois); quem receber deixa os dois na mesma pasta e abre o HTML.

**Para a ferramenta abrir já com os dados:**
1. Em **Ajustes › Abrir já com os dados**, clique em **Gravar na pasta da ferramenta** e escolha a pasta onde está o `revisao_orcamento.html`. A partir daí cada mudança é gravada em `revisao-orcamento-dados.js`. Sem Chrome ou Edge, use **Baixar o arquivo de dados** e ponha o arquivo nessa pasta.
2. Leve a pasta inteira (ou um .zip dela). Quem abrir o `revisao_orcamento.html` cai direto na revisão, sem importar nada.
3. Para começar pelos pedidos, a IA do de-para pode gerar o próprio `revisao-orcamento-dados.js` com a lista de pedidos (veja o [dicionário](../contratos/06-pedido-de-orcamento.md)): a ferramenta importa ao abrir.

**Quando a empresa decidir (passo 7):**
1. Abra **Decisão final** no trilho ("Depois da rodada").
2. Informe o total aprovado (ou deixe em branco para valer a soma das linhas) e clique em **Distribuir entre as linhas** se quiser repartir na proporção do revisado.
3. Ajuste o que a empresa mudou: por time, por OPEX/CAPEX ou linha a linha.
4. Clique em **Registrar a decisão final**. Baixe o resumo executivo da decisão final e a base (JSON, CSV ou e-mail).

**Guardar o trabalho:** tudo fica no navegador a cada mudança. Para ter no disco (e abrir em outro computador), clique na pílula do topo e escolha um **arquivo de trabalho** numa pasta só sua do OneDrive. Para proteger com senha: **Ajustes › Proteger com senha** (guarde a senha no cofre).

---

## 17. Montar o pedido de orçamento do time

Ferramenta: **Pedido de Orçamento** (`pedido_orcamento.html`, no pacote). Detalhes em [funcionalidades, seção 13](funcionalidades.md#13-pedido-de-orçamento-pedido_orcamentohtml-12). Quem revisa envia o arquivo `pedido_orcamento.html` para o responsável de cada time (não leva chave nem dado).

1. Abra `pedido_orcamento.html` no Edge ou no Chrome e clique em **Começar um pedido**.
2. **Sobre o pedido:** preencha o time, o grupo, o seu nome, o ano do orçamento e, se souber, o **total orçado no ano anterior** (o ponto de partida). Escolha de onde vêm as despesas:
   - **Digitar as despesas**, uma por linha;
   - **Colar de uma planilha:** no Excel, selecione as linhas com o cabeçalho, Ctrl+C, e cole na caixa. Confira o destino de cada coluna e clique em **Trazer as linhas**;
   - **Trazer do plano de finanças do time:** escolha o `plano.json` (se for o cifrado da pasta, cole a chave de finanças do time), o ano e se quer o orçado ou a previsão;
   - **Abrir um pedido já gerado**, para continuar ou reaproveitar o do ano anterior, ou o arquivo baixado da ferramenta do time de finanças (`{ v, rows }`).
3. **Despesas:** complete cada linha. Quando várias despesas pertencem ao mesmo grupo de orçamento, escreva o mesmo nome na coluna **Grupo** (ou duplique uma linha com ⧉: a cópia fica no grupo). Marque **Compr.** nas despesas que já são compromisso (contrato vigente ou obrigação legal). Use o ▾ da linha para escrever a justificativa e, se o gasto não for igual todo mês, ligue **Informar o valor por mês**.
4. **Conferir:** corrija o que aparece em **Precisa corrigir**. As sugestões de **Ajuda quem revisa** são opcionais, mas a justificativa faz diferença na hora da decisão.
5. **Gerar o JSON:** em **Modelo do arquivo**, escolha **Remessa** ou **Modelo de finanças** (o mesmo formato da planilha de finanças) e clique em **Baixar o JSON** e mande o arquivo para quem revisa, ou informe o e-mail e clique em **Gerar e-mail com o JSON (.eml)**. Dê dois cliques no `.eml`: ele abre no Outlook com o arquivo anexo; confira e clique em Enviar.

**Mudou alguma coisa depois de enviar?** Abra o pedido de novo (ou clique em **Continuar de onde parei**), ajuste e gere outra vez. Não mude o **id** das linhas: é ele que mantém as decisões já tomadas na Revisão.

**Guardar o trabalho:** tudo fica no navegador a cada mudança. Para ter o pedido no disco o tempo todo, clique na pílula do topo e escolha o arquivo (de preferência numa pasta só sua do OneDrive): cada mudança é gravada nele, já como o JSON final.

