# Funcionalidades, usos e objetivos

*17/12/2026 · Remessa · Central v15.22, Quadro do Time 2.9.0, Hub 2.4.2, Finanças do Grupo 1.7.2 e do Time 1.5.2, Revisão de Orçamento 1.10.0, Pedido de Orçamento 1.2.0, Mapa de Férias 1.5.2 (dentro da Central), assistente 2.9.0, contratos 1.8 · visual experimental em `experimental/`*

Este documento descreve **o que cada ferramenta faz, para quê e quando usar**. Para as regras técnicas por trás, veja as [decisões de arquitetura](adr/README.md). Para o caminho de quem usa, veja a [jornada do usuário](jornada-do-usuario.md) e o [passo a passo](passo-a-passo.md).

---

## 1. Objetivo da solução

**Nome: Remessa** ([ADR-0037](adr/0037-nome-remessa.md)). A solução funciona como um serviço de envelopes lacrados com uma caixa postal: cada ferramenta põe o que tem para contar num envelope cifrado com a chave do time (o lacre) e deixa na pasta compartilhada (a caixa postal). Só quem tem a chave abre. Um arquivo que chegou de outra pessoa e ainda não foi aplicado é uma **nova remessa**. Cada ferramenta tem o seu ícone na aba do navegador, com o lacre azul da Remessa no canto; o hub usa o envelope lacrado.

**Tela de entrada e apresentação (Central 15.16, Hub 2.4, assistente 2.8.2).** Todas as ferramentas abrem com a mesma tela de entrada: fundo marinho com envelopes em marca-d'água, o painel da Remessa à esquerda (com o link **Conheça a Remessa**), a caixa de abertura à direita e a versão da ferramenta uma vez só, no rodapé. A caixa tem dois passos: **1 · Arquivo** (o último usado neste computador já vem escolhido; **Escolher outro arquivo** abre na pasta dele) e **2 · Senha**, que só libera depois de haver arquivo e mostra o erro embaixo do campo, sem janela por cima. O link leva à `apresentacao.html`, uma página que apresenta a solução: a analogia em desenho, as ferramentas com as versões, quem usa, a segurança e como começar. Ela vai no .zip e o assistente grava uma cópia na pasta do gestor e na de cada time. No painel da Remessa fica também a caixa **Visual experimental**, que liga e desliga o visual novo ([seção 11](#11-visual-experimental-pasta-experimental), [ADR-0038](adr/0038-ligar-visual-experimental-na-entrada.md)).

Dar a um gestor de vários times, e aos próprios times, **um lugar organizado para tarefas, pessoas, rituais, portfólio de iniciativas, fluxo dos times e finanças**, sem servidor, sem instalação e com tudo cifrado. Os objetivos que guiam cada funcionalidade:

| Objetivo | Como aparece na solução |
|---|---|
| **Saber o que pede atenção agora** | Tela Hoje, faixas de alerta, envelhecimento de cards, "Pedindo atenção" nas finanças |
| **Não perder compromissos** | Tarefas delegadas com aderência e cobrança, acordos de fóruns que viram tarefas, combinados de 1:1 |
| **Conduzir rituais com menos preparo** | Pessoa 360 e modo Em conversa, pautas que rolam para a próxima reunião, reunião de status pré-preenchida |
| **Ver o portfólio e o fluxo dos times sem pedir relatório** | Catálogo de iniciativas compartilhado, backlog e métricas publicados pelos times |
| **Planejar e acompanhar o dinheiro** | Finanças do Time (dia a dia e futuro) e Finanças do Grupo (soma dos planos) |
| **Proteger dados sensíveis** | Criptografia sempre, dado individual local, um arquivo por dono |

---

## 2. Mapa das ferramentas

| Ferramenta | Arquivo | Para quem | Objetivo em uma frase |
|---|---|---|---|
| **Assistente** | `inicio.html` | Quem está começando ou trocando de computador | Montar a solução certa para o seu papel, já cifrada |
| **Hub** | `hub.html` | Gestor (e quem quiser) | Cockpit de gestão e tela inicial: uma senha para todas as ferramentas, o que pede atenção em todos os módulos, o que os times publicaram, post-its |
| **Central de Gestão** | `gestao_pessoal_v15.html` | Gestor e liderança | Gestão pessoal, de pessoas, rituais e portfólio, com a página **Férias** (o Mapa de Férias do grupo, dentro da Central) |
| **Quadro do Time** | `quadro_do_time_v1.html` (gerado por time) | Cada time | Kanban, backlog, sprints e métricas de fluxo do time |
| **Finanças do Grupo** | `financas_grupo.html` | Gestor | Consolidar os planos financeiros dos times contra o orçamento |
| **Finanças do Time** | `financas_time.html` (gerado por time) | Responsável financeiro do time | Registrar gastos, planejar o ano e publicar o plano |
| **Revisão de Orçamento** | `revisao_orcamento.html` | Gestor de grupo e executiva | Revisar os pedidos de orçamento dos times para o ano seguinte, fechar a rodada e registrar a decisão final da empresa ([seção 12](#12-revisão-de-orçamento-revisao_orcamentohtml-11)) |
| **Pedido de Orçamento** | `pedido_orcamento.html` | Responsável pelo pedido de cada time | Montar o pedido de orçamento do time despesa por despesa (ou colar do Excel) e gerar o JSON que a Revisão lê ([seção 13](#13-pedido-de-orçamento-pedido_orcamentohtml-10)) |
| **Cartão "Onde fica cada coisa"** | `onde-fica-cada-coisa.html` | Todos | Mapa em claro (sem dados) de arquivos e pastas |
| **Contratos de integração** | pasta `contratos/` | Quem constrói outra solução (time, gestor par, agente) | Gravar arquivos que o hub, a Central, as Finanças e o Mapa de Férias leem e conciliam, até a visão da liderança ([seção 10](#10-contratos-para-outras-soluções)) |
| **Visual experimental** | pasta `experimental/` do pacote | Quem quiser experimentar | As mesmas ferramentas, com os mesmos dados, no visual novo ([seção 11](#11-visual-experimental-pasta-experimental)) |

Todas têm, no topo, **Onde estou?** (qual ferramenta, qual arquivo, o que é local e o que é compartilhado) e **← Hub**.

---

## 3. Assistente inicial (`inicio.html`)

**Objetivo:** fazer a primeira montagem sem a pessoa precisar entender a arquitetura.

**Por que Remessa (2.6).** As boas-vindas abrem com **Vamos montar sua Remessa** e um parágrafo que explica o nome: envelopes lacrados (cifrados com a chave do time) numa caixa postal (a pasta compartilhada); quando chega um envelope novo, a ferramenta avisa "nova remessa". O mesmo texto vai para o LEIA-ME da pasta compartilhada, o LEIA-ME de cada pasta em `para-os-times/` e o cartão "Onde fica cada coisa".

**Como funciona (2.1).** A primeira tela explica a solução em quatro desenhos: o HTML é a ferramenta e o JSON é o caderno cifrado; a chave de integração é um idioma que só você e o time falam; quem lidera 1 time publica para o gestor, e quem lidera vários soma os times e publica para a liderança; a troca é por uma pasta sincronizada pelo OneDrive, onde cada pessoa grava só o próprio arquivo.

| Passo | O que acontece |
|---|---|
| Perfil | **Você lidera times?** "Sim, lidero 2 ou mais times" (gestor), "Sim, lidero 1 time" (responsável) ou "Não, faço parte de um time" (membro). Depois, **o que quer organizar**: tarefas, finanças ou os dois (membro só tarefas) |
| Chaves | **Seu líder compartilhou chaves de integração?** Cole as chaves (`GK1.…`, uma por linha) e o nome da pasta sincronizada que o líder indicou. O assistente diz o que cada chave é: tarefas do time (`<time>-AAMM`), finanças do time (`<time>-fin-AAMM`) ou, para o gestor, finanças da liderança (`<grupo>-fin-AAMM`, o "nível acima"). Chave que não serve ao perfil é mostrada como ignorada |
| Dados | Nome, identificador, prefixo, ano fiscal e moeda. O identificador do time (ou do grupo, para o gestor com chave da liderança) **vem da chave e fica travado**, para casar com os arquivos do líder |
| Pastas | Pasta **pessoal** (só sua, de preferência no seu OneDrive, como backup) e pasta **compartilhada**; aviso automático se a pessoal parecer ser a compartilhada |
| Senha | Criação da senha com aviso de cofre |
| Pronto | Grava os HTMLs do perfil, o primeiro arquivo cifrado de cada um **já com as chaves coladas**, o hub e o cartão "Onde fica cada coisa". Explica os **dois tipos de arquivo** (pessoal × comum, por que em pastas separadas, ninguém lê sem a senha), mostra os **próximos passos do perfil** e o quadro **Agora abra o hub** (2.8.2): fechar o assistente, abrir o `hub.html` da pasta pessoal e digitar a senha uma vez. O antigo botão "Abrir o hub" saiu, porque aberto de outra pasta o hub não funcionava (links e login) |

| Papel × uso | HTMLs gerados |
|---|---|
| Gestor + finanças | Finanças do Grupo (que gera o Finanças de cada time) |
| Gestor + tarefas | Central (que gera o Quadro de cada time) |
| Responsável + finanças | Finanças do Time |
| Responsável ou membro + tarefas | Quadro do Time |
| Gestor + férias | Central com a página Férias já configurada (grupo, times e chaves); sem HTML nem arquivo de férias à parte ([ADR-0033](adr/0033-ferias-dentro-da-central.md)) |
| Vários usos | A soma das linhas, cada HTML separado |

**Quem lidera vários times (2.3):** o caminho normal faz o mesmo que o Estou com sorte nas chaves. O assistente gera a chave de tarefas e, com Finanças, a de finanças de cada time (reaproveita a de tarefas que você colou para um dos times), sugere o prefixo de quem não tem (`PAG`, `CAR`), grava tudo na Central (inclusive a página Férias), no Finanças do Grupo e no hub, e gera `para-os-times/<time>/`. A tela final mostra as chaves com os botões de copiar.

**Tudo abre pronto (2.3, [ADR-0031](adr/0031-ferramentas-abrem-prontas.md)):** o assistente grava neste navegador onde ficou o arquivo de cada ferramenta e a pasta sincronizada. Ao abrir pelo hub, cada ferramenta abre sozinha o seu arquivo, com a senha da sessão e a pasta já ligada; a Central já vem com **gestao-….json** escolhido no passo 1 e a pasta de integração ligada. Ninguém escolhe pasta nem cola chave de novo neste computador.

Onde as chaves coladas vão parar: no hub (tarefas e finanças de cada time), no Quadro (chave de tarefas), no Finanças do Time (chave de finanças) e no Finanças do Grupo (`acima`, a chave da liderança). Nenhuma chave vai para a pasta compartilhada.

**Estou com sorte (2.1; passo a passo da Remessa no 2.7).** Para quem lidera times e quer tudo de uma vez. Uma tela só (grupo, times, seu nome, pasta pessoal, senha e se a liderança também usa a Remessa) e o assistente:

| Gera | Onde | Com o quê |
|---|---|---|
| Chaves de tarefas e de finanças de cada time | Dentro dos arquivos cifrados e dos HTMLs dos times | Aviso de cofre antes; botões para copiar cada chave depois |
| Hub, Central (com a página Férias), Finanças do Grupo e "Onde fica cada coisa" | Na pasta escolhida | Times, prefixos, pastas e chaves já cadastrados; uma senha para todos |
| Quadro do Time, Finanças do Time e LEIA-ME de cada time | `para-os-times/<time>/` | A chave do time e a pasta sincronizada já configuradas |
| Chave do grupo para a liderança (2.7, se escolhida) e `para-a-lideranca/LEIA-ME.txt` | Finanças do Grupo (Nível acima), Férias da Central e o envelope para a liderança | Ou a chave que a liderança mandou, colada no formulário |
| Estrutura da pasta sincronizada | `times/<time>/quadro`, `postits`, `financas`…, `grupos/<grupo>/` | Pastas criadas quando você aponta a pasta no último passo |
| Quadro do time de cada time (2.9) | `times/<time>/quadro/quadro-do-time.json` na pasta sincronizada | Cifrado com a chave de tarefas do time: o time abre direto, sem senha pessoal ([ADR-0045](adr/0045-quadro-do-time-na-pasta-com-a-chave-do-time.md)); se já existir, não mexe |

**Passo a passo da Remessa (2.7).** A tela final organiza tudo em quatro passos numerados, cada um com um desenho e um exemplo: **Sua mesa** (o que fica na pasta pessoal), **Remessas para os times** (um envelope por time, com a tabela de quem recebe cada arquivo), **Remessa para a liderança** (o que sobe e como a chave chega) e **Aponte a caixa postal** (para que serve cada pasta da pasta sincronizada). A pasta sincronizada saiu do formulário: é o último passo, a única escolha que resta, e configura todas as ferramentas de uma vez. No Finanças do Grupo da liderança (1.6), **+ Grupo de outro gestor** aceita colar a chave que o gestor mandou.

A tela final mostra cards (ferramentas geradas, times, chaves, arquivos cifrados), um desenho do que ficou em cada pasta, as chaves por time e um **checklist** (senha no cofre, pasta pessoal só sua e no seu OneDrive, pasta compartilhada sincronizando, pasta compartilhada marcada como **"Sempre manter neste dispositivo"**, hub mostrando os times, pasta ligada na Central e no Finanças do Grupo, chaves no cofre, pastas enviadas aos times). O caminho normal também termina com o checklist do perfil. As marcações ficam só no navegador.

**Sempre manter neste dispositivo (2.5).** Com os "Arquivos sob demanda" do OneDrive, a pasta compartilhada pode ficar só na nuvem, e o navegador não lê os arquivos que os outros publicam. O assistente orienta marcar a pasta como **"Sempre manter neste dispositivo"** (botão direito na pasta, no Explorador de Arquivos do Windows ou no Finder do Mac) em quatro lugares: no desenho de como funciona, na etapa Pastas (e na tela do Estou com sorte), no checklist final e nos LEIA-ME que ele grava na pasta compartilhada e em `para-os-times/<time>/`. O item da pasta pessoal sugere o mesmo ([ADR-0004](adr/0004-troca-por-arquivos-na-pasta-sincronizada.md)).

**Sem ferramenta de férias para os times (2.6, [ADR-0036](adr/0036-ferias-so-o-gestor-cadastra.md)).** Quem marca Férias é só o gestor: ele recebe a Central com a página Férias pronta. O assistente não gera mais `ferias.html`, nem para o gestor nem em `para-os-times/<time>/`, e não cria `times/<time>/ferias/`.

**Quando usar:** uma vez, ou ao trocar de computador. O gestor manda a cada time a pasta `para-os-times/<time>/` (ou o mesmo `inicio.html`, com a chave por mensagem direta), e o time monta tudo sozinho.

---

## 4. Hub da solução (`hub.html`)

**Objetivo:** ser o cockpit de gestão, a porta de entrada diária e o canal de recados curtos para os times.

| Funcionalidade | Uso | Objetivo |
|---|---|---|
| **Cockpit de gestão (2.0)** | Saudação com a frase do dia e o número de pontos de atenção; cards de leitura de todos os módulos com a origem marcada (Central, Férias, Finanças, Quadros, Post-its) | Abrir o dia numa tela só ([ADR-0035](adr/0035-hub-cockpit-de-gestao.md)) |
| **Marca e nova remessa (2.1)** | Ícone da Remessa (envelope com lacre azul) no topo e na entrada; na lista **Pede sua atenção**, "Nova remessa" para cada time que publicou backlog, métricas ou plano nas últimas 24 horas | Saber o que chegou na caixa postal sem abrir cada ferramenta ([ADR-0037](adr/0037-nome-remessa.md)) |
| **Resumo da Central (2.0)** | Lê o arquivo da Central só para leitura, com a senha da sessão: meu dia (atrasadas, hoje, feitas), delegadas no prazo e a cobrar, iniciativas "agora" em dia, atrasadas ou em atenção, fora hoje e próximos 14 dias, 1:1 em atraso | Ver o que pede atenção sem abrir a Central |
| **Pede sua atenção (2.0)** | Lista única de todos os módulos, atrasado primeiro: suas tarefas atrasadas, delegadas, iniciativas, 1:1, iniciativas e bloqueios dos quadros, time acima do orçado, time sem publicar há 7 dias. Cada item abre a ferramenta certa | Não deixar nada cair entre as ferramentas |
| **Indicadores do time (2.0)** | No card do time: iniciativas do quadro no prazo, em atenção e atrasadas, bloqueios abertos e as métricas de destaque com a série (lidos de `status.json` e `metricas.json`) | Ver a saúde do time sem abrir o Quadro |
| **Login único (2.0)** | Entra uma vez no hub; a Central entra direto (15.10) e as outras ferramentas abrem sem perguntar. Central com senha própria: digite uma vez no cockpit e ela vai junto nos links. **Encerrar sessão** no topo | Uma senha para navegar entre módulos |
| **Lista de ferramentas** | Mostra os HTMLs da pasta local pelo título e abre cada um numa aba | Não procurar arquivos |
| **Situação por time** | Quando o Quadro, o status, as métricas e o plano financeiro mudaram na pasta | Saber se o time está publicando |
| **Post-its para os times** | Recado curto, com cor, destinatário opcional e "mostrar até"; um ou vários times | Comunicar sem reunião nem e-mail; aparece no topo do Quadro |
| **"Visto por…"** | Mostra quem clicou **Vi** no Quadro | Confirmar leitura |
| **Visão dos times** | Cards de leitura (previsto dos times, realizado com marca do mês, times ativos na semana, post-its vistos) e barras do previsto por time com a marca do orçado | Ver dinheiro e atividade dos times sem abrir outra ferramenta |
| **Finanças no card do time** | Previsto, realizado e orçado do ano do plano publicado pelo time | Saber se o time está dentro do plano |
| **Times e chaves** | Cadastrar times e colar chaves (de tarefas e de finanças), ou **Importar da Central** e **Importar do Finanças do Grupo** (só leitura, com a senha de cada um) | Reaproveitar o que a Central e o Finanças do Grupo já têm, sem colar chave por chave |
| **Hub da liderança (1.3)** | Importado do Finanças do Grupo da liderança, cada gestor par vira um card "gestor" com o consolidado que ele publica (`grupos/<grupo>/financas/`); o painel vira **Visão dos gestores** | A liderança vê cada gestor como uma linha, sem o detalhe dos times |
| **Abrir sem redigitar a senha (1.3)** | As ferramentas abertas pelos links do hub recebem a senha da sessão ([ADR-0029](adr/0029-uma-senha-por-sessao.md)) | Uma senha por dia |

---

## 5. Central de Gestão (v15.19)

**Férias dentro da Central (15.9, [ADR-0033](adr/0033-ferias-dentro-da-central.md)).** O Mapa de Férias do gestor e da liderança deixou de ser uma ferramenta à parte: é a página **Férias** (menu Pessoas), no mesmo arquivo e com a mesma senha da Central. Os times com pasta e as chaves de tarefas da Integração entram sozinhos; a pasta compartilhada é a da Integração. A página **Hoje** mostra quem está **fora hoje**.

**Só o gestor cadastra as férias (15.11, [ADR-0036](adr/0036-ferias-so-o-gestor-cadastra.md)).** Os times não recebem ferramenta de férias: o `ferias.html` saiu do pacote, do assistente e de `para-os-times/`. Na aba **Pessoas** da página Férias, o gestor cadastra as próprias férias, as dos diretos e as das pessoas de cada time; **Trazer pessoas da Central** traz as pessoas cadastradas, cada uma com o seu time. Todos os times da Central viram unidades, com ou sem pasta.

**Chave de integração dentro do time (15.8).** Na visão do time, a aba **Integração** mostra a chave em destaque: **Gerar chave de integração** (um clique; se faltar, a Central sugere a pasta e o prefixo), **HTML do time (com a chave)**, **Copiar chave**, **Mensagem para o time**, **Chave de finanças** e **Vazou: trocar chave**, mais o que chega do time (backlog, métricas, plano). Time sem chave mostra o aviso com o botão também na **Visão do time** e no card da página Times.


**Objetivo:** concentrar o trabalho do gestor: o que ele faz, o que delegou, com quem conversa, em quais fóruns decide e como anda o portfólio.

Navegação em 9 páginas (teclas 1 a 9) e o botão **Importar e agentes** no topo.

### 5.1 Hoje (1)
- **Cards de leitura no topo:** o dia (feitas de quantas, atrasadas), delegadas no prazo, iniciativas em andamento em dia e rituais dos próximos 7 dias. Com a chave de finanças dos times (15.5), entra o card **Finanças dos times**: previsto do ano contra o teto ou o orçado, times acima do teto e planos sem publicar há mais de 35 dias. Cada card abre a página dona do dado.
- **Uso:** abrir o dia. Tarefas do dia e atrasadas, 1:1 da semana, fóruns dos próximos 7 dias, iniciativas pedindo atenção e o cartão **Dos times** (arquivos novos, alertas, épicos sem vínculo, times sem chave), e o cartão **Fora hoje** (15.9): quem está de férias ou ausente hoje, você, diretos e os times, lido da página Férias. O cartão **Sprints dos times** (15.19) avisa sprint que termina em até 2 dias ou passou do fim, sprint fechada sem métricas e feature com previsão depois do prazo; o card de cada time mostra a sprint em andamento.
- **Objetivo:** responder "o que pede atenção agora" sem navegar.

### 5.2 Tarefas (2)
- **Vistas:** Minhas, Delegadas e Todas.
- **Uso:** registrar demandas (inclusive pela barra rápida), delegar com prazo, cobrar. Tarefa pode ficar ligada a uma feature, a uma iniciativa ou a nada.
- **Delegadas:** o que está com quem, prazos, cobranças e **aderência** por pessoa.
- **Objetivo:** não perder compromisso próprio nem delegado.

### 5.3 1:1 · Pessoa 360 (3)
- **Lista** agrupada em próximos 7 dias, atrasados e próximas semanas, com anel de cadência.
- **Indicadores:** último 1:1, entregas no prazo (6 meses), carga atual, evidências de feedback, iniciativas.
- **Abas:** Visão geral, Pauta, Trabalho, Iniciativas, Feedback, Histórico e Perfil (com objetivos opcionais).
- **Pauta** junta quatro fontes: o que você adicionou, o que veio de agentes, combinados abertos e sugestões (tarefas atrasadas ou bloqueadas).
- **Em conversa:** cronômetro, anotações, combinados e tarefas criados no meio da conversa; ao encerrar, resumo pronto para copiar no e-mail ou Teams.
- **Objetivo:** chegar preparado ao 1:1 e sair com combinados registrados.

### 5.4 Feedback (4)
- **Uso:** ciclos de feedback e evidências por pessoa (a anotação é feita na Pessoa 360).
- **Objetivo:** ter evidências acumuladas quando o ciclo chegar.

### 5.5 Férias (5)
- **Uso:** o Mapa de Férias do grupo, dentro da Central: **Mapa** (mapa de calor dos dias com mais e menos gente fora, semanas mais cheias e mais tranquilas, por unidade), **Calendário**, **Pessoas** (as suas férias, as dos diretos e as das pessoas de cada time, agrupadas por time; **Trazer pessoas da Central** traz todo mundo com o time), **Unidades** (todos os times da Central entram sozinhos; a liderança adiciona os grupos dos gestores) e **Ajustes** (chave do nível acima, publicar para a liderança, limite, dias úteis, feriados). Detalhes na [seção 9](#9-mapa-de-férias-dentro-da-central-14).
- **Sem módulo à parte:** sem `ferias.html`, sem `ferias-<grupo>.json`, sem outra senha e sem ferramenta de férias para os times (15.11). Quem usava o Mapa separado clica **Trazer do Mapa de Férias separado** (Ajustes ou primeira tela) e digita a senha do arquivo antigo, que só é lido.
- **Objetivo:** planejar as ausências junto com o resto da gestão, sem mais um arquivo para abrir e guardar.

### 5.6 Iniciativas (6)
- **Vistas:** Lista (feito × prazo, fases, próxima feature, painel com abas), Semana (features e backlog da semana), Horizonte, Linha do tempo (fases sobrepostas) e Dependências.
- **Uso:** cadastrar iniciativas e features com código (`PAG-042`, `PAG-042.F2`), agrupar features em fases, registrar a atualização de uma linha (diário de bordo, num formulário no lugar que mostra a última atualização e só habilita **Registrar atualização** com texto), ver o **downstream** dos times abaixo de cada feature.
- **Finanças por iniciativa (15.6, só leitura):** com as chaves de finanças dos times, a lista mostra o previsto do ano ao lado do código. O painel da iniciativa ganha a aba **Finanças** (orçado, previsto, realizado, folga e uma barra por time). A conta soma, em todos os times, as linhas do plano marcadas com o código da iniciativa ou de uma feature dela ([ADR-0028](adr/0028-financas-na-central-so-leitura.md)).
- **Objetivo:** ver o portfólio e o que está atrasando, com o dado do time chegando sozinho.

### 5.7 Fóruns (7)
- **Abas:** Pautas, Acordos e Staff. Lista lateral para escolher o fórum, com busca.
- **Uso:** fóruns recorrentes com pauta por data (o que não foi discutido passa para a próxima), decisões e compromissos (que viram tarefas) num único formulário com pílulas **Compromisso / Decisão**, validação no campo e Enter para registrar (o mesmo na reunião de status do time), folha de acordos para copiar, imprimir ou baixar; Staff mostra a semana dos times.
- **Objetivo:** reuniões com pauta pronta e acordos que não se perdem.

### 5.8 Times (8)
- **Uso:** cadastro dos times (prefixo e pasta), **Métricas dos times** (fluxo publicado por eles), visão de cada time (backlog, features, reunião de status guiada, folha para o Teams) e **HTML do time** (gera o Quadro já configurado, com aviso de cofre).
- **Finanças (15.5, só leitura):** com a chave de finanças do time, o card do time mostra o previsto do ano contra o teto ou o orçado. A reunião de status ganha o bloco **Finanças** quando o time passou do teto ou não publica há mais de 35 dias ([ADR-0028](adr/0028-financas-na-central-so-leitura.md)).
- **Sprints (15.19, só leitura, [ADR-0042](adr/0042-sprint-sincronizada-com-a-central.md)):** aba **Sprints** no time com a sprint em andamento (objetivo, compromisso, feitos, entrou e saiu, bloqueados, features), as próximas sprints do desenho do time, **previsão × prazo** de cada feature e as **sprints fechadas** com compromisso × cumprido, objetivo atingido e a linha do time. A Central guarda esse histórico (até 26 sprints por time). A reunião de status abre com o bloco **Sprint** e o downstream da feature mostra em que sprint ela está.
- **Objetivo:** acompanhar cada time e entregar a ferramenta pronta.

### 5.9 Integração (9)
- **Uso:** pasta e chaves (gerar, copiar, revogar; **chave de finanças** por time, colada ou importada com **Chaves do Finanças do Grupo**), **Remessas** (15.12: os arquivos que chegaram dos times, com prévia; cada um ainda não aplicado é uma "nova remessa" e aparece no cartão Dos times), **Conciliação** (unir épicos, trazer para a Central, ligar itens a features; 15.18: a feature criada pelo time chega com a contagem de cards e, ligada a uma feature da Central, leva os cards junto, [ADR-0039](adr/0039-hierarquia-iniciativa-feature-card.md); códigos das finanças dos times sem iniciativa na Central) e **Compartilhar** (tela que mostra o que vai para cada time).
- **Abrir o Finanças do Grupo (15.7):** botão em Integração e na aba Finanças da iniciativa; a senha da sessão vai junto.
- **Objetivo:** manter a Central e os times falando a mesma língua, sem sobrescrever nada.

### 5.10 Importar e agentes
- **Uso:** copiar um prompt pronto (com o contexto atual) para o agente de reuniões, chats e e-mails; colar o JSON `gestao-import/3` que ele devolve; revisar a prévia (contadores de novos, atualizados, iguais, ignorados e descartados que filtram a lista, itens agrupados por tipo, avisos destacados, erro explicado no lugar); **descartar linhas** antes de confirmar (15.17: cada linha nova ou atualizada tem uma caixa marcada; desmarcada, ela fica de fora, continua riscada na prévia para voltar atrás, e cada grupo tem **Descartar todos** / **Trazer todos**; descartar uma tarefa também tira a pessoa que ela criaria, e o que dependia da linha descartada aparece como aviso ou ignorado); aplicar com **Importar N itens**. Também lê `.ics` do Outlook para séries de reuniões.
- **Prompts:** demandas, delegação, iniciativas e fases, features de uma iniciativa, status, ata (decisões e compromissos), staff, pautas, preparar 1:1, pessoas e times, conciliação, métricas de time sem ferramenta.
- **Objetivo:** transformar o que foi dito em reuniões e mensagens em tarefas e pautas sem digitar.

---

## 6. Quadro do Time (2.8)

**Objetivo:** dar ao time uma ferramenta de fluxo pronta, que publica sozinha o que a Central precisa.

Quando o catálogo da Central chega pela pasta, o Quadro avisa **Nova remessa da Central** (2.3.1).

**Hierarquia (2.5, [ADR-0039](adr/0039-hierarquia-iniciativa-feature-card.md)):** **Iniciativa › Feature › Card**, a mesma da Central. A feature vem da Central (catálogo, `PAG-042.F2`) ou é **criada pelo time** (`FEAT-3`) dentro de uma iniciativa, ligada ou não à Central, e não muda de iniciativa. Cada card fica em no máximo uma feature. "feature" deixou de ser tipo de card: card antigo desse tipo mostra **Transformar em feature**.

| Tela | Uso | Objetivo |
|---|---|---|
| **Quadro** | Kanban com raias (nenhuma, iniciativa, **feature** ou pessoa), WIP visível, envelhecimento (âmbar acima da mediana, vermelho acima do p85), entrega recolhida, filtros, faixa de pulso, card em painel lateral (↑ ↓ Esc); o card escolhe a feature num campo só, separado em "Da Central" e "Do time", com **+ Nova feature do time** | Ver gargalos e cards parados |
| **Exportar** (2.5, [ADR-0040](adr/0040-exportar-dados-legiveis-com-confirmacao.md)) | Botão na barra do quadro e em Ajustes: **planilha dos cards (.csv)**, um card por linha com iniciativa, feature, coluna, responsável, prazo e sprint, ou **JSON legível** (Iniciativa › Feature › Card, pessoas, sprints, histórico). O arquivo sai **sem criptografia**: o botão só liga depois de marcar **Entendo que o arquivo sai sem criptografia** | Levar os dados a uma planilha, outra ferramenta ou arquivo morto |
| **Refinamento** (2.6, [ADR-0041](adr/0041-refinamento-no-quadro.md)) | Página para usar **com o time**, em passos. **Organizar:** árvore Iniciativa › Feature (da Central só leitura, do time editáveis), cards da feature na ordem de prioridade (arrastar ou Alt+↑/↓) e a coluna **Sem feature** com **Nova ideia…**; arrastar um ou vários cards para outra feature ou **Mover para… (M)**, **Dividir**, **Juntar** e **Desfazer** (Ctrl+Z). **Refinar:** uma feature por vez com tamanho em pontos, critérios de aceite (n de m) e **pronto para sprint**. **Desenhar sprints** (2.7): grade com as features nas linhas e a sprint em andamento (só com confirmação), as próximas sprints e **Mais tarde** nas colunas; arrastar o card troca a sprint; **capacidade** de cada sprint pela vazão média das 3 últimas sprints fechadas (ou em pontos), barra âmbar quando passa; **previsão × prazo** de cada feature (fim da última sprint com card dela, contra o prazo da Central), que vai para a Central no backlog publicado. **Planejar a sprint** (2.7): nome, datas, objetivo e capacidade, **Na sprint** e **Prontos fora da sprint** (**Trazer**), aviso de card não pronto e o quadro **O que a Central vai ver**; **Iniciar sprint** grava o compromisso. **Resumo:** o que mudou na sessão, participantes, decisões e próximo refinamento; **Copiar para o Teams e encerrar** ou **Baixar .txt** | Refinar a demanda e chegar ao planejamento da sprint numa reunião só, sem abrir card por card |
| **Post-its para o time** | Faixa no topo com os recados do hub; **Vi** grava o recibo | Receber recados do gestor |
| **Backlog** | Lista agrupável por iniciativa, **feature** (da Central e do time, com "Sem feature" no fim), responsável ou sprint, com "+ Card" | Preparar trabalho |
| **Criação rápida** | `Ajustar retry @ana amanhã #PAG-042 F2 !bug` | Criar card em uma linha |
| **Iniciativas** | Ligadas à Central, só do time, da Central sem épico (**Trazer**), concluídas. **+ Iniciativa do time** (2.4) abre um formulário em duas colunas, no padrão do Novo card: nome, iniciativa da Central como opções (preenche o nome; as já ligadas ficam apagadas), previsão com atalhos; ao lado, situação em pílulas, link (só https, validado no campo), primeira atualização de status e um resumo. Ctrl+Enter cria, Esc fecha. **Editar** usa o mesmo desenho. No detalhe, **Features** mostra as da Central e as do time, cada uma com progresso e os cards abertos; **+ Feature do time** abre o formulário em duas colunas (nome, iniciativa, descrição; ao lado, responsável, prazo, situação e **Unir com a da Central**) | Ligar o trabalho do time ao portfólio |
| **Métricas** | Vazão, lead time, cycle time, WIP, idade do WIP, fluxo cumulativo, demanda, compromisso cumprido, % bloqueado; "Ver JSON" | Melhorar o fluxo e publicar para a Central |
| **Sprints** (menu ···) | Planejar, iniciar, fechar. Ao fechar (2.7): **objetivo atingido, em parte ou não** (quando a sprint tem objetivo) e uma linha sobre a sprint; depois pergunta se publica as métricas | Ritmo do time |
| **Central** (menu ···) | Slug, chave, pasta, catálogo, situação das publicações | Conferir a integração |
| **Ajustes** (menu ···) | Nome, pessoas, **Refinamento** (itens do pronto para sprint, até 5; capacidade em cards ou pontos; duração da sprint; quantas sprints desenhar), colunas (compromisso, início, mostrar Backlog), **Arquivo de dados** (cifra: chave do time ou senha pessoal; **Passar para a pasta do time**), **Baixar cópia cifrada** e **Exportar dados legíveis** | Configurar |

No painel do card (2.6), os blocos **Critérios de aceite** (lista que se marca; Enter adiciona) e **Pronto para sprint** (itens do time ou marcação à mão) ficam no time e não vão para a Central. A exportação legível leva os dois.

**Quadro do time na pasta compartilhada (2.9, [ADR-0045](adr/0045-quadro-do-time-na-pasta-com-a-chave-do-time.md)).** O quadro do time mora em `times/<time>/quadro/` e é cifrado com a **chave de integração do time**, não com senha pessoal. A base (`quadro-do-time.json`, com o nome do time, as colunas e as pessoas) é criada pela Central (**Criar o quadro do time na pasta**, no cartão da chave do time) ou pelo assistente; nas boas-vindas do Quadro, **Abrir o quadro do time na pasta compartilhada** cadastra a chave se faltar, liga a pasta, pergunta quem é você e abre o mesmo quadro para todos. Quem ainda usa um arquivo com senha continua abrindo como antes e pode usar **Ajustes › Passar para a pasta do time**.

Cada pessoa grava o **próprio arquivo** (`quadro/<pessoa>-<computador>.json`; na 2.9 ele é o próprio arquivo de dados dela) e o Quadro une os arquivos de todos a cada 20 s. Ninguém grava o arquivo de outra pessoa nem a base. O backlog (`status.json`) é publicado a cada movimentação; as métricas, ao fechar a sprint. Desde a 2.8 ([ADR-0042](adr/0042-sprint-sincronizada-com-a-central.md)) o backlog leva também as sprints (a última fechada, a em andamento e as próximas, com objetivo, capacidade e compromisso) e as métricas levam o resultado da sprint fechada (objetivo atingido, a linha, compromisso × cumprido, o que entrou, saiu e ficou aberto) e a métrica **Objetivo da sprint atingido**.

**Times com ferramenta própria** podem continuar com ela adaptando-a ao contrato (caminho B em `ferramenta-time/guia-adaptacao-times.md`).

---

## 7. Finanças (Finanças do Time 1.5 e do Grupo 1.7)

Desde a 1.2, com interface minimalista e planejamento multianual, as duas ferramentas de finanças planejam **vários anos**: o **ano base** é o ano em curso (meses fechados, realizado, alertas) e o **horizonte** é a lista de anos planejados. Um seletor de ano no topo troca o ano em exibição. As telas seguem o princípio de mais gráfico do que texto: **cards de leitura** (número, medidor e uma frase que interpreta, com o card principal em azul cheio), curva acumulada do ano e barras por categoria ou por time. Só tons de azul; vermelho apenas para o que passou do orçado ou do teto.

### 7.1 Finanças do Time (`financas_time.html`)

**Objetivo:** apoiar o dia a dia e o futuro do dinheiro de um time, publicando para o grupo só o agregado.

Menu com 4 entradas; as telas irmãs são abas no topo.

| Menu › aba | Uso | Objetivo |
|---|---|---|
| **Painel › Hoje** | Cards de leitura (previsto × orçado com folga ou excesso, realizado × previsto com a marca de quanto do ano passou, mês atual, teto do grupo ou ano seguinte), curva do ano acumulada com a linha de "hoje", "Onde vai o dinheiro" (barras por categoria com marca do orçado e do teto) e "Pedindo atenção" | Ver a saúde do ano numa tela |
| **Painel › Futuro e cenários** | Previsão rolante, cenários "e se" com **Aplicar ao previsto** e o card **Vários anos** (gráfico e tabela por ano, variação contra o ano anterior, total do horizonte) | Antecipar estouro ou folga, inclusive nos próximos anos |
| **Lançamentos** | Registrar gastos numa linha do plano (filtros por mês e linha); entrada rápida | Registrar o realizado |
| **Plano › Plano mês a mês** | Linhas do plano por mês (orçado, previsto, realizado), visão **Todos os anos** (linhas × anos) e **Fechar mês** | Manter o plano e fechar o mês |
| **Plano › Contratos** | Compromissos recorrentes (início, fim, valor); geram o previsto dos meses seguintes e, por padrão, terminam no fim do último ano do horizonte | Não esquecer gastos já contratados |
| **Ajustes › Grupo e pasta** | Ligar a pasta, ler a diretriz (tetos por ano e categorias), cadastrar a chave de finanças, **Ver o que vai** e **Publicar plano** | Publicar o agregado com segurança |
| **Ajustes › Time e segurança** | Time, ano base e anos do horizonte, seu nome e computador, categorias, trocar senha, baixar cópia cifrada, testar senha, meses fechados | Configurar |

No topo: seletor de ano, **+ Adicionar ano…** (vazio ou copiando o previsto/orçado do ano anterior com reajuste em %), indicador único "salvo e cifrado" + pasta, **Publicar para o grupo**, **← Hub** e **Onde estou?**.

Alertas: categoria acima do teto do ano, mês sem lançamento, contrato vencendo em 60 dias, divergência entre previsto e realizado, ano futuro do horizonte ainda vazio.

Quando chega uma diretriz nova do grupo, o Finanças do Time avisa **Nova remessa do grupo** (1.4.1).

### 7.2 Finanças do Grupo (`financas_grupo.html`)

Planos dos times que chegaram e ainda não foram aplicados aparecem como **nova remessa** no aviso do Painel e em Planos recebidos (1.5.1).

**Objetivo:** somar os planos dos times ano a ano, comparar com o orçamento aprovado e orientar os times, sem nunca alterar o número de um time.

Menu com 3 entradas.

| Menu › aba | Uso | Objetivo |
|---|---|---|
| **Painel › Consolidado** | Cards de leitura e barras por time com marca do orçado e do teto, para o ano escolhido; tabelas por time, categoria, iniciativa, OPEX × CAPEX e **Por ano** (time × ano, orçamento aprovado e saldo de cada ano); **Exportar CSV** com todos os anos | Visão do grupo, ano a ano |
| **Painel › Planos recebidos** | Planos novos dos times com prévia (Aplicar / **Aplicar todos**) e **Saúde da soma** (time sem plano, plano que não cobre o ano em exibição, plano desatualizado, moeda diferente, categoria fora da lista, cópia de conflito) | Só entra no consolidado o que foi revisto |
| **Painel › Versões** | **Fechar versão** (Orçamento original, Reforecast 1…) com todos os anos e comparar com hoje no ano em exibição | Comparar o plano com o que foi aprovado |
| **Times** | Por time: teto por ano e diretriz, gerar/copiar/revogar a chave de finanças, **Publicar diretriz**, **Gerar HTML** de finanças do time | Orientar e equipar os times |
| **Ajustes** | Nome do grupo, ano base e horizonte, orçamento aprovado por ano, versão pedida aos times, centros de custo, itens do grupo (reservas e rateios), categorias OPEX/CAPEX, trocar senha, baixar cópia cifrada | Configurar |

**Consolidação em níveis (1.3).** Um gestor de vários times pode encaminhar o próprio consolidado para a liderança, que também usa o Finanças do Grupo:

| Quem | Onde | O que faz |
|---|---|---|
| Liderança | **Times › + Grupo de outro gestor** | Cadastra o gestor como uma unidade (mesmo identificador do grupo dele) e gera a chave de finanças dele (`<grupo>-fin-AAMM`) |
| Gestor | **Ajustes › Nível acima · sua liderança** | Cola a chave da liderança (ou ela já vem do assistente). Chave de outro grupo é recusada |
| Gestor | **Publicar para a liderança** | Confere o que sobe (totais por ano, unidades que entram e as que ficam de fora) e publica `grupos/<grupo>/financas/plano.json` |
| Liderança | **Painel › Planos recebidos** | Aplica o consolidado do gestor, que soma ano a ano como uma unidade |
| Liderança → gestor | **Publicar diretriz** | O teto por ano desce em `grupos/<grupo>/financas/diretriz.json` e aparece no card do gestor |

Detalhes em [`plano-financas.md`](plano-financas.md), seção 14, e na [ADR-0025](adr/0025-consolidacao-em-niveis.md).

O grupo enxerga os anos do próprio horizonte **mais os anos publicados pelos times**. Um plano de outro ano não é mais descartado: soma no ano a que se refere. Arquivos e planos 1.0 abrem sem perguntar nada (o orçamento e os tetos antigos viram os do ano base).

## 8. Funcionalidades transversais

| Funcionalidade | Onde | Objetivo |
|---|---|---|
| **Senha obrigatória e aviso de cofre** | Todas | Ninguém abre o arquivo sem a senha; a pessoa guarda a senha antes de seguir |
| **Lembrete de teste da senha** | Todas | Descobrir cedo que a senha se perdeu (30 dias, depois a cada 90) |
| **Onde estou?** | Todas | Mostrar ferramenta, versão, arquivo, pasta local, pasta comum e o que vai para cada uma |
| **← Hub** | Central, Quadro, Finanças | Voltar à tela inicial sem recarregar |
| **Backup cifrado rotativo** | Ferramentas com arquivo local | 5 últimas versões em `backup/` e lembrete semanal de exportar |
| **Detecção de cópias de conflito** | Todas que leem a pasta comum | Não perder dado escondido em `arquivo (1).json` |
| **Reconhecer arquivo errado** | Todas | Dizer qual HTML abre aquele arquivo |
| **Uma senha por sessão** | Hub, Central e assistente passam a senha; Finanças, Férias e Central recebem | Abrir pelo hub ou pela Central sem redigitar a senha. Só em memória, uma vez, para a janela recém-aberta ([ADR-0029](adr/0029-uma-senha-por-sessao.md)) |
| **Tema claro, escuro ou automático** | Todas | Botão redondo no canto inferior direito; Automático segue o sistema. A escolha fica só neste computador e vale para todas as ferramentas abertas ([ADR-0027](adr/0027-tema-claro-escuro-compartilhado.md)) |
| **Preferências: estilo visual** | Todas | O botão redondo do canto (e, na Central, o botão **Preferências** do topo; nos Ajustes do Quadro, das Finanças, do Mapa de Férias e do Hub, um card igual) abre o painel **Preferências**, em duas colunas: **Modo** (Claro, Escuro, Automático) e **Estilo visual**, com miniatura de cada um: **Remessa** (padrão), **Sereno**, **Clássico** (o visual de antes dos estilos: trilho branco com siglas, escuro grafite) e **Experimental** (abre a mesma ferramenta na pasta `experimental/`; desligado quando ela não existe para aquela ferramenta). Vale para todas as ferramentas abertas neste computador ([ADR-0044](adr/0044-preferencias-de-estilo-visual.md)) |
| **Estilo Remessa ou Sereno** | Todas | No painel **Preferências**, grupo **Estilo visual**. **Remessa** (padrão) leva o visual da tela de entrada para dentro: trilho lateral marinho com os nomes das páginas, topo do Hub e do Quadro marinhos, escuro em azul-noite. **Sereno** é para quem prefere menos estímulo visual: sem gradiente, faixas cheias nem sombras, um só azul, escuro em grafite. Combina com Claro, Escuro e Automático; fica só neste computador ([ADR-0043](adr/0043-estilos-remessa-e-sereno.md)) |
| **Aviso quando não dá para abrir pastas** | Hub, Finanças, Central (página Férias) e assistente | No Safari, no Firefox, no celular, numa pré-visualização (Outlook, Teams, OneDrive) ou aberto de dentro do .zip, o aviso no topo diz o motivo e o que fazer, e todo botão responde ao clique ([ADR-0030](adr/0030-aviso-quando-nao-da-para-abrir-pastas.md)) |
| **Migração automática** | Central (e demais quando o formato muda) | Abrir arquivo antigo na versão nova, com backup |
| **Pacote .zip** | `python3 tools/empacotar.py` (e a CI do repositório pessoal) | Levar a solução para a empresa num único arquivo: HTMLs lado a lado, contratos, documentação, LEIA-ME e a pasta `experimental/` com o visual novo. Não passa pelo repositório da empresa |

---

## 9. Mapa de Férias (dentro da Central, 1.4)

Apoio para **enxergar e planejar as ausências** do time e do grupo. Não substitui a ferramenta oficial de férias da empresa: não aprova, não controla saldo. **Onde fica (1.4, [ADR-0033](adr/0033-ferias-dentro-da-central.md) e [ADR-0036](adr/0036-ferias-so-o-gestor-cadastra.md)):** na página **Férias da Central** (mesmo código, aberto dentro dela, com os dados no arquivo da Central). Só o gestor cadastra: as pessoas dos times não usam ferramenta de férias e o `ferias.html` não vai mais no pacote. Plano e decisões: [`plano-ferias.md`](plano-ferias.md).

| Tela | O que faz | Para quê |
|---|---|---|
| **Mapa** | Cards (fora hoje, pico do período, dias acima do limite, dias úteis sem ninguém fora), mapa de calor por dia, semanas mais cheias e mais tranquilas, barras por unidade; filtros por unidade e período | Ver de relance onde há mais e menos gente fora |
| **Calendário** | Mês a mês, uma linha por pessoa agrupada por unidade, com a contagem do dia no topo | Planejar e ajustar períodos, clicando na célula |
| **Pessoas** | Cadastro de pessoas (você, diretos e as pessoas de cada time, com o time de cada uma) e ausências (férias, folga, treinamento, outra), barra rápida, **Trazer pessoas da Central**, nota só local | Registrar as férias de todo mundo num lugar só |
| **Unidades** (gestor) | Times e grupos de outros gestores, chaves, o que foi lido. Na Central, os times vêm sozinhos da Integração; grupos importados das Finanças do Grupo | Somar os níveis de baixo |
| **Ajustes** | Pasta, chave do time ou do nível acima, publicar, limite de pessoas fora, dias úteis, feriados, nomes para cima, senha (na Central: trazer do Mapa separado) | Configurar |

**Planejar:** ao marcar uma ausência, o formulário mostra quantas outras pessoas já estão fora e se algum dia passa do limite, e sugere os três períodos com menos gente fora nos próximos seis meses.

**Níveis:** o gestor cadastra as férias de todo mundo do grupo (as dele, as dos diretos e as das pessoas de cada time) e publica o consolidado em `grupos/<grupo>/ferias/` depois de conferir; a liderança cadastra o grupo do gestor como unidade e soma do mesmo jeito ([ADR-0025](adr/0025-consolidacao-em-niveis.md) e [ADR-0026](adr/0026-ferias-em-niveis.md)).

---

## 10. Contratos para outras soluções (`contratos/`, 1.2)

Times e gestores que usam **ferramentas próprias** (sistema do time, planilha com macro, agente) podem aparecer no hub do gestor e na visão da **liderança** (líder de líderes) sem usar os nossos HTMLs: basta gravarem na pasta compartilhada os mesmos arquivos, no mesmo formato. A pasta `contratos/` reúne tudo o que essas soluções precisam respeitar ([ADR-0032](adr/0032-pasta-de-contratos.md)).

| Parte | O que traz | Para quê |
|---|---|---|
| **Arquitetura e níveis** (`01-arquitetura.md`) | Níveis time → gestor → liderança, layout da pasta com chave, dono, leitores e cadência de cada arquivo, como cada ferramenta lê | Saber onde gravar e o que precisa satisfazer para aparecer |
| **Criptografia** (`02-criptografia.md`) | Envelope `gestao-envelope/1`, AAD, famílias de chave (tarefas, finanças, grupo), entrega e troca, vetores de teste | Cifrar exatamente como as ferramentas decifram |
| **Regras de escrita** (`03-regras-de-escrita.md`) | Um dono por arquivo, retrato completo, revisão, HLC, gravação atômica, cópias de conflito, cadência, limites, dado pessoal mínimo | Não criar conflito no OneDrive nem perder dados |
| **Versionamento e códigos** (`04-versionamento-e-codigos.md`) | Versões dos contratos, slugs, prefixos, `PAG-042.F2`, `writer`, `kid`, centavos e datas | Nomear tudo do jeito que a conciliação espera |
| **Como integrar** (`05-como-integrar.md`) | Receitas: time → Central, finanças do time → gestor, gestor → liderança, férias, post-its; checklist; o que fazer quando algo não aparece | Integrar na prática |
| **Schemas** (`schemas/`) | JSON Schema de catálogo, status, métricas, plano financeiro (time e consolidado), diretriz e teto, férias, post-its, vistos e envelope | Validar o conteúdo |
| **Exemplos** (`exemplos/`) | Um cenário completo (time Pagamentos, grupo Canais, liderança) em claro e cifrado no layout real, com chaves públicas de exemplo | Copiar e adaptar |
| **Validador** (`validar.js`) | Confere uma pasta inteira, um arquivo ou um conteúdo em claro; cifra, decifra e roda os vetores. Só Node 20+, sem instalar nada | Saber se está certo antes de publicar |

Os exemplos são lidos, no teste da CI, pelas funções de leitura reais do hub, das Finanças do Grupo, do Mapa de Férias e do Quadro do Time. A pasta vai inteira no pacote .zip.

---

## 11. Visual experimental (pasta `experimental/`)

O pacote traz, numa pasta `experimental/`, **as mesmas seis ferramentas com um visual novo** (hub, assistente, Central com a página Férias, Quadro, Finanças do Grupo e do Time), para experimentar sem trocar o que os times já usam ([ADR-0034](adr/0034-visual-experimental.md)).

| O que muda | Como fica |
|---|---|
| **Cores** | Azul de destaque `#1e4fc8`, fundo cinza-azulado (`#f4f7fc`, nunca branco puro), sinais da mesma família: carmim só para atraso, âmbar só para atenção, verde-azulado para "no prazo"; escuro em azul-noite |
| **Trilho lateral** | Marinho (`#0b2155`), com o item ativo em branco sobre azul: a âncora da marca |
| **Fontes** | DM Sans no texto e Plus Jakarta Sans nos títulos e números, embutidas no HTML (sem rede) |
| **Selo** | "Visual experimental" discreto no canto inferior direito, ao lado do botão de tema |

| O que não muda | |
|---|---|
| **Funcionalidades** | Todas as do main. A versão experimental é montada a partir das mesmas fontes a cada pacote (`tools/build_experimental.py`), e a CI roda nela os testes de ponta a ponta, do Mapa de Férias e do aviso sem pastas |
| **Dados, senhas e chaves** | Os mesmos arquivos. Dá para abrir o mesmo arquivo de dados na versão atual e na experimental, e alternar quando quiser |
| **Tema** | Claro, escuro ou automático, com a mesma escolha das outras ferramentas |
| **Ícone da aba** | O mesmo da versão atual: um por ferramenta, com o lacre azul da Remessa ([ADR-0037](adr/0037-nome-remessa.md)) |

**Como ligar:** na tela de entrada de qualquer ferramenta (e na primeira tela do assistente), a caixa **Visual experimental** tem o botão **Experimentar o visual novo**. A escolha fica lembrada neste navegador: o `hub.html` de sempre, e cada ferramenta que já abriu no visual novo, passam a abrir a versão experimental sozinhos. Para desligar, **Voltar ao visual atual** na mesma caixa (ou `?visual=atual` no fim do endereço). Precisa da pasta `experimental/` ao lado dos HTMLs. Quadro e Finanças do Time gerados para um time não trocam: levam a configuração do time no próprio HTML ([ADR-0038](adr/0038-ligar-visual-experimental-na-entrada.md)). Também dá para abrir `experimental/hub.html` direto, e o `experimental/inicio.html` gera as ferramentas já no visual novo. Passo a passo na [seção 15](passo-a-passo.md#15-experimentar-o-visual-novo).

---

## 12. Revisão de Orçamento (`revisao_orcamento.html`, 1.10)

**Para quê:** montar o orçamento do ano seguinte com os times. Cada time manda um pedido em JSON, a executiva decide linha a linha olhando o total, envia a revisão e, quando a empresa decide, registra o que foi aprovado de fato. É diferente do Finanças do Grupo, que controla o ano corrente ([ADR-0046](adr/0046-revisao-de-orcamento.md)).

**Entrada:** um arquivo por time, no formato `gestao-orcamento-pedido/1` ([dicionário](../contratos/06-pedido-de-orcamento.md)), normalmente gerado por uma IA que faz o de-para do sistema do time. O `plano.json` dos times da Remessa também entra direto. Campos que a ferramenta não conhece são guardados e voltam idênticos no exportado. A importação lista esses campos, para quem fez o de-para conferir.

**A jornada em sete passos** (cada passo diz, no topo, para que serve):

| Passo | Para que serve |
|---|---|
| 1 · Preparar | Conferir os pedidos recebidos e, se quiser, definir o orçamento disponível e os objetivos estratégicos |
| 2 · Visão geral | Ver o tamanho do pedido e o que merece atenção primeiro (cartões de ação, OPEX/CAPEX, times, objetivos) |
| 3 · Decidir | Aprovar, ajustar, pôr em espera ou reprovar cada despesa **na própria linha**, com comentário. Na linha também se troca **OPEX/CAPEX** e a **prioridade do time** (Comprometido, Prioridade 1 a 3), com o que o time marcou indicado embaixo (1.9). Em cada grupo, as linhas vêm na prioridade que o time marcou: Comprometido, Prioridade 1, 2, 3 e, por último, as sem classificação (1.9.1). As colunas da linha são configuráveis (botão **Colunas**), inclusive com campos do sistema de origem |
| 4 · Priorizar | Ordenar as despesas e ver a linha d'água do orçamento, com sugestão do que reprovar. Em cada linha: ↑ subir, ↓ descer e **✕ despriorizar** (1.7), que leva a linha para baixo da linha d'água com o status **despriorizada** e tira o valor dela do revisado (no topo, nos totais e no exportado; 1.7.1). ↩ volta. Embaixo ficam só as reprovadas e em espera que o time pediu: as linhas sem pedido para o ano não aparecem |
| 5 · Comparar A-B | Comparar o que os times pediram (A) com o revisado (B), em ponte por time, objetivo ou categoria |
| 6 · Fechar a rodada | Enviar a revisão desta rodada: e-mail `.eml` para o Outlook com base JSON, planilha CSV e resumo executivo |
| 7 · Decisão final | **Depois da rodada:** registrar o que a empresa aprovou (total opcional, valores por linha, por time e por OPEX/CAPEX) e controlar a distribuição |

**Resumo executivo:** uma página só, com os valores: orçamento, OPEX, CAPEX, **compromissos já assumidos** (linhas marcadas `obrigatorio`) e quanto **% do orçamento está alinhado a compromissos já assumidos** (no total e por objetivo). O painel **Onde está o dinheiro** mostra barras grandes **por objetivo** ou **por time**, cada uma dividida em OPEX e CAPEX com a parte de compromissos hachurada, e a **matriz time × objetivo**; o filtro **Tudo / OPEX / CAPEX** mostra só um tipo. Passar o mouse mostra o valor; clicar numa barra ou célula abre o detalhe pela outra dimensão e a tabela com o **nome de cada linha**, categoria, OPEX/CAPEX e valor. **Comparação ano x ano:** quando os pedidos trazem `valorAnoAnterior`, o resumo mostra a variação sobre o ano anterior no total, em OPEX e CAPEX, em cada objetivo e em cada time (uma marca na barra indica o valor do ano anterior) e, no detalhe, o valor do ano anterior e a variação de cada linha. A variação compara só as despesas que já existiam; as que não têm valor do ano anterior aparecem como novas, e as reprovadas continuam contando na base do ano anterior. O visual é executivo: faixa azul-marinho com o nome do grupo e o orçamento total, cartões de OPEX, CAPEX e compromissos logo abaixo, e os compromissos sempre em dourado. Não mostra limites nem o que foi pedido. Abre no navegador e vira PDF pelo Imprimir. Há uma versão da rodada (passo 6) e uma da decisão final (passo 7).

**Decisão final:** os valores finais começam iguais ao revisado. Mudar o total, um time ou OPEX/CAPEX reparte o valor novo entre as linhas, na proporção atual. Também dá para ajustar uma linha só. Com o total em branco, vale a soma das linhas. O exportado ganha `decisaoFinal` e o `valorFinal` de cada linha.

**Abre já com os dados (1.2):** ao abrir, a ferramenta lê sozinha o arquivo `revisao-orcamento-dados.js` que estiver na mesma pasta do `revisao_orcamento.html`. Ele pode trazer o exercício inteiro (abre direto no passo em que estava; se estiver cifrado, pede a senha) ou os pedidos dos times (são importados na hora). Em **Ajustes › Abrir já com os dados**, **Gravar na pasta da ferramenta** grava esse arquivo a cada mudança (Chrome ou Edge) e **Baixar o arquivo de dados** entrega o arquivo para você pôr na pasta. Se este navegador tiver um rascunho mais novo do mesmo exercício, vale o mais novo; se o rascunho for de outro exercício, os dados da pasta aparecem como opção na abertura e nada é substituído sozinho.

**Grupos de orçamento com várias linhas (1.3):** um grupo (pacote, squad, conta) pode ter quantas linhas de orçamento precisar, pelo campo `grupoOrcamento` do pedido. No Decidir, **Agrupar por › Grupo de orçamento** junta as linhas do grupo, com o total, **Aprovar o grupo** e **−10% no grupo**; cada linha continua com a própria decisão, mesmo quando o sistema de origem repetiu o `id`. O grupo também aparece como coluna da linha, no detalhe da despesa, no Comparar A-B e no CSV ([ADR-0048](adr/0048-grupo-de-orcamento-e-arquivo-por-time.md)).

**Orçado do ano anterior, o ponto de partida (1.3):** no Preparar, a tabela **Pedidos recebidos** tem a coluna **Orçado 2026** na linha de cada time (já preenchida quando o time informou no pedido, editável), com a variação do solicitado de 2027; o total é a soma dos times. A barra do topo passa a mostrar **Orçado 2026**, **Solicitado** e **Revisado** com a variação; o Comparar A-B ganha o quadro **Orçado 2026 → solicitado e revisado 2027**; o resumo executivo diz quanto o total varia sobre o orçado em 2026; e o exportado leva os três valores, também por time.

**Corrigir nome do grupo e responsável (1.3):** no Decidir, agrupado por grupo de orçamento, **✎ Nome e responsável** renomeia o grupo e troca quem responde por ele (vale para todas as linhas do grupo); agrupado por time, **✎ Responsável** troca o responsável do time. O pedido original não muda: o novo nome e o novo responsável saem ao lado, no arquivo revisado.

**Exportar consolidado ou por time (1.3):** em **Fechar a rodada**, a **base consolidada** (.json e .csv, todos os times) e, no cartão **Um arquivo por time**, o .json e o .csv de cada time, só com o pedido dele e as decisões. **Baixar um arquivo por time** grava todos de uma vez na pasta que você escolher (Chrome ou Edge) ou baixa um a um. O arquivo do time não leva o orçamento disponível do grupo.

**Despesas descontinuadas (1.5):** linhas que vieram no arquivo sem valor pedido para o exercício (comum no modelo de finanças, que traz as despesas do ano anterior zeradas) ficam **ocultas no Decidir** por padrão: a caixa **Ocultar N linhas sem pedido para 2027**, ao lado da busca, mostra ou esconde. A Visão geral ganha o cartão **Descontinuadas em 2027 · por time** (com o valor do ano anterior, quando o pedido informa, e **Ver no Decidir** para ver só elas), e o resumo executivo, a seção **Despesas descontinuadas em 2027**, agrupada por time.

**Mesmo líder, responsáveis diferentes (1.8):** arquivos com o mesmo nome de time (por exemplo, vários arquivos de finanças do mesmo líder) e responsáveis diferentes entram como **times separados**, com o nome "Líder · Responsável"; a importação mostra "Time separado" enquanto você digita. Em toda a ferramenta (Decidir, Comparar A-B, Priorizar, resumo executivo e Decisão final), o time de cada despesa é o do arquivo importado: dois times que ficarem com o mesmo nome aparecem com o responsável ao lado e nunca se misturam. Exercício já importado com os times juntos: remova o time em **Ajustes › Pedidos importados** e importe os arquivos de novo.

**Arquivos de finanças nunca se juntam sozinhos (1.9):** no modelo de finanças, o nome padrão do time é o líder e os ids (T1, T2…) se repetem de um time para outro; juntar dois arquivos pelo id trocava linhas de um time pelas de outro. Agora cada arquivo diferente entra como um time: os que viriam com o mesmo nome já chegam na importação como "Líder · responsável mais frequente nas linhas" (ou "Líder · nome do arquivo"). Para juntar de propósito, dê o mesmo nome na janela de importação. O mesmo arquivo importado de novo continua atualizando o seu time. O rótulo de cada time é sempre único (responsável, depois o arquivo), inclusive no resumo executivo, que agrupava pelo nome.

**Planilha do líder com linhas de outros times (1.9.2):** o arquivo de finanças de um time costuma ser a planilha inteira do líder, com as linhas de todos os responsáveis dele, e cada time preenche só as suas. As linhas sem valor no ano de um responsável que não tem nenhuma linha com valor no arquivo são de outro time: ficam fora da revisão (não aparecem no Decidir nem como descontinuadas deste time, no painel e no resumo executivo) e voltam intactas no exportado. A importação avisa quantas são e de quem.

**Versão de leitura do exercício (1.10):** em **Fechar a rodada**, o cartão **Versão de leitura do exercício** gera um HTML só de leitura, com os dados embutidos, para quem não participou da revisão entender o que mudou: abre em qualquer navegador, sem a ferramenta e sem senha, e nada é editável. Tem a mesma identidade visual do resumo executivo (faixa azul-marinho, cartões, dourado) e gráficos: **Do pedido ao revisado** (cascata com quanto saiu em ajustes, reprovadas, em espera e despriorizadas), **Decisões** (rosca), **Pedido × revisado por time** (barras com o orçado do ano anterior e a decisão final marcados), **OPEX e CAPEX**, **De onde saiu o corte** (matriz time × tipo de decisão) e, por time, **Ano a ano** (orçado, pedido, revisado e final) e uma barra pedido × revisado em cada despesa. Na abertura, também a tabela **O que mudou em cada time** (orçado do ano anterior, pedido, revisado, diferença, decisão final quando houver e quantas despesas mudaram); clicando num time, os totais dele, a contagem de aprovadas, ajustadas, reprovadas, em espera e despriorizadas, e a lista **O que mudou** despesa por despesa (pedido, revisado, diferença, decisão, comentário, reclassificação de OPEX/CAPEX ou de prioridade, posição na priorização e a decisão final), mais as que ficaram como o time pediu e as sem pedido para o ano. Em **Um arquivo por time**, o botão **leitura** gera a versão de um time só, com só os dados dele, para devolver ao time. Imprime em PDF.

**Auditoria do time de cada despesa (1.9.3):** o responsável sugerido para o nome de um arquivo de finanças é o das linhas com valor (não o das linhas zeradas de outros times); nomes lembrados de importações antigas também não juntam arquivos diferentes; juntar de propósito duas planilhas do líder não deixa a linha zerada de um time apagar a linha preenchida do outro; remover um time em Ajustes apaga as decisões, a ordem e os nomes dele, para não passarem a outro time com o mesmo identificador (e Ajustes › Pedidos importados voltou a abrir com arquivos de finanças). Um teste automático monta exercícios com a planilha inteira do líder em cada arquivo (todos de uma vez, um por vez, renomeados para o mesmo nome, salvos e reabertos, com nomes antigos lembrados, time removido e reimportado) e confere o time de cada despesa nas linhas, no Decidir, no Priorizar, nos agrupamentos por time, nas descontinuadas, no resumo executivo (revisado e decisão final), nos exportados consolidado e por time, no modelo de finanças e no CSV.

**OPEX/CAPEX e prioridade na linha (1.9):** no Decidir, a coluna **OPEX/CAPEX · prioridade** traz duas listas na linha (uma embaixo da outra). Vem o que o time marcou; ao trocar, a linha fica destacada e mostra embaixo "time: …". A troca vale para os totais, o Priorizar (Comprometido não entra na sugestão de corte), a régua e o resumo executivo. No exportado da Remessa, sai em `_revisao.natureza` e `_revisao.classificacao`; no modelo de finanças, a prioridade revisada sai no `tipo` (o modelo não tem campo de OPEX/CAPEX). Escolher de novo o que o time marcou desfaz a troca.

**Mais números na Visão geral (1.9):** abaixo dos quatro cartões principais, **Mais números da rodada**: quanto foi cortado (e quantas reprovadas e ajustadas), revisado contra o orçado do ano anterior, variação das mesmas despesas do ano anterior, quanto do revisado é compromisso, quanto é CAPEX, quanto ficou em espera ou despriorizado, concentração nos 3 maiores times, valor médio por linha, quantos times crescem sobre o ano anterior e quantas linhas foram reclassificadas. Só aparecem os que têm dado.

**Salvar o exercício (1.8):** o botão **💾 Salvar o exercício**, no topo de todas as telas, gera o `revisao-orcamento-dados.js` com o exercício inteiro (pedidos, nomes, decisões, prioridades e decisão final). Envie junto com o `revisao_orcamento.html`: na mesma pasta, quem abrir o HTML vê o exercício como está. Com senha ligada, o arquivo sai cifrado.

**Nome do time na importação (1.6):** a importação mostra, para cada arquivo, o **nome do time** e o **responsável**, editáveis, **antes** de juntar. O nome define o time: arquivos com o mesmo nome são juntados (finanças do mesmo líder, pelo id da linha) ou atualizam o time que já está na revisão, e a tela avisa enquanto você digita ("Mesmo time de…", "Já existe o time…"). Para manter separados, por exemplo dois arquivos de finanças do mesmo líder, dê nomes diferentes. O nome dado a um arquivo volta preenchido quando ele é reimportado. **Não importar** desiste sem mexer em nada. O exportado sai com os nomes novos e os originais em `origemOriginal`.

**Corrigir o nome do time e o responsável (1.5):** no Preparar, na tabela **Pedidos recebidos**, o nome do time e o responsável de cada time são campos editáveis; embaixo aparece o que veio no arquivo. A troca vale para todas as telas, o resumo e o CSV, e o arquivo exportado sai com os **nomes novos** (no pedido da Remessa, em `origem`; no modelo de finanças, no líder das linhas), com os originais guardados em `origemOriginal`. Reimportar o pedido do time mantém o nome dado na revisão.

**Dois modelos de arquivo: Remessa e finanças (1.4):** a importação reconhece sozinha o modelo de cada arquivo e diz qual é: o **dicionário da Remessa** (`gestao-orcamento-pedido/1`), o **plano do time** ou o **modelo de finanças** (`{ v, rows }`, o arquivo que a ferramenta do time de finanças baixa). No modelo de finanças, o líder vira o time; grupo, responsável, classe, fornecedor, os 12 meses e a régua (Comprometido = compromisso, Prioridade 1 a 3 = prioridade do time) entram no dicionário; as linhas vazias do modelo ficam guardadas e voltam no exportado. Dois arquivos do mesmo líder se juntam pelo id da linha (a linha preenchida atualiza, a vazia não apaga, a nova entra). Em **Fechar a rodada › Modelo do JSON**, escolha **Remessa** (com as decisões e os comentários em cada linha) ou **Modelo de finanças** (o arquivo de preenchimento de finanças com o valor revisado nos 12 meses, reprovadas zeradas e os pedidos da Remessa como linhas novas). Vale para o consolidado, o arquivo de cada time e o e-mail ([ADR-0049](adr/0049-dois-modelos-de-orcamento.md), [contrato 07](../contratos/07-modelo-de-financas.md)).

**Régua e fornecedores (1.4):** quando os pedidos trazem esses dados (o modelo de finanças sempre traz), a Visão geral ganha dois cartões: **Régua do time** (quanto é Comprometido e quanto é Prioridade 1, 2 e 3, e o que está sem classificação) e **Fornecedores** (os maiores e quanto os 5 primeiros concentram). O cartão **Líder › responsável** saiu na 1.6.1, a pedido; a leitura por responsável continua no Decidir (Agrupar por › Responsável). Cada cartão leva ao Decidir agrupado por aquela dimensão; Decidir e Comparar A-B também agrupam por classificação, fornecedor e responsável.

**Recuperação e segurança:** cada mudança fica guardada neste navegador e, se você escolher, num arquivo de trabalho no disco. Se a aba fechar, ao abrir de novo aparece **Continuar de onde parei**. A senha é **opcional** (Ajustes › Proteger com senha): ligada, o rascunho e o arquivo de trabalho ficam cifrados e a ferramenta pede a senha ao abrir. Os arquivos exportados para envio não são cifrados. A ferramenta começa no modo claro.

---

## 13. Pedido de Orçamento (`pedido_orcamento.html`, 1.2)

**Para quê:** o outro lado da Revisão de Orçamento. O time monta o pedido de orçamento do ano seguinte, despesa por despesa, e a ferramenta gera o JSON no formato que a Revisão lê (`gestao-orcamento-pedido/1`), sem de-para e sem precisar conhecer o [dicionário](../contratos/06-pedido-de-orcamento.md) ([ADR-0047](adr/0047-pedido-de-orcamento.md)).

**A jornada em quatro passos** (cada passo diz, no topo, para que serve):

| Passo | Para que serve |
|---|---|
| 1 · Sobre o pedido | Dizer de quem é o pedido (time, grupo, responsável), de que ano, em que moeda e, se quiser, o **total orçado no ano anterior** (ponto de partida, comparado no Conferir e na Revisão), e escolher de onde vêm as despesas |
| 2 · Despesas | Escrever cada despesa **na própria linha**: **grupo de orçamento** (várias despesas podem ter o mesmo grupo), descrição, categoria, OPEX/CAPEX, novo ou recorrente, valor, valor do ano anterior, prioridade, objetivo estratégico e compromisso já assumido. O ▾ abre a justificativa, o **responsável pela despesa**, o **valor por mês**, a iniciativa, o fornecedor, o centro de custo e o id |
| 3 · Conferir | Ver o que impede a Revisão de ler alguma linha (sem descrição, sem valor, valor negativo) e o que ajuda quem revisa (sem justificativa, sem categoria, sem OPEX/CAPEX, id repetido). Mostra o pedido por categoria, por **grupo de orçamento** e por objetivo, em OPEX e CAPEX, os gastos novos, os compromissos e a variação das recorrentes sobre o ano anterior. Clicar numa despesa abre a linha |
| 4 · Gerar o JSON | Ver o arquivo exatamente como sai, **baixar**, **copiar**, **gravar direto num arquivo** e gerar um **e-mail `.eml`** com o JSON anexo e o resumo no corpo, pronto para o Outlook |

**De onde vêm as despesas** (dá para combinar):
- **Digitar:** uma linha por despesa. Valores como no Excel ("52.000", "52 mil", "1,2 mi"). Enter na última descrição abre uma linha nova.
- **Colar de uma planilha:** copie do Excel com o cabeçalho. As colunas são reconhecidas pelo nome (Grupo, Responsável, Descrição, Valor, Categoria, OPEX/CAPEX, Objetivo, Compromisso…) e colunas de meses ("jan/27", "01/2027") viram o valor por mês. Dá para trocar o destino de cada coluna. As que não são do dicionário podem ir como **campo extra** e saem no JSON como vieram.
- **Trazer do plano de finanças do time:** o `plano.json` do Finanças do Time, aberto ou o cifrado da pasta compartilhada (pede a chave de finanças do time, que não fica guardada). Cada linha do plano vira uma despesa com o valor de cada mês do ano escolhido, do **orçado** ou da **previsão**.
- **Abrir um pedido já gerado:** para continuar ou reaproveitar o do ano anterior. Campos de outros sistemas são preservados.
- **Abrir o arquivo do modelo de finanças (1.2):** o `{ v, rows }` baixado da ferramenta do time de finanças. A ferramenta reconhece o modelo, traz as linhas preenchidas (grupo, responsável, classe, fornecedor, 12 meses, Comprometido/Prioridade) e guarda as vazias.

**Gerar nos dois modelos (1.2):** em **Gerar o JSON › Modelo do arquivo**, escolha **Remessa (dicionário)** ou **Modelo de finanças**. Quem abriu um arquivo de finanças já começa nele, e gerar sem mexer devolve o arquivo idêntico, com as linhas vazias. Despesa nova sai como linha nova (`N…`) com os 12 meses e a régua. Campos que o modelo de finanças não tem (natureza, justificativa, objetivo) só vão no modelo da Remessa ([ADR-0049](adr/0049-dois-modelos-de-orcamento.md)).

**Várias linhas por grupo (1.1):** dê o mesmo **Grupo** a cada despesa do grupo, ou duplique (⧉) uma linha: a cópia fica no mesmo grupo. Cada linha mantém o próprio id; ao colar uma planilha em que o código do grupo se repete, cada despesa ganha um id novo e o código pode ir para a coluna Grupo ([ADR-0048](adr/0048-grupo-de-orcamento-e-arquivo-por-time.md)).

**Nada se perde:** abrir um pedido e gerar de novo devolve o mesmo arquivo (só muda a hora de envio). Cada linha ganha um **id** com o prefixo do time (ex.: `PAG-L01`), que mantém as decisões da Revisão ligadas à linha quando o time reenvia.

**Recuperação e segurança:** cada mudança fica guardada neste navegador; se a aba fechar, aparece **Continuar de onde parei**. Se você escolher um arquivo (pílula do topo ou **Gravar direto num arquivo**), cada mudança é gravada nele, já como o JSON final. A senha é **opcional** e protege só o rascunho do navegador: o pedido não é cifrado, porque é o arquivo que vai para quem revisa. A ferramenta começa no modo claro.

