// Teste de ponta a ponta da Revisão de Orçamento (financas/revisao_orcamento.html, ADR-0046).
// Uso: node financas/testes/teste-revisao.js   (precisa do Playwright e do Chromium instalados)
// GERAR=1 regrava contratos/exemplos/orcamento/revisao.json com a base exportada neste teste.
// TELAS=pasta salva as telas de cada passo e o resumo executivo.
const { chromium } = require('playwright');
const { spawnSync } = require('child_process');
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const RAIZ = path.resolve(__dirname, '..', '..');
const PEDIDOS = path.join(RAIZ, 'contratos', 'exemplos', 'orcamento', 'pedidos');
const SENHA = 'senha-de-teste-123';
let falhas = 0;
const ok = (c, msg) => { console.log((c ? '  ok  ' : '  FALHOU  ') + msg); if (!c) falhas++; };

const srv = http.createServer((q, r) => {
  const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); fs.createReadStream(f).pipe(r);
});
const btn = (p, r) => p.click(`#dlg [data-r="${r}"]`);
const semToasts = p => p.evaluate(() => document.querySelectorAll('.toast').forEach(t => t.remove()));

(async () => {
  await new Promise(r => srv.listen(0, r));
  const url = `http://127.0.0.1:${srv.address().port}/financas/revisao_orcamento.html`;
  const browser = await chromium.launch();
  // Sistema em modo escuro: a Revisão de Orçamento começa no claro mesmo assim (data-tema-padrao).
  const ctxB = await browser.newContext({ colorScheme: 'dark', viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  const erros = [];
  const nova = async () => { const p = await ctxB.newPage(); p.on('pageerror', e => erros.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/revisao-orcamento-dados\.js/.test(m.location().url || '')) erros.push(m.text()); }); await p.goto(url); return p; };
  const telas = process.env.TELAS; if (telas) fs.mkdirSync(telas, { recursive: true });
  const tela = async (p, nome) => { if (!telas) return; await semToasts(p); await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: path.join(telas, nome + '.png'), fullPage: true }); };

  console.log('Abertura');
  const p = await nova();
  ok(await p.evaluate(() => document.documentElement.dataset.tema) === 'claro', 'começa no modo claro, mesmo com o sistema no escuro');
  ok(await p.isVisible('#wImp') && await p.isVisible('#wEx'), 'boas-vindas com importar, abrir e dados de exemplo');

  console.log('Importar pedidos');
  const arquivos = fs.readdirSync(PEDIDOS).filter(f => f.endsWith('.json')).map(f => path.join(PEDIDOS, f));
  await p.setInputFiles('#arqs', arquivos); await p.waitForSelector('#dlg [data-r="ok"]');
  const rel = await p.textContent('#dlg');
  ok(/codigoSap/.test(rel) && /rateio/.test(rel), 'relatório da importação lista os campos não interpretados que serão preservados');
  await btn(p, 'ok'); await p.waitForSelector('.serve');
  ok(await p.evaluate(() => db.pedidos.length === 5 && linhas().length === 20 && totais().A === 849000000), '5 pedidos, 20 linhas, R$ 8.490.000 pedidos');
  ok(await p.evaluate(() => db.objetivos.length === 5), 'objetivos estratégicos criados a partir dos pedidos');

  console.log('Orçado 2026 (ponto de partida) contra solicitado e revisado 2027');
  ok(await p.evaluate(() => partidaTotal() === 717000000), 'o total orçado em 2026 vem da soma do orcadoAnoAnterior dos pedidos (R$ 7.170.000)');
  ok(/Orçado 2026/.test(await p.textContent('#topo')), 'a barra do topo mostra o orçado 2026 ao lado do solicitado e do revisado');
  ok(await p.$$eval('[data-pt]', is => is.length) === 5, 'Preparar traz o orçado 2026 na linha de cada time, editável');
  await p.fill('[data-pt="pagamentos"]', '1,4 mi'); await p.press('[data-pt="pagamentos"]', 'Tab'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => partidaTotal() === 747000000), 'o orçado 2026 fica na linha de cada time; corrigir um time muda o total (soma)');
  const oa = await p.evaluate(() => montarSaida().revisao.orcadoAnoAnterior);
  ok(oa && oa.ano === 2026 && oa.total === 7470000 && oa.solicitado === 8490000 && oa.porTime.length === 5, 'o exportado traz o orçado 2026, o solicitado e o revisado, também por time');
  ok(await p.evaluate(() => montarSaida('pagamentos').revisao.orcadoAnoAnterior.total) === 1400000, 'no arquivo do time, o orçado 2026 é o do time');
  await p.click('.nv[data-v="ab"]').catch(() => {});
  ok(/Orçado 2026 → solicitado e revisado 2027/.test(await p.evaluate(() => { const d = document.createElement('div'); vAB(d, linhas()); return d.textContent; })), 'Comparar A-B mostra orçado 2026 → solicitado e revisado 2027');
  ok(/sobre o total orçado em 2026/.test(await p.evaluate(() => montarApresentacao())), 'o resumo executivo compara o total com o orçado em 2026');
  await p.evaluate(() => mudar(() => { delete db.partidaTime.pagamentos; }));

  console.log('Para que serve, em cada passo');
  const passos = await p.evaluate(() => PASSOS.map(x => x[0]));
  ok(passos.length === 7 && passos.at(-1) === 'final', 'sete passos; o último é a decisão final da empresa');
  let todos = true;
  for (const k of passos) { await p.click(`.nv[data-v="${k}"]`); const t = (await p.textContent('.serve')).trim(); if (!/^Para /.test(t) || t.length > 120) todos = false; }
  ok(todos, 'cada passo diz em uma linha para que serve');
  ok(/rodada/i.test(await p.evaluate(() => PASSOS.find(x => x[0] === 'exportar')[2])) && /empresa/.test(await p.evaluate(() => PASSOS.find(x => x[0] === 'final')[2])), 'fechar a rodada e decisão final da empresa têm nomes distintos');

  console.log('Decidir na própria linha');
  await p.click('.nv[data-v="revisao"]'); await p.selectOption('#rAgr', 'time');
  const k = await p.evaluate(() => linhas().map(r => r.key));
  const dec = (key, d) => p.click(`[data-dec="${d}"][data-k="${key}"]`);
  await dec(k[0], 'aprovado');
  await dec(k[1], 'ajustado'); await p.fill(`.ins-b[data-k="${k[1]}"]`, '-20%'); await p.press(`.ins-b[data-k="${k[1]}"]`, 'Enter');
  await dec(k[2], 'espera');
  await dec(k[3], 'cortado');
  await p.fill(`[data-com="${k[3]}"]`, 'Rever no 2º semestre'); await p.press(`[data-com="${k[3]}"]`, 'Enter'); await p.waitForTimeout(100);
  ok(!(await p.isVisible('#dlg[open]')), 'nenhuma decisão abre pop-up');
  const st = await p.evaluate(ks => { const m = new Map(linhas().map(r => [r.key, r])); return ks.slice(0, 4).map(x => situacao(m.get(x))); }, k);
  ok(JSON.stringify(st) === JSON.stringify(['aprovado', 'ajustado', 'espera', 'cortado']), 'aprovar, ajustar, pôr em espera e reprovar pela linha');
  ok(await p.evaluate(x => { const r = linhas().find(r => r.key === x); return r.d.B === Math.round(r.A * 0.8 / 100) * 100; }, k[1]), 'Ajustar aceita “-20%” no valor revisado');
  ok(await p.evaluate(x => linhas().find(r => r.key === x).d.com === 'Rever no 2º semestre', k[3]), 'comentário escrito na própria linha');
  ok(await p.evaluate(() => [...document.querySelectorAll('.st-cortado .ins-b')].every(i => i.disabled)), 'linha reprovada fica sem valor editável');

  console.log('Colunas configuráveis');
  await p.click('#rCols'); await p.check('[data-col="x:codigoSap"]'); await p.uncheck('[data-col="comentario"]');
  await p.click('#dlg [data-x]'); await p.waitForTimeout(100);
  const cab = await p.$$eval('table.rv thead th', ths => ths.map(t => t.textContent.trim()));
  ok(cab.includes('codigoSap') && !cab.includes('Comentário'), 'liga um campo do sistema de origem e desliga o comentário');
  ok(await p.evaluate(() => db.colunas.includes('x:codigoSap')), 'a escolha das colunas fica salva no exercício');
  await p.click('#rCols'); await p.click('#mcPad'); await p.waitForTimeout(100);

  console.log('Detalhe com os campos do sistema de origem recolhidos');
  await p.click(`[data-det="${k[0]}"]`); await p.waitForSelector('#dlg details.pres');
  ok(!(await p.evaluate(() => document.querySelector('#dlg details.pres').open)), 'campos não usados ficam num bloco recolhido');
  ok(!(await p.isVisible('#dlg [data-dec]')), 'o detalhe não decide: a decisão fica na linha');
  await p.click('#dlg .mf [data-x]');
  await tela(p, '3-decidir');

  console.log('Exportar');
  const saida = await p.evaluate(() => montarSaida());
  const orig = JSON.parse(fs.readFileSync(path.join(PEDIDOS, 'pagamentos.json'), 'utf8'));
  const exp = saida.pedidos.find(x => x.conteudo.origem.timeId === 'pagamentos').conteudo;
  const semRev = JSON.parse(JSON.stringify(exp)); semRev.linhas.forEach(l => delete l._revisao);
  ok(JSON.stringify(semRev) === JSON.stringify(orig), 'o pedido volta idêntico, só com _revisao em cada linha');
  const decs = saida.pedidos.flatMap(x => x.conteudo.linhas).map(l => l._revisao.decisao);
  ok(['aprovado', 'ajustado', 'em-espera', 'reprovado'].every(d => decs.includes(d)), 'decisões exportadas como aprovado, ajustado, em-espera e reprovado');
  const csv = await p.evaluate(() => montarCsv());
  ok(/;decisao;valorFinal;/.test(csv.split('\r\n')[0]) && /extra\.codigoSap/.test(csv.split('\r\n')[0]), 'CSV com decisão, valor final e campos extras');
  await p.click('.nv[data-v="exportar"]'); await p.fill('#eTo', 'consolida@empresa.exemplo'); await p.press('#eTo', 'Tab');
  const eml = await p.evaluate(() => montarEml(true));
  ok(/^To: consolida@empresa\.exemplo/m.test(eml) && /X-Unsent: 1/.test(eml) && /resumo-executivo\.html/.test(eml) && /\.csv"/.test(eml), 'e-mail .eml pronto para o Outlook, com base, planilha e resumo');
  await tela(p, '6-fechar-a-rodada');

  console.log('Resumo executivo de uma página');
  const resumo = await p.evaluate(() => montarApresentacao());
  ok(!/limite|disponível|solicitad|pedido pelos/i.test(resumo.replace(/<script[\s\S]*?<\/script>/g, '')), 'sem limites e sem o que foi pedido: só valores');
  ok(/Compromissos já assumidos/.test(resumo), 'mostra os compromissos já assumidos');
  const rp = await ctxB.newPage(); rp.on('pageerror', e => erros.push('resumo: ' + e.message)); await rp.setContent(resumo);
  ok(await rp.locator('.pg').count() === 1, 'uma página só');
  ok(/\d+% do orçamento/.test(await rp.textContent('.pg')) && /alinhado a contratos e obrigações/.test(await rp.textContent('.pg')), 'percentual do orçamento em compromissos já assumidos');
  ok(/[▲▼] \d+% sobre 2026/.test(await rp.textContent('header')) && await rp.locator('.rw .mk').count() >= 3 && /[▲▼] \d+% sobre 2026/.test(await rp.textContent('.rw[data-id] >> nth=0')), 'comparação ano x ano: total, marca do ano anterior e variação em cada barra');
  const nRw = await rp.locator('.rw[data-id]').count(); ok(nRw >= 5, `barras por objetivo (${nRw})`);
  await rp.hover('.rw[data-id] >> nth=0'); await rp.waitForTimeout(100);
  ok(await rp.evaluate(() => getComputedStyle(document.getElementById('tip')).opacity === '1'), 'interativo: passar o mouse mostra o valor');
  await rp.click('.rw[data-id] >> nth=0'); await rp.waitForSelector('.det .ln');
  ok(await rp.locator('.det .ln tbody tr').count() >= 2, 'clicar na barra chega ao nome das linhas');
  ok(/2026/.test(await rp.textContent('.det .ln tr >> nth=0')) && /nova|[▲▼] \d+%/.test(await rp.textContent('.det .ln')), 'linhas com o valor do ano anterior e a variação');
  await rp.click('[data-v="t"]'); await rp.click('[data-n="C"]'); await rp.waitForTimeout(100);
  const capT = await rp.evaluate(() => [...document.querySelectorAll('.rw[data-id]')].length); ok(capT >= 1, `CAPEX por time (${capT} times)`);
  await rp.click('[data-v="m"]'); await rp.click('[data-n=""]'); await rp.waitForSelector('.mx td[data-id]');
  await rp.click('.mx td[data-id] >> nth=0'); await rp.waitForSelector('.det .ln');
  ok(await rp.locator('.det .ln tbody tr').count() >= 1, 'matriz time × objetivo: clicar na célula mostra as linhas');
  await rp.click('[data-v="o"]'); await rp.waitForTimeout(50);
  if (telas) await rp.locator('.pg').screenshot({ path: path.join(telas, '7-resumo-executivo.png') });
  await rp.close();

  console.log('Decisão final da empresa (passo 7)');
  await p.click('.nv[data-v="final"]');
  const revisado = await p.evaluate(() => totaisFinal(linhas()).B);
  ok(await p.evaluate(() => totaisFinal(linhas()).C === totaisFinal(linhas()).B), 'começa igual ao revisado');
  await p.fill('#fTot', '6 mi'); await p.press('#fTot', 'Tab'); await p.waitForSelector('#fDist');
  await p.click('#fDist');
  ok(await p.evaluate(() => totaisFinal(linhas()).C === 600000000), 'distribui o total da empresa entre as linhas, sem sobra de centavos');
  const cart = p.locator('[data-ft="Cartões"]'); await cart.fill('1,5 mi'); await cart.press('Enter'); await p.waitForTimeout(100);
  ok(await p.evaluate(() => linhas().filter(r => r.time === 'Cartões').reduce((s, r) => s + valFinal(r), 0) === 150000000), 'o valor de um time é repartido entre as linhas dele');
  const opx = p.locator('[data-fn="CAPEX"]'); await opx.fill('2 mi'); await opx.press('Enter'); await p.waitForTimeout(100);
  ok(await p.evaluate(() => totaisFinal(linhas()).capexC === 200000000), 'CAPEX final ajustado e repartido');
  await p.fill('#fTot', ''); await p.press('#fTot', 'Tab'); await p.waitForTimeout(100);
  ok(await p.evaluate(() => db.final.total === null) && !(await p.isVisible('#fDist')), 'total em branco: vale a soma das linhas');
  await p.click('#fReg'); await p.waitForTimeout(100);
  ok(await p.evaluate(() => passoFeito('final', linhas())), 'decisão final registrada');
  const sf = await p.evaluate(() => montarSaida());
  const somaFin = sf.pedidos.flatMap(x => x.conteudo.linhas).reduce((s, l) => s + l._revisao.valorFinal, 0);
  ok(Math.abs(somaFin - sf.decisaoFinal.distribuidoNasLinhas) < 0.01 && sf.decisaoFinal.porTime.length === 5 && sf.decisaoFinal.totalInformado === null, 'exportado traz decisaoFinal e valorFinal em cada linha');
  ok(sf.revisao.totais.revisado * 100 === revisado, 'a decisão final não mexe no revisado da rodada');
  const rf = await p.evaluate(() => montarApresentacao('final'));
  ok(/Decisão final da empresa/.test(rf) && rf.includes((await p.evaluate(() => fmtMoeda(totaisFinal(linhas()).C, 'BRL')))), 'resumo executivo da decisão final usa os valores finais');
  await tela(p, '7-decisao-final');

  console.log('Contrato');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'revisao-')), arq = path.join(tmp, 'revisao.json');
  fs.writeFileSync(arq, JSON.stringify(sf, null, 1));
  const v = spawnSync(process.execPath, [path.join(RAIZ, 'contratos', 'validar.js'), 'conteudo', arq], { encoding: 'utf8' });
  ok(v.status === 0, 'a base exportada passa no validador dos contratos (gestao-orcamento-revisao/1)' + (v.status ? '\n' + v.stdout : ''));
  if (process.env.GERAR) {
    const ex = JSON.parse(JSON.stringify(sf)); ex.revisao.em = '2026-12-15T09:00:00-03:00'; ex.revisao.id = 'rev-exemplo'; ex.decisaoFinal.registradaEm = '2026-12-15T09:30:00-03:00';
    ex.pedidos.forEach(x => { x.importadoEm = '2026-12-15T08:00:00.000Z'; });
    fs.writeFileSync(path.join(RAIZ, 'contratos', 'exemplos', 'orcamento', 'revisao.json'), JSON.stringify(ex, null, 2) + '\n');
    console.log('  contratos/exemplos/orcamento/revisao.json regravado');
  }

  console.log('Recuperação e senha opcional');
  await p.reload(); await p.waitForSelector('.serve');
  ok(await p.evaluate(() => db.pedidos.length === 5 && view === 'final'), 'recarregar a aba volta ao mesmo passo, sem perder nada');
  const p2 = await ctxB.newPage(); p2.on('pageerror', e => erros.push(e.message));
  await p2.addInitScript(() => sessionStorage.clear()); await p2.goto(url);
  await p2.waitForSelector('#wCont'); ok(/Continuar de onde parei/.test(await p2.textContent('.cont')), 'aba fechada e aberta de novo: “Continuar de onde parei”');
  await p2.click('#wCont'); await p2.waitForSelector('.serve');
  ok(await p2.evaluate(() => db.final?.registradaEm && Object.keys(db.dec).length === 20), 'continua com as decisões e a decisão final');
  await p2.click('.nv[data-v="ajustes"]'); await p2.click('#aCif');
  await p2.fill('#s1', SENHA); await p2.fill('#s2', SENHA); await p2.click('#sOk'); await p2.check('#cofreOk'); await p2.click('#cofreBtn');
  await p2.waitForTimeout(1500);
  const bruto = await p2.evaluate(() => localStorage.getItem('revisao-orcamento.rascunho'));
  ok(JSON.parse(bruto).schema === 'gestao-local-cifrado/1' && !/Pagamentos|Squad/.test(bruto), 'com senha, o rascunho fica cifrado neste navegador');
  const p3 = await ctxB.newPage(); p3.on('pageerror', e => erros.push(e.message));
  await p3.addInitScript(() => sessionStorage.clear()); await p3.goto(url); await p3.waitForSelector('#wCont');
  ok(/Protegido com senha/.test(await p3.textContent('.cont')), 'boas-vindas não mostram dados do rascunho cifrado');
  await p3.click('#wCont'); await p3.waitForSelector('#pw'); await p3.fill('#pw', 'senha-errada-000'); await btn(p3, 'ok');
  await p3.waitForSelector('#pw'); await p3.fill('#pw', SENHA); await btn(p3, 'ok'); await p3.waitForSelector('nav.rail');
  ok(await p3.evaluate(() => db.pedidos.length === 5 && !!ctx), 'abre com a senha (e recusa a errada)');
  await p3.click('.nv[data-v="ajustes"]'); await p3.click('#aCif'); await btn(p3, 'ok'); await p3.waitForTimeout(600);
  ok(JSON.parse(await p3.evaluate(() => localStorage.getItem('revisao-orcamento.rascunho'))).schema === 'gestao-orcamento-trabalho/1', 'tirar a senha volta ao JSON aberto');

  console.log('Plano dos times (gestao-financas-plano/1) sem de-para');
  const p4 = await ctxB.newPage(); p4.on('pageerror', e => erros.push(e.message));
  await p4.addInitScript(() => { localStorage.clear(); sessionStorage.clear(); }); await p4.goto(url);
  await p4.setInputFiles('#arqs', [path.join(RAIZ, 'contratos', 'exemplos', 'conteudo', 'times', 'pagamentos', 'financas', 'plano.json')]);
  await p4.waitForSelector('#dlg [data-r="ok"]'); await btn(p4, 'ok');
  ok(await p4.evaluate(() => db.pedidos[0]?.ehPlano && linhas().length > 0), 'o plano.json do time entra direto como pedido');

  console.log('Várias linhas no mesmo grupo de orçamento (grupoOrcamento e id repetido)');
  const p5 = await ctxB.newPage(); p5.on('pageerror', e => erros.push(e.message));
  await p5.addInitScript(() => { localStorage.clear(); sessionStorage.clear(); }); await p5.goto(url);
  const pedG = { schema: 'gestao-orcamento-pedido/1', exercicio: 2027, origem: { time: 'Seguros', timeId: 'seguros' }, linhas: [
    { id: 'GRP-10', grupoOrcamento: 'Sinistros', descricao: 'Squad de sinistros', valor: 300000, natureza: 'OPEX', categoria: 'Pessoas' },
    { id: 'GRP-10', grupoOrcamento: 'Sinistros', descricao: 'Licenças do motor de regras', valor: 80000, natureza: 'OPEX', categoria: 'Ferramentas' },
    { id: 'GRP-10', grupoOrcamento: 'Sinistros', descricao: 'Infra do motor de regras', valor: 50000, natureza: 'CAPEX', categoria: 'Infraestrutura' },
    { id: 'GRP-20', grupoOrcamento: 'Apólices', descricao: 'Novo portal de apólices', valor: 200000, natureza: 'CAPEX', categoria: 'Projetos' }] };
  await p5.setInputFiles('#arqs', [{ name: 'seguros.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(pedG)) }]);
  await p5.waitForSelector('#dlg [data-r="ok"]');
  const relG = await p5.textContent('#dlg');
  ok(/id repetido/.test(relG) && /decisão própria/.test(relG), 'id repetido vira aviso na importação, não erro');
  await btn(p5, 'ok'); await p5.waitForSelector('.serve');
  const ks = await p5.evaluate(() => linhas().map(r => r.key));
  ok(ks.length === 4 && new Set(ks).size === 4, 'as 4 linhas entram, cada uma com a própria decisão (3 no mesmo grupo)');
  await p5.click('.nv[data-v="revisao"]');
  ok(await p5.$$eval('#rAgr option', os => os.some(o => o.value === 'grupo')), 'Decidir permite agrupar por grupo de orçamento');
  await p5.selectOption('#rAgr', 'grupo');
  ok(/Sinistros/.test(await p5.textContent('tr.gh')) && /3 despesas/.test(await p5.textContent('tr.gh')), 'o grupo Sinistros mostra as 3 despesas juntas');
  await p5.click(`[data-dec="cortado"][data-k="${ks[1]}"]`);
  ok(await p5.evaluate(k => linhas().filter(r => r.grp === 'Sinistros').map(r => situacao(r)).join(), ks[1]) === 'pendente,cortado,pendente', 'reprovar uma linha do grupo não mexe nas outras');
  ok(await p5.evaluate(() => linhas().every(r => !r.extras.includes('grupoOrcamento'))), 'grupoOrcamento é campo do dicionário (não vai para os campos do sistema de origem)');
  const exG = await p5.evaluate(() => montarSaida());
  ok(exG.pedidos[0].conteudo.linhas.map(l => l._revisao.decisao).join() === 'aprovado,reprovado,aprovado,aprovado' && exG.pedidos[0].conteudo.linhas.every(l => l.grupoOrcamento), 'no exportado, cada linha do grupo sai com a sua decisão e o grupoOrcamento preservado');
  ok(/grupoOrcamento/.test(await p5.evaluate(() => montarCsv())), 'o CSV traz a coluna grupoOrcamento');

  console.log('Renomear grupo e trocar responsável; exportar consolidado e por time');
  await p5.click('[data-ged="Sinistros"]'); await p5.waitForSelector('#gNome');
  await p5.fill('#gNome', 'Sinistros e regras'); await p5.fill('#gResp', 'Paula Mendes'); await btn(p5, 'ok');
  ok(await p5.evaluate(() => linhas().filter(r => r.grp === 'Sinistros e regras' && r.resp === 'Paula Mendes').length === 3), 'renomear o grupo vale para as 3 despesas, com o novo responsável');
  const exR = await p5.evaluate(() => montarSaida());
  const l0 = exR.pedidos[0].conteudo.linhas[0];
  ok(l0.grupoOrcamento === 'Sinistros' && l0._revisao.grupoOrcamento === 'Sinistros e regras' && l0._revisao.responsavel === 'Paula Mendes', 'no exportado, o original fica e o novo nome e responsável saem em _revisao');
  await p5.selectOption('#rAgr', 'time'); await p5.click('[data-ged="Seguros"]'); await p5.waitForSelector('#gResp');
  await p5.fill('#gResp', 'Novo Gestor'); await btn(p5, 'ok');
  ok((await p5.evaluate(() => montarSaida())).pedidos[0].responsavelRevisado === 'Novo Gestor', 'trocar o responsável do time sai em responsavelRevisado');
  await p5.setInputFiles('#arqs', arquivos.filter(f => /pagamentos|cartoes/.test(f))); await p5.waitForSelector('#dlg [data-r="ok"]'); await btn(p5, 'ok');
  const porTime = await p5.evaluate(() => db.pedidos.map(p => { const o = montarSaida(p.timeId); return { id: p.timeId, n: o.pedidos.length, rec: o.revisao.recorte?.timeId, tot: o.revisao.totais.revisado, orc: o.revisao.orcamentoDisponivel }; }));
  const cons = await p5.evaluate(() => montarSaida());
  ok(porTime.length === 3 && porTime.every(x => x.n === 1 && x.rec === x.id && x.orc === null) && Math.abs(porTime.reduce((s, x) => s + x.tot, 0) - cons.revisao.totais.revisado) < 0.01, 'um arquivo por time, só com o pedido dele; a soma dos times bate com o consolidado');
  ok(cons.pedidos.length === 3 && !cons.revisao.recorte, 'o consolidado traz todos os times');
  await p5.click('.nv[data-v="exportar"]');
  ok(await p5.$$eval('[data-tj]', b => b.length) === 3 && await p5.isVisible('#eTodos'), 'Fechar a rodada lista os times com .json e .csv de cada um e o botão de baixar todos');
  const dlT = p5.waitForEvent('download'); await p5.click('[data-tj="seguros"]'); const fT = await (await dlT).path();
  const arqT = path.join(os.tmpdir(), 'revisao-time-seguros.json'); fs.copyFileSync(fT, arqT);
  const vT = spawnSync(process.execPath, [path.join(RAIZ, 'contratos', 'validar.js'), 'conteudo', arqT], { encoding: 'utf8' });
  ok(vT.status === 0 && JSON.parse(fs.readFileSync(arqT, 'utf8')).pedidos.length === 1, 'o arquivo do time passa no validador dos contratos' + (vT.status ? '\n' + vT.stdout : ''));

  console.log('Modelo de finanças ({ v, rows }): reconhecer, juntar, visões e exportar nos dois modelos');
  const FINARQ = path.join(RAIZ, 'contratos', 'exemplos', 'orcamento', 'modelo-financas', 'pessoas-e-cultura.json');
  const fin0 = JSON.parse(fs.readFileSync(FINARQ, 'utf8'));
  const p6 = await ctxB.newPage(); p6.on('pageerror', e => erros.push(e.message));
  await p6.addInitScript(() => { localStorage.clear(); sessionStorage.clear(); }); await p6.goto(url);
  await p6.setInputFiles('#arqs', [FINARQ, path.join(PEDIDOS, 'pagamentos.json')]); await p6.waitForSelector('#dlg [data-r="ok"]');
  const relF = await p6.textContent('#dlg');
  ok(/Modelo de finanças/.test(relF) && /Dicionário da Remessa/.test(relF), 'a importação diz o modelo de cada arquivo (finanças ou Remessa)');
  ok(/3 linhas vazias do modelo guardadas/.test(relF), 'as linhas vazias do modelo ficam guardadas, fora da revisão');
  await btn(p6, 'ok'); await p6.waitForSelector('.serve');
  const lf = await p6.evaluate(() => linhas().filter(r => r.p.formato === 'financas').map(r => ({ id: r.l.id, obrig: r.obrig, pt: r.pt, grp: r.grp, resp: r.resp, cat: r.cat, forn: r.forn, tipo: r.tipo, A: r.A, time: r.time })));
  ok(lf.length === 8 && lf.every(r => r.time === 'Paula Ramos'), 'o arquivo de finanças vira o pedido do líder, só com as 8 linhas preenchidas');
  const t1 = lf.find(r => r.id === 'T1'), t3 = lf.find(r => r.id === 'T3'), n1 = lf.find(r => r.id === 'N1702001');
  ok(t1.pt === 1 && t1.grp === 'Consultorias' && t1.resp === 'Luís Prado' && t1.cat === 'Experiência do colaborador' && t1.forn === 'Agência Aurora' && t1.A === 39000000, 'grupo, responsável, classe, fornecedor, Prioridade 1 e os 12 meses entram no dicionário');
  ok(t3.obrig && n1.tipo === 'novo' && t1.tipo === 'recorrente', 'Comprometido vira compromisso já assumido; novo vira gasto novo × recorrente');
  await p6.click('.nv[data-v="painel"]');
  const painel = await p6.textContent('main');
  ok(/Régua do time/.test(painel) && /Fornecedores/.test(painel) && !/Líder › responsável/.test(painel), 'Visão geral ganha a régua Comprometido/Prioridade e a concentração por fornecedor (sem o cartão Líder › responsável)');
  await p6.click('[data-ag="fornecedor"]');
  ok(await p6.evaluate(() => view) === 'revisao' && await p6.$eval('#rAgr', s => s.value) === 'fornecedor', 'o cartão leva ao Decidir agrupado por fornecedor');
  ok(await p6.$$eval('#rAgr option', os => ['classificacao', 'responsavel', 'fornecedor'].every(v => os.some(o => o.value === v))), 'Decidir agrupa também pela régua e pelo responsável');
  // segundo arquivo do mesmo líder: muda T2, traz T1 vazio (não apaga) e uma linha nova
  const fin2 = { v: 1, rows: [{ ...fin0.rows[1], m: fin0.rows[1].m.map(() => 20000) }, { ...fin0.rows[0], m: Array(12).fill(null), tipo: '', tema: '', desc: '' }, { id: 'N1702003', lider: 'Paula Ramos', resp: 'Sofia Mendes', grupo: 'Treinamento', classe: 'Idiomas', forn: 'Instituto Ponte', m: Array(12).fill(1000), tipo: 'Prioridade 3', tema: 'Idiomas', desc: 'Espanhol para o time de vendas', novo: true }] };
  await p6.setInputFiles('#arqs', [{ name: 'pessoas-e-cultura-v2.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(fin2)) }]); await p6.waitForSelector('#dlg [data-r="ok"]');
  ok(await p6.$eval('[data-nt="0"]', i => i.value) === 'Paula Ramos · Luís Prado' && !/Já existe/.test(await p6.textContent('#dlg')), 'outro arquivo do mesmo líder chega com nome próprio (Líder · responsável das linhas), sem juntar sozinho');
  await p6.fill('[data-nt="0"]', 'Paula Ramos');
  ok(/Já existe o time Paula Ramos/.test(await p6.textContent('#dlg')), 'com o mesmo nome dado na importação, avisa que vai juntar com o time que já está');
  await btn(p6, 'ok');
  const jn = await p6.evaluate(() => { const ls = linhas().filter(r => r.p.formato === 'financas'); return { n: ls.length, t1: ls.find(r => r.l.id === 'T1')?.A, t2: ls.find(r => r.l.id === 'T2')?.A, n3: !!ls.find(r => r.l.id === 'N1702003'), ped: db.pedidos.filter(p => p.formato === 'financas').length }; });
  ok(jn.ped === 1 && jn.n === 9 && jn.t1 === 39000000 && jn.t2 === 24000000 && jn.n3, 'a linha com conteúdo atualiza, a vazia não apaga, a nova entra');
  await p6.click('.nv[data-v="revisao"]'); await p6.selectOption('#rAgr', 'time');
  const kT8 = await p6.evaluate(() => linhas().find(r => r.l.id === 'T8').key);
  await p6.click(`[data-dec="cortado"][data-k="${kT8}"]`);
  const exF = await p6.evaluate(() => montarSaida());
  const pf = exF.pedidos.find(x => Array.isArray(x.conteudo.rows)), t8 = pf.conteudo.rows.find(r => r.id === 'T8');
  ok(pf.conteudo.rows.length === 12 && pf.conteudo.rows.filter(r => !r._revisao).length === 3 && pf.conteudo.v === 1, 'Remessa: o arquivo de finanças vai como veio, com as linhas vazias intactas');
  ok(t8._revisao.decisao === 'reprovado' && Object.values(t8._revisao.mesesRevisados).every(v => !v) && Object.keys(t8._revisao.mesesRevisados).length === 12 && t8.m.some(v => v > 0), 'Remessa: a decisão e os meses revisados vão em _revisao, sem mexer em m');
  await p6.click('.nv[data-v="exportar"]');
  ok(await p6.$$eval('[data-fmt]', b => b.length) === 2, 'Fechar a rodada oferece os dois modelos de JSON');
  await p6.click('[data-fmt="financas"]');
  const dlF = p6.waitForEvent('download'); await p6.click('#eJson'); const dF = await dlF;
  ok(/-modelo-financas\.json$/.test(dF.suggestedFilename()), 'o JSON no modelo de finanças sai com o nome indicando o modelo');
  const arqF = path.join(os.tmpdir(), 'revisao-modelo-financas.json'); fs.copyFileSync(await dF.path(), arqF);
  const fo = JSON.parse(fs.readFileSync(arqF, 'utf8'));
  const vF = spawnSync(process.execPath, [path.join(RAIZ, 'contratos', 'validar.js'), 'conteudo', arqF], { encoding: 'utf8' });
  ok(vF.status === 0 && /modelo-financas\/1/.test(vF.stdout), 'o JSON no modelo de finanças passa no schema' + (vF.status ? '\n' + vF.stdout : ''));
  const ft8 = fo.rows.find(r => r.id === 'T8'), pag = fo.rows.filter(r => r.lider === 'Ana Lima');
  ok(ft8.m.every(v => !v) && fo.rows.find(r => r.id === 'T4') && fo.rows.length === 12 + 5, 'modelo de finanças: reprovada sai zerada, vazias voltam e o pedido da Remessa entra junto');
  ok(pag.length === 5 && pag.every(r => /^N\d+$/.test(r.id) && r.novo && r.m.length === 12) && pag.some(r => r.tipo === 'Comprometido'), 'linhas da Remessa viram linhas novas (N…) com 12 meses e a régua');
  const somaF = fo.rows.reduce((s, r) => s + r.m.reduce((a, v) => a + (v || 0), 0), 0), revF = await p6.evaluate(() => montarSaida().revisao.totais.revisado);
  ok(Math.abs(somaF - revF) < 0.05, 'a soma dos meses no modelo de finanças bate com o total revisado');
  console.log('Renomear time e responsável no Preparar; exportar com os nomes novos');
  await p6.click('.nv[data-v="preparar"]');
  await p6.fill('[data-tn="paula-ramos"]', 'Pessoas e Cultura'); await p6.press('[data-tn="paula-ramos"]', 'Tab');
  await p6.fill('[data-tr="paula-ramos"]', 'Paula R. Ramos'); await p6.press('[data-tr="paula-ramos"]', 'Tab');
  await p6.fill('[data-tn="pagamentos"]', 'Pagamentos Digitais'); await p6.press('[data-tn="pagamentos"]', 'Tab');
  await p6.fill('[data-tr="pagamentos"]', 'Bruna Alves'); await p6.press('[data-tr="pagamentos"]', 'Tab');
  ok(/No arquivo: Paula Ramos/.test(await p6.textContent('main')) && await p6.evaluate(() => linhas().filter(r => r.time === 'Pessoas e Cultura').length) === 9, 'Preparar: nome e responsável do time editáveis, com o original indicado; vale para todas as linhas');
  const exN = await p6.evaluate(() => montarSaida()), pPag = exN.pedidos.find(x => x.conteudo.origem?.timeId === 'pagamentos'), pFin = exN.pedidos.find(x => x.conteudo.rows);
  ok(pPag.time === 'Pagamentos Digitais' && pPag.conteudo.origem.time === 'Pagamentos Digitais' && pPag.conteudo.origem.responsavel === 'Bruna Alves' && pPag.origemOriginal.time === 'Pagamentos' && pPag.origemOriginal.responsavel === 'Ana Lima', 'Remessa: o pedido sai com os nomes novos e os originais em origemOriginal');
  ok(pFin.time === 'Pessoas e Cultura' && pFin.conteudo.rows.filter(r => r.lider === 'Paula R. Ramos').length === 12 && pFin.origemOriginal.responsavel === 'Paula Ramos', 'modelo de finanças dentro da base: o líder das linhas sai com o nome novo');
  ok(/Pessoas e Cultura/.test(await p6.evaluate(() => montarCsv())) && /Bruna Alves/.test(await p6.evaluate(() => montarCsv())), 'o CSV sai com os nomes novos');
  const finN = await p6.evaluate(() => montarFinancas());
  ok(finN.rows.filter(r => r.lider === 'Paula R. Ramos').length === 12 && finN.rows.filter(r => r.lider === 'Bruna Alves').length === 5, 'modelo de finanças: líder com o responsável novo, inclusive nas linhas vindas da Remessa');
  await p6.setInputFiles('#arqs', [path.join(PEDIDOS, 'pagamentos.json')]); await p6.waitForSelector('#dlg [data-r="ok"]'); await btn(p6, 'ok');
  ok(await p6.evaluate(() => db.pedidos.find(p => p.timeId === 'pagamentos').time) === 'Pagamentos Digitais', 'reimportar o pedido do time mantém o nome dado na revisão');
  const arqN = path.join(os.tmpdir(), 'revisao-nomes.json'); fs.writeFileSync(arqN, await p6.evaluate(() => JSON.stringify(montarSaida())));
  const vN = spawnSync(process.execPath, [path.join(RAIZ, 'contratos', 'validar.js'), 'conteudo', arqN], { encoding: 'utf8' });
  ok(vN.status === 0, 'a base com os nomes novos passa no validador' + (vN.status ? '\n' + vN.stdout : ''));

  const p7 = await ctxB.newPage(); p7.on('pageerror', e => erros.push(e.message));
  await p7.addInitScript(() => { localStorage.clear(); sessionStorage.clear(); }); await p7.goto(url);
  await p7.setInputFiles('#arqs', [arqF]); await p7.waitForSelector('#dlg [data-r="ok"]');
  ok(/Modelo de finanças/.test(await p7.textContent('#dlg')), 'o arquivo exportado no modelo de finanças volta a ser reconhecido na importação');
  await btn(p7, 'ok');

  console.log('Despesas descontinuadas (sem pedido para o exercício)');
  const p8 = await ctxB.newPage(); p8.on('pageerror', e => erros.push(e.message));
  await p8.addInitScript(() => { localStorage.clear(); sessionStorage.clear(); }); await p8.goto(url);
  const finD = { v: 1, rows: [...fin0.rows, { id: 'T20', _id: 'T20', lider: 'Paula Ramos', resp: 'Rui Teles', grupo: 'Treinamento', classe: 'Trilhas técnicas', forn: 'Plataforma Antiga', m: Array(12).fill(null), tipo: '', tema: 'Plataforma', desc: 'Licenças da plataforma antiga', novo: false },
    { id: 'T21', _id: 'T21', lider: 'Paula Ramos', resp: 'Luís Prado', grupo: 'Consultorias', classe: 'Experiência do colaborador', forn: 'Agência Aurora', m: Array(12).fill(0), tipo: 'Prioridade 3', tema: 'Eventos', desc: 'Prêmio de reconhecimento', novo: false }] };
  const pedD = JSON.parse(fs.readFileSync(path.join(PEDIDOS, 'cartoes.json'), 'utf8')); pedD.linhas.push({ id: 'CAR-L09', descricao: 'Contrato do emissor antigo', valor: 0, valorAnoAnterior: 120000, natureza: 'OPEX', categoria: 'Pessoas' });
  await p8.setInputFiles('#arqs', [{ name: 'pessoas-d.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(finD)) }, { name: 'cartoes.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(pedD)) }]);
  await p8.waitForSelector('#dlg [data-r="ok"]'); await btn(p8, 'ok');
  await p8.click('.nv[data-v="revisao"]');
  ok(/Ocultar 3 linhas sem pedido para 2027/.test(await p8.textContent('main')) && await p8.$eval('#rZero', c => c.checked), 'Decidir: opção marcada de ocultar as 3 linhas sem pedido para 2027');
  const nVis = () => p8.$$eval('tr.ln', t => t.length);
  const comOculto = await nVis(); await p8.click('#rZero'); const semOculto = await nVis();
  ok(semOculto - comOculto === 3, 'desmarcar mostra as linhas zeradas; marcar esconde de novo');
  await p8.click('#rZero');
  await p8.click('.nv[data-v="painel"]');
  const pnD = await p8.textContent('main');
  ok(/Descontinuadas em 2027 · por time/.test(pnD) && /Licenças da plataforma antiga/.test(pnD) && /Contrato do emissor antigo/.test(pnD), 'Visão geral: despesas descontinuadas agrupadas por time');
  await p8.click('[data-zer]');
  ok(await p8.evaluate(() => filtro) === 'zeradas' && await nVis() === 3, '“Ver no Decidir” mostra só as descontinuadas');
  const apD = await p8.evaluate(() => montarApresentacao());
  ok(/Despesas descontinuadas em 2027/.test(apD) && /Prêmio de reconhecimento/.test(apD) && /Cartões · 1/.test(apD), 'resumo executivo: seção de descontinuadas por time');

  console.log('Priorizar: sem as descontinuadas embaixo; ✕ despriorizar');
  await p8.click('.nv[data-v="prioridades"]');
  const prTxt = await p8.textContent('main');
  ok(!/Licenças da plataforma antiga|Prêmio de reconhecimento|Contrato do emissor antigo/.test(prTxt), 'Priorizar: linhas sem pedido para o ano não aparecem na parte de baixo');
  const kP1 = await p8.$eval('#pl li', li => li.dataset.k), nP1 = await p8.$$eval('#pl li', l => l.length);
  await p8.click(`[data-desp="1"][data-k="${kP1}"]`);
  const dp = await p8.evaluate(k => { const { ord, corte } = linhaDagua(); return { ult: ord.at(-1).key === k, abaixo: ord.findIndex(r => r.key === k) >= corte, chip: chipsLinha(linhas().find(r => r.key === k)) }; }, kP1);
  ok(dp.ult && dp.abaixo && /despriorizada/.test(dp.chip) && await p8.$$eval('#pl li', l => l.length) === nP1 - 1 && await p8.$(`#pl2 [data-desp="0"][data-k="${kP1}"]`), '✕ leva a linha para baixo da linha d\'água, com o status despriorizada (e ↩ para voltar)');
  const exP = await p8.evaluate(k => montarSaida().pedidos.flatMap(p => p.conteudo.linhas || p.conteudo.rows).find(l => l._revisao && l._revisao.despriorizado), kP1);
  ok(!!exP && exP._revisao.valorRevisado === 0, 'o exportado marca a linha como despriorizado, com revisado zero');
  const tD = await p8.evaluate(k => { const r = linhas().find(x => x.key === k); return { B: totais().B, v: r.d.B, top: document.querySelector('.top, header')?.textContent || '' }; }, kP1);
  const tAntes = await p8.evaluate(k => { const r = linhas().find(x => x.key === k); delete r.d.desp; const b = totais().B; r.d.desp = true; return b; }, kP1);
  ok(tAntes - tD.B === tD.v && tD.v > 0, 'o revisado (número do topo e totais) desconta o valor da despriorizada');
  await p8.click(`[data-desp="0"][data-k="${kP1}"]`);
  ok(await p8.$$eval('#pl li', l => l.length) === nP1 && !(await p8.evaluate(k => linhas().find(r => r.key === k).d.desp, kP1)), '↩ volta a linha para a lista de cima');

  console.log('Nome do time na importação: arquivos do mesmo líder ficam separados');
  const p9 = await ctxB.newPage(); p9.on('pageerror', e => erros.push(e.message));
  await p9.addInitScript(() => { localStorage.clear(); sessionStorage.clear(); }); await p9.goto(url);
  const finA = { v: 1, rows: fin0.rows.slice(0, 4) }, finB = { v: 1, rows: fin0.rows.slice(4) };
  await p9.setInputFiles('#arqs', [{ name: 'consultorias.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(finA)) }, { name: 'treinamento.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(finB)) }]);
  await p9.waitForSelector('[data-nt="1"]');
  ok(await p9.$eval('[data-nt="0"]', i => i.value) === 'Paula Ramos · Luís Prado' && await p9.$eval('[data-nt="1"]', i => i.value) === 'Paula Ramos · Rui Teles' && !/Mesmo time de/.test(await p9.textContent('#dlg')), 'dois arquivos do mesmo líder já chegam com nomes diferentes (Líder · responsável mais frequente nas linhas)');
  await p9.fill('[data-nt="1"]', 'Paula Ramos · Luís Prado');
  ok(/Mesmo time de/.test(await p9.textContent('#dlg')), 'dar o mesmo nome aos dois avisa que vão juntar');
  await p9.fill('[data-nt="0"]', 'Consultorias de RH'); await p9.fill('[data-nr="0"]', 'Luís Prado');
  await p9.fill('[data-nt="1"]', 'Treinamento');
  ok(!/Mesmo time de/.test(await p9.textContent('#dlg')), 'com nomes diferentes, o aviso some');
  await btn(p9, 'ok'); await p9.waitForSelector('nav.rail');
  const sep = await p9.evaluate(() => db.pedidos.map(p => ({ t: p.time, id: p.timeId, n: linhas().filter(r => r.timeId === p.timeId).length, resp: respDoTime(p) })));
  ok(sep.length === 2 && sep[0].t === 'Consultorias de RH' && sep[0].id === 'consultorias-de-rh' && sep[1].t === 'Treinamento' && sep[0].n === 3 && sep[1].n === 5 && sep[0].resp === 'Luís Prado' && sep[1].resp === 'Paula Ramos', 'cada arquivo vira um time, com o nome e o responsável dados na importação');
  await p9.click('.nv[data-v="revisao"]'); await p9.selectOption('#rAgr', 'time');
  const ghs = await p9.$$eval('tr.gh', g => g.map(x => x.textContent.trim()).filter(t => !/^Total/.test(t)));
  ok(ghs.length === 2 && /Treinamento/.test(ghs.join()) && /Consultorias de RH/.test(ghs.join()), 'Decidir agrupa pelos nomes novos, em dois times');
  const exS = await p9.evaluate(() => montarSaida());
  ok(exS.pedidos.map(x => x.time).join() === 'Consultorias de RH,Treinamento' && exS.pedidos[0].origemOriginal.time === 'Paula Ramos' && exS.pedidos[0].conteudo.rows.every(r => r.lider === 'Luís Prado' || !r.lider), 'exportado com os nomes novos e o original em origemOriginal');
  await p9.setInputFiles('#arqs', [{ name: 'treinamento.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(finB)) }]);
  await p9.waitForSelector('[data-nt="0"]');
  ok(await p9.$eval('[data-nt="0"]', i => i.value) === 'Treinamento' && /Já existe o time Treinamento/.test(await p9.textContent('#dlg')), 'reimportar o mesmo arquivo lembra o nome dado e atualiza o mesmo time');
  await btn(p9, 'no');
  ok(await p9.evaluate(() => db.pedidos.length) === 2, '“Não importar” desiste sem mexer em nada');

  console.log('Mesmo líder, responsáveis diferentes: times separados em toda a ferramenta; salvar o exercício');
  const p10 = await ctxB.newPage(); p10.on('pageerror', e => erros.push(e.message));
  await p10.addInitScript(() => { localStorage.clear(); sessionStorage.clear(); }); await p10.goto(url);
  await p10.setInputFiles('#arqs', [{ name: 'consultorias.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(finA)) }, { name: 'treinamento.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(finB)) }]);
  await p10.waitForSelector('[data-nr="1"]');
  await p10.fill('[data-nt="0"]', 'Paula Ramos'); await p10.fill('[data-nt="1"]', 'Paula Ramos');
  await p10.fill('[data-nr="0"]', 'Luís Prado'); await p10.fill('[data-nr="1"]', 'Rui Teles');
  ok(/Time separado/.test(await p10.textContent('#dlg')) && !/Mesmo time de/.test(await p10.textContent('#dlg')), 'importação: mesmo nome com responsáveis diferentes avisa que entram como times separados');
  await btn(p10, 'ok'); await p10.waitForSelector('nav.rail');
  const ts = await p10.evaluate(() => db.pedidos.map(p => ({ t: p.time, id: p.timeId, n: linhas().filter(r => r.timeId === p.timeId).length, ids: linhas().filter(r => r.timeId === p.timeId).map(r => r.l.id).join() })));
  ok(ts.length === 2 && ts[0].t === 'Paula Ramos · Luís Prado' && ts[1].t === 'Paula Ramos · Rui Teles' && ts[0].ids === 'T1,T2,T3' && ts[1].n === 5, 'cada arquivo vira um time (Líder · Responsável), com as suas próprias linhas');
  const porTimeTelas = await p10.evaluate(() => agrupado(linhas(), 'time').map(g => g.nome + ':' + g.ls.map(r => r.l.id).join('/')).sort().join(' | '));
  ok(porTimeTelas === 'Paula Ramos · Luís Prado:T1/T2/T3 | Paula Ramos · Rui Teles:T5/T6/T8/N1702001/N1702002', 'agrupar por time (Decidir, A-B, passo 7) usa o time de cada arquivo');
  await p10.click('.nv[data-v="final"]');
  const fin7 = await p10.textContent('main');
  ok(/Paula Ramos · Luís Prado/.test(fin7) && /Paula Ramos · Rui Teles/.test(fin7), 'passo 7: um time por arquivo, sem misturar linhas do mesmo líder');
  // dois times que acabaram com o mesmo nome (renomeados no Preparar) continuam separados, com o responsável no rótulo
  await p10.evaluate(() => { renomearTime(db.pedidos[1].timeId, db.pedidos[0].time); salvar(); });
  ok(await p10.evaluate(() => agrupado(linhas(), 'time').length) === 2, 'nomes iguais depois do import não juntam os times');
  const dlE = p10.waitForEvent('download'); await p10.click('#tSalvarEx'); const fE = await dlE;
  ok(fE.suggestedFilename() === 'revisao-orcamento-dados.js' && /Envie o/.test(await p10.textContent('#dlg')), '“Salvar o exercício” gera o revisao-orcamento-dados.js e diz como enviar junto com o HTML');
  await btn(p10, 'ok');
  const dE = fs.mkdtempSync(path.join(os.tmpdir(), 'revisao-exercicio-')); fs.copyFileSync(path.join(RAIZ, 'financas', 'revisao_orcamento.html'), path.join(dE, 'revisao_orcamento.html')); fs.copyFileSync(await fE.path(), path.join(dE, 'revisao-orcamento-dados.js'));
  const cE = await browser.newContext({ viewport: { width: 1440, height: 900 } }), qE = await cE.newPage(); qE.on('pageerror', e => erros.push('exercicio: ' + e.message));
  await qE.goto('file://' + dE + '/revisao_orcamento.html'); await qE.waitForSelector('nav.rail');
  ok(await qE.evaluate(() => db.pedidos.length === 2 && agrupado(linhas(), 'time').length === 2), 'o arquivo salvo, na mesma pasta do HTML, abre o exercício como estava');
  await cE.close();

  // mesmo nome e mesmo responsável: o rótulo continua único (entra o arquivo), e o resumo executivo não junta os times
  await p10.evaluate(() => { db.timeResp = { [db.pedidos[0].timeId]: 'Paula Ramos', [db.pedidos[1].timeId]: 'Paula Ramos' }; salvar(); });
  const rot = await p10.evaluate(() => [...new Set(linhas().map(r => r.time))]);
  const apU = await p10.evaluate(() => montarApresentacao());
  ok(rot.length === 2 && rot.every(n => apU.includes(n.replace(/&/g, '&amp;'))), 'mesmo nome e mesmo responsável: cada time segue com rótulo próprio, também no resumo executivo');

  console.log('Decidir: OPEX/CAPEX e prioridade do time ajustáveis na linha; mais números na Visão geral');
  await p10.click('.nv[data-v="revisao"]'); await p10.selectOption('#rAgr', 'time');
  const kT1 = await p10.evaluate(() => linhas().find(r => r.l.id === 'T1').key);
  const ordemDec = await p10.$$eval('tr.ln', trs => trs.map(t => t.dataset.row));
  const ordemOk = await p10.evaluate(ks => { const m = new Map(linhas().map(r => [r.key, r])); const ls = ks.map(k => m.get(k)); return ls.every((r, i) => i === 0 || ls[i - 1].timeId !== r.timeId || ORD_REGUA(ls[i - 1].clsOrig) <= ORD_REGUA(r.clsOrig)) && new Set(ls.map(r => r.clsOrig)).size > 1; }, ordemDec);
  ok(ordemOk, 'Decidir: em cada time, as linhas vêm na prioridade que o time marcou (Comprometido, Prioridade 1, 2, 3)');
  ok(await p10.$eval(`[data-cls="${kT1}"]`, s => s.value) === 'Prioridade 1' && await p10.$eval(`[data-nat="${kT1}"]`, s => s.value) === 'OPEX', 'a linha mostra o OPEX/CAPEX e a prioridade que o time marcou');
  const capA = await p10.evaluate(() => totais().capexB);
  await p10.selectOption(`[data-nat="${kT1}"]`, 'CAPEX'); await p10.waitForTimeout(150);
  await p10.selectOption(`[data-cls="${kT1}"]`, 'Prioridade 3'); await p10.waitForTimeout(150);
  const rT1 = await p10.evaluate(k => { const r = linhas().find(x => x.key === k); return { nat: r.nat, natOrig: r.natOrig, pt: r.pt, cls: r.cls, clsOrig: r.clsOrig, B: efetivo(r), capex: totais().capexB }; }, kT1);
  ok(rT1.nat === 'CAPEX' && rT1.natOrig === 'OPEX' && rT1.pt === 3 && rT1.clsOrig === 'Prioridade 1' && rT1.capex === capA + rT1.B, 'trocar OPEX/CAPEX e a prioridade vale para os totais, guardando o que o time marcou');
  const rowT1 = await p10.textContent(`tr[data-row="${kT1}"]`);
  ok(/time: OPEX/.test(rowT1) && /time: Prioridade 1/.test(rowT1), 'a linha mostra o que o time tinha marcado');
  const exC = await p10.evaluate(k => { const s = montarSaida(); for (const p of s.pedidos) for (const l of p.conteudo.rows || []) if (l.id === 'T1') return l._revisao; }, kT1);
  ok(exC.natureza === 'CAPEX' && exC.classificacao === 'Prioridade 3', 'Remessa: a troca sai em _revisao.natureza e _revisao.classificacao');
  const arqC = path.join(os.tmpdir(), 'revisao-classe.json'); fs.writeFileSync(arqC, await p10.evaluate(() => JSON.stringify(montarSaida())));
  const vC = spawnSync(process.execPath, [path.join(RAIZ, 'contratos', 'validar.js'), 'conteudo', arqC], { encoding: 'utf8' });
  ok(vC.status === 0, 'a base com OPEX/CAPEX e prioridade trocados passa no validador' + (vC.status ? '\n' + vC.stdout : ''));
  const fT1 = await p10.evaluate(() => montarFinancas().rows.find(r => r.id === 'T1'));
  ok(fT1.tipo === 'Prioridade 3', 'modelo de finanças: a prioridade revisada sai no tipo');
  await p10.selectOption(`[data-cls="${kT1}"]`, 'Comprometido'); await p10.waitForTimeout(150);
  ok(await p10.evaluate(k => linhas().find(x => x.key === k).obrig, kT1), 'marcar Comprometido faz a linha contar como compromisso');
  await p10.selectOption(`[data-cls="${kT1}"]`, 'Prioridade 1'); await p10.waitForTimeout(150);
  ok(await p10.evaluate(k => !db.dec[k].cls, kT1), 'voltar ao que o time marcou desfaz a troca');
  await p10.click('.nv[data-v="painel"]');
  const pn = await p10.textContent('main');
  ok(/Mais números da rodada/.test(pn) && /Cortado na revisão/.test(pn) && /Em compromissos/.test(pn) && /CAPEX no revisado/.test(pn) && /Valor médio por linha/.test(pn) && /Reclassificadas na revisão/.test(pn), 'Visão geral: mais números (cortado, compromissos, CAPEX, espera, média, reclassificadas)');

  console.log('Planilha do líder: linhas sem valor de outros responsáveis não são descontinuadas deste time');
  const p11 = await ctxB.newPage(); p11.on('pageerror', e => erros.push(e.message));
  await p11.addInitScript(() => { localStorage.clear(); sessionStorage.clear(); }); await p11.goto(url);
  const finL = { v: 1, rows: fin0.rows.map(r => r.resp === 'Luís Prado' ? r : { ...r, m: Array(12).fill(null) }) };
  await p11.setInputFiles('#arqs', [{ name: 'luis.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(finL)) }]); await p11.waitForSelector('#dlg [data-r="ok"]');
  ok(/5 linhas sem valor de outros responsáveis/.test(await p11.textContent('#dlg')), 'a importação avisa das linhas de outros responsáveis do mesmo líder');
  await btn(p11, 'ok'); await p11.waitForSelector('nav.rail');
  const l11 = await p11.evaluate(() => ({ n: linhas().length, desc: descontinuadasPorTime(linhas()).length, resp: [...new Set(linhas().map(r => r.resp))].join(), rows: montarFinancas().rows.length }));
  ok(l11.n === 3 && l11.desc === 0 && l11.resp === 'Luís Prado' && l11.rows === 11, 'só as linhas do time entram; as dos outros não viram descontinuadas e voltam no exportado');
  await p11.close();

  console.log('Auditoria: toda despesa no time do arquivo de origem, em todas as visões');
  {
    // Planilha inteira do líder em cada arquivo: cada time preenche só as linhas do seu responsável; as dos outros vêm zeradas.
    // Mesmos ids (T1, T2…) e mesmo líder em todos os arquivos. No time do Luís, T2 vem zerada: é descontinuada dele.
    const zera = r => ({ ...r, m: Array(12).fill(null) });
    const planilha = resp => ({ v: 1, rows: fin0.rows.map(r => r.resp === resp && !(resp === 'Luís Prado' && r.id === 'T2') ? r : zera(r)) });
    const ARQS = { 'orcamento-luis.json': 'Luís Prado', 'orcamento-sofia.json': 'Sofia Mendes', 'orcamento-rui.json': 'Rui Teles' };
    const buf = n => ({ name: n, mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(planilha(ARQS[n]))) });
    // Confere, numa página aberta, que cada despesa aparece só no time do arquivo de onde veio
    const auditar = async (pg, cena) => {
      await pg.waitForSelector('nav.rail');
      const r = await pg.evaluate(arqs => {
        const fal = [], esp = id => arqs[db.pedidos.find(p => p.timeId === id)?.arquivo];
        const rot = new Map(db.pedidos.map(p => [p.timeId, rotuloTime(p)]));
        const respDaDesc = new Map(); for (const p of db.pedidos) for (const x of p.conteudo.rows || []) if (x.desc) respDaDesc.set(x.desc, x.resp);
        const certo = (desc, timeId) => respDaDesc.get(desc) === esp(timeId);
        const ls = linhas();
        if (new Set(rot.values()).size !== rot.size) fal.push('rótulos de time repetidos');
        if (db.pedidos.length !== Object.keys(arqs).length) fal.push(`${db.pedidos.length} times para ${Object.keys(arqs).length} arquivos`);
        for (const x of ls) if (!certo(x.desc, x.timeId) || x.time !== rot.get(x.timeId)) fal.push(`linhas: ${x.desc} em ${x.time}`);
        for (const g of agrupado(ls, 'time')) for (const x of g.ls) if (x.timeId !== g.timeId || !certo(x.desc, g.timeId)) fal.push(`agrupado: ${x.desc} em ${g.nome}`);
        for (const g of descontinuadasPorTime(ls)) for (const x of g.ls) if (!certo(x.desc, x.timeId) || g.nome !== rot.get(x.timeId)) fal.push(`descontinuada: ${x.desc} em ${g.nome}`);
        const nDesc = descontinuadasPorTime(ls).reduce((s, g) => s + g.ls.length, 0); if (nDesc !== 1) fal.push(`${nDesc} descontinuadas (esperada 1: a T2 do Luís)`);
        const timeDoRot = new Map([...rot].map(([id, n]) => [n, id]));
        for (const fonte of ['revisado', 'final']) {
          const html = montarApresentacao(fonte), dom = new DOMParser().parseFromString(html, 'text/html');
          const D = JSON.parse(dom.getElementById('dados').textContent);
          for (const x of D.l.concat(D.x || [])) if (!certo(x.d, timeDoRot.get(x.t))) fal.push(`resumo ${fonte}: ${x.d} em ${x.t}`);
          // seção de descontinuadas do resumo: cada título de time e as despesas embaixo dele
          const sec = [...dom.querySelectorAll('section')].find(s => /Despesas descontinuadas/.test(s.textContent));
          for (const h of sec ? sec.querySelectorAll('h3') : []) { const nome = h.textContent.replace(/ · \d+.*$/, ''); for (const b of h.parentElement.querySelectorAll('li b')) if (!certo(b.getAttribute('title'), timeDoRot.get(nome))) fal.push(`resumo descontinuadas: ${b.title} em ${nome}`); }
          if (!sec) fal.push(`resumo ${fonte}: sem a seção de descontinuadas`);
        }
        const s = montarSaida();
        for (const p of s.pedidos) for (const x of p.conteudo.rows || []) if (x._revisao && x.resp !== esp(db.pedidos.find(q => q.arquivo === p.arquivo).timeId)) fal.push(`exportado: ${x.desc} em ${p.time}`);
        for (const p of db.pedidos) {
          const so = montarSaida(p.timeId); for (const q of so.pedidos) for (const x of q.conteudo.rows || []) if (x._revisao && x.resp !== esp(p.timeId)) fal.push(`arquivo do time ${p.time}: ${x.desc}`);
          for (const x of montarFinancas(p.timeId).rows) if (finTotal(x) > 0 && x.resp !== esp(p.timeId)) fal.push(`finanças do time ${p.time}: ${x.desc}`);
          for (const lin of montarCsv(p.timeId).split('\n').slice(1).filter(Boolean)) { const c = lin.split(';'); if (c[2] && c[2] !== rot.get(p.timeId)) fal.push(`CSV do time ${p.time}: ${c[7]} em ${c[2]}`); }
        }
        for (const lin of montarCsv().split('\n').slice(1).filter(Boolean)) { const c = lin.split(';'), id = timeDoRot.get(c[2]); if (!id || !certo(c[7], id)) fal.push(`CSV: ${c[7]} em ${c[2]}`); }
        const dec = temFinal() ? decisaoFinalSaida(ls) : null; if (dec?.porTime) for (const t of dec.porTime) if (!rot.has(t.timeId)) fal.push(`decisão final: time ${t.time}`);
        return fal;
      }, ARQS);
      // Telas: Decidir agrupado por time, Priorizar e Decisão final
      await pg.click('.nv[data-v="revisao"]'); await pg.selectOption('#rAgr', 'time');
      if (await pg.$('#rZero:checked')) await pg.click('#rZero');
      const dec = await pg.evaluate(() => { const fal = []; let g = null; for (const tr of document.querySelectorAll('table.rv tbody tr')) { if (tr.classList.contains('gh')) { const n = tr.querySelector('[data-tg]')?.dataset.tg; if (n) g = db.pedidos.find(p => rotuloTime(p) === n)?.timeId; } else if (tr.dataset.row && !tr.dataset.row.startsWith(g + '|')) fal.push(`Decidir: ${tr.querySelector('b')?.textContent} no grupo errado`); } return fal; });
      await pg.click('.nv[data-v="prioridades"]');
      const pri = await pg.evaluate(() => { const fal = [], m = new Map(linhas().map(r => [r.desc, r])); for (const li of document.querySelectorAll('ol.pl li')) { const d = li.querySelector('b')?.textContent, sp = li.querySelector('.t span')?.textContent || ''; const r = m.get(d); if (r && !sp.startsWith(r.time)) fal.push(`Priorizar: ${d} mostra ${sp}`); } return fal; });
      await pg.click('.nv[data-v="final"]');
      const fin = await pg.textContent('main');
      const finF = (await pg.evaluate(() => db.pedidos.map(rotuloTime))).filter(n => !fin.includes(n)).map(n => `Decisão final sem o time ${n}`);
      const tudo = [...r, ...dec, ...pri, ...finF];
      ok(!tudo.length, `${cena}: cada despesa só no time do seu arquivo (linhas, Decidir, Priorizar, A-B, descontinuadas, resumo, decisão final, exportados, CSV)` + (tudo.length ? '\n      ' + tudo.slice(0, 8).join('\n      ') : ''));
    };
    const nova = async () => { const pg = await ctxB.newPage(); pg.on('pageerror', e => erros.push('auditoria: ' + e.message)); await pg.addInitScript(() => { localStorage.clear(); sessionStorage.clear(); }); await pg.goto(url); return pg; };
    const decidirAlgumas = pg => pg.evaluate(() => { const ls = linhas().filter(r => r.A > 0); ls[0].d.tocado = true; ls[0].d.B = Math.round(ls[0].A / 2); ls[1].d.on = false; ls[1].d.tocado = true; ls[2].d.desp = true; salvar(); render(); });

    // 1. os três arquivos de uma vez, sem mexer em nada na importação
    const a1 = await nova();
    await a1.setInputFiles('#arqs', Object.keys(ARQS).map(buf)); await a1.waitForSelector('#dlg [data-r="ok"]');
    const nomes1 = await a1.$$eval('[data-nt]', is => is.map(i => i.value));
    ok(nomes1.join() === 'Paula Ramos · Luís Prado,Paula Ramos · Sofia Mendes,Paula Ramos · Rui Teles', 'planilhas do mesmo líder chegam com o responsável que preencheu cada uma: ' + nomes1.join(' | '));
    await btn(a1, 'ok'); await decidirAlgumas(a1);
    await auditar(a1, 'todos de uma vez');

    // 2. um arquivo por vez, sem mexer em nada
    const a2 = await nova();
    for (const n of Object.keys(ARQS)) { await a2.setInputFiles('#arqs', [buf(n)]); await a2.waitForSelector('#dlg [data-r="ok"]'); await btn(a2, 'ok'); await a2.waitForTimeout(150); }
    await decidirAlgumas(a2);
    await auditar(a2, 'um arquivo por vez');
    // 3. renomear depois (dois times com o mesmo nome e o mesmo responsável) e reabrir o exercício salvo
    await a2.evaluate(() => { for (const p of db.pedidos) { renomearTime(p.timeId, 'Pessoas'); db.timeResp = db.timeResp || {}; db.timeResp[p.timeId] = 'Paula Ramos'; } salvar(); render(); });
    await auditar(a2, 'renomeados para o mesmo nome e responsável');
    const dadosJs = await a2.evaluate(() => textoDados());
    const dA = fs.mkdtempSync(path.join(os.tmpdir(), 'revisao-auditoria-')); fs.copyFileSync(path.join(RAIZ, 'financas', 'revisao_orcamento.html'), path.join(dA, 'revisao_orcamento.html')); fs.writeFileSync(path.join(dA, 'revisao-orcamento-dados.js'), dadosJs);
    const cA = await browser.newContext({ viewport: { width: 1440, height: 900 } }), qA = await cA.newPage(); qA.on('pageerror', e => erros.push('auditoria reaberta: ' + e.message));
    await qA.goto('file://' + dA + '/revisao_orcamento.html');
    await auditar(qA, 'exercício salvo e reaberto');
    await cA.close();

    // 4. exercício antigo, que lembrava o mesmo nome (o do líder) para os três arquivos
    const a4 = await nova();
    await a4.evaluate(arqs => { db = novoDb(); db.nomesImport = Object.fromEntries(Object.keys(arqs).map(n => [n, { time: 'Paula Ramos' }])); salvar(); }, ARQS);
    await a4.setInputFiles('#arqs', Object.keys(ARQS).map(buf)); await a4.waitForSelector('#dlg [data-r="ok"]'); await btn(a4, 'ok');
    await auditar(a4, 'nomes lembrados iguais de uma importação antiga');

    // 5. remover um time e importar outro arquivo: as decisões do time removido não passam para ninguém
    const id5 = await a4.evaluate(() => db.pedidos[0].timeId);
    await a4.click('.nv[data-v="ajustes"]'); await a4.click('[data-rm="0"]');
    ok(await a4.evaluate(id => !Object.keys(db.dec).some(k => k.startsWith(id + '|')) && !db.ordem.some(k => k.startsWith(id + '|')), id5), 'remover um time apaga as decisões e a ordem dele');
    await a4.setInputFiles('#arqs', [buf('orcamento-luis.json')]); await a4.waitForSelector('#dlg [data-r="ok"]'); await btn(a4, 'ok');
    await auditar(a4, 'time removido e reimportado');

    // 6. juntar de propósito dois arquivos da planilha do líder: as linhas zeradas de um não apagam as do outro
    const a6 = await nova();
    await a6.setInputFiles('#arqs', [buf('orcamento-luis.json'), buf('orcamento-sofia.json')]); await a6.waitForSelector('[data-nt="1"]');
    await a6.fill('[data-nt="0"]', 'Pessoas'); await a6.fill('[data-nt="1"]', 'Pessoas'); await btn(a6, 'ok'); await a6.waitForSelector('nav.rail');
    const j6 = await a6.evaluate(() => ({ n: db.pedidos.length, descs: linhas().filter(r => r.A > 0).map(r => r.desc).sort().join('|') }));
    ok(j6.n === 1 && j6.descs.split('|').length === 4, 'juntar de propósito duas planilhas do mesmo líder mantém as linhas com valor de cada uma: ' + j6.descs);
    for (const pg of [a1, a2, a4, a6]) await pg.close();
  }

  console.log('Versão de leitura do exercício (HTML só de leitura, por time)');
  {
    const pl = await ctxB.newPage(); pl.on('pageerror', e => erros.push('leitura: ' + e.message));
    await pl.addInitScript(() => { localStorage.clear(); sessionStorage.clear(); }); await pl.goto(url);
    await pl.click('#wEx'); await pl.waitForSelector('nav.rail');
    const info = await pl.evaluate(() => { const ls = linhas().filter(r => r.A > 0); ls[0].d.tocado = true; ls[0].d.B = Math.round(ls[0].A / 2); ls[0].d.com = 'Metade no primeiro semestre'; ls[1].d.on = false; ls[1].d.tocado = true; ls[2].d.nat = ls[2].nat === 'OPEX' ? 'CAPEX' : 'OPEX'; salvar(); return { id: ls[0].timeId, nome: ls[0].time, d0: ls[0].desc, d1: ls[1].desc, t1: ls[1].time, outro: linhas().find(r => r.timeId !== ls[0].timeId).time, n: db.pedidos.length }; });
    await pl.click('.nv[data-v="exportar"]');
    const dlL = pl.waitForEvent('download'); await pl.click('#lBaixar'); const fL = await dlL;
    ok(/-leitura\.html$/.test(fL.suggestedFilename()), 'Fechar a rodada baixa a versão de leitura (.html)');
    const dL = fs.mkdtempSync(path.join(os.tmpdir(), 'revisao-leitura-')), aL = path.join(dL, 'leitura.html'); fs.copyFileSync(await fL.path(), aL);
    const qL = await ctxB.newPage(); qL.on('pageerror', e => erros.push('leitura aberta: ' + e.message)); await qL.goto('file://' + aL);
    const geral = await qL.textContent('main');
    ok(await qL.$$eval('table.ln tr.ck', t => t.length) === info.n && /Do pedido ao revisado/.test(geral) && /De onde saiu o corte/.test(geral) && !(await qL.$('input, select, textarea')), 'abre sozinha, sem a ferramenta: um time por linha e nada editável');
    await qL.click(`table.ln tr.ck[data-v="${info.id}"]`);
    const tm = await qL.textContent('main');
    ok(new RegExp(info.d0).test(tm) && /Ajustada/.test(tm) && /Metade no primeiro semestre/.test(tm), 'no time: a despesa ajustada, com o comentário');
    const outrasDesc = await pl.evaluate(id => linhas().filter(r => r.timeId !== id).map(r => r.desc), info.id), tabs = await qL.$$eval('table.ln', ts => ts.map(t => t.textContent).join(' '));
    ok(!outrasDesc.some(d => tabs.includes(d)) && /Do pedido ao revisado/.test(tm) && /Ano a ano/.test(tm), 'no time só aparecem as despesas dele, com a cascata do pedido ao revisado e o ano a ano');
    const dlT = pl.waitForEvent('download'); await pl.click(`[data-tl="${info.id}"]`); const fT = await dlT;
    const aT = path.join(dL, 'time.html'); fs.copyFileSync(await fT.path(), aT); await qL.goto('file://' + aT);
    const so = await qL.evaluate(() => JSON.parse(document.getElementById('dados').textContent));
    ok(so.so && so.times.length === 1 && so.l.every(x => x.t === info.id) && !(await qL.isVisible('nav')), 'a versão de um time leva só os dados daquele time');
    await qL.close(); await pl.close();
  }

  console.log('Arquivo de dados na mesma pasta (revisao-orcamento-dados.js)');
  const HTML = fs.readFileSync(path.join(RAIZ, 'financas', 'revisao_orcamento.html'));
  const pasta = (nome, dados) => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'revisao-' + nome + '-')); fs.writeFileSync(path.join(d, 'revisao_orcamento.html'), HTML); if (dados) fs.writeFileSync(path.join(d, 'revisao-orcamento-dados.js'), dados); return d; };
  const abrePasta = async (d, c) => { c = c || await browser.newContext({ viewport: { width: 1440, height: 900 } }); const q = await c.newPage(); q.on('pageerror', e => erros.push('pasta: ' + e.message)); await q.goto('file://' + d + '/revisao_orcamento.html'); return q; };
  const peds = arquivos.map(f => JSON.parse(fs.readFileSync(f, 'utf8')));
  const d1 = pasta('pedidos', '// pedidos dos times\nwindow.REVISAO_ORCAMENTO_DADOS = ' + JSON.stringify(peds) + ';\n');
  const q1 = await abrePasta(d1); await q1.waitForSelector('#dlg [data-r="ok"]');
  await btn(q1, 'ok'); await q1.waitForSelector('nav.rail');
  ok(await q1.evaluate(() => db.pedidos.length) === 5, 'pedidos na pasta: importados sozinhos ao abrir, com o relatório de importação'); await q1.click('.nv[data-v="revisao"]'); await q1.click('.rv [data-dec="cortado"] >> nth=0').catch(() => {});
  const txtDados = await q1.evaluate(async () => { db.grupo = 'Grupo da pasta'; salvar(); await filaGrava; return textoDados(); });
  ok(/^\/\/ Dados da Revisão de Orçamento/.test(txtDados) && /window\.REVISAO_ORCAMENTO_DADOS = \{"schema":"gestao-orcamento-trabalho\/1"/.test(txtDados), 'a ferramenta gera o arquivo de dados com o exercício inteiro');
  const q1b = await abrePasta(d1, q1.context()); await q1b.waitForSelector('#wPasta');
  ok(await q1b.isVisible('#wCont'), 'com rascunho no navegador, os dados da pasta ficam oferecidos e não substituem nada sozinhos');
  const d2 = pasta('trabalho', txtDados);
  const q2 = await abrePasta(d2); await q2.waitForSelector('nav.rail');
  ok(await q2.evaluate(() => db.grupo === 'Grupo da pasta' && db.pedidos.length === 5 && view === 'revisao'), 'exercício na pasta: abre direto, no passo em que estava');
  await q2.evaluate(async () => { db.revisor = 'Mais novo'; salvar(); await filaGrava; });
  const q2b = await abrePasta(d2, q2.context()); await q2b.waitForSelector('nav.rail');
  ok(await q2b.evaluate(() => db.revisor === 'Mais novo'), 'rascunho do navegador mais novo que o arquivo da pasta: vale o mais novo');
  await q1.evaluate(async s => { ctx = await novoCtx(s); }, SENHA);
  const d3 = pasta('cifrado', await q1.evaluate(() => textoDados()));
  ok(/gestao-local-cifrado\/1/.test(fs.readFileSync(path.join(d3, 'revisao-orcamento-dados.js'), 'utf8')), 'com senha ligada, o arquivo de dados sai cifrado');
  const q3 = await abrePasta(d3); await q3.waitForSelector('#dlg input[type="password"]'); await q3.fill('#dlg input[type="password"]', SENHA); await q3.keyboard.press('Enter'); await q3.waitForSelector('nav.rail');
  ok(await q3.evaluate(() => db.grupo === 'Grupo da pasta' && !!ctx), 'arquivo de dados cifrado: pede a senha e abre');
  const q4 = await abrePasta(pasta('vazia')); await q4.waitForSelector('#wImp');
  ok(!(await q4.isVisible('#wPasta')), 'sem arquivo de dados na pasta: abre normalmente');

  ok(!erros.length, 'sem erros de JavaScript' + (erros.length ? ': ' + erros.join(' | ') : ''));
  await browser.close(); srv.close();
  console.log(falhas ? `\n${falhas} falha(s).` : '\nTudo certo.');
  process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
