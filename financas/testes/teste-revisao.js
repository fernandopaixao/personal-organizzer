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

  console.log('Arquivo de dados na mesma pasta (revisao-orcamento-dados.js)');
  const HTML = fs.readFileSync(path.join(RAIZ, 'financas', 'revisao_orcamento.html'));
  const pasta = (nome, dados) => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'revisao-' + nome + '-')); fs.writeFileSync(path.join(d, 'revisao_orcamento.html'), HTML); if (dados) fs.writeFileSync(path.join(d, 'revisao-orcamento-dados.js'), dados); return d; };
  const abrePasta = async (d, c) => { c = c || await browser.newContext({ viewport: { width: 1440, height: 900 } }); const q = await c.newPage(); q.on('pageerror', e => erros.push('pasta: ' + e.message)); await q.goto('file://' + d + '/revisao_orcamento.html'); return q; };
  const peds = arquivos.map(f => JSON.parse(fs.readFileSync(f, 'utf8')));
  const d1 = pasta('pedidos', '// pedidos dos times\nwindow.REVISAO_ORCAMENTO_DADOS = ' + JSON.stringify(peds) + ';\n');
  const q1 = await abrePasta(d1); await q1.waitForSelector('#dlg [data-r="ok"]');
  ok(await q1.evaluate(() => db.pedidos.length) === 5, 'pedidos na pasta: importados sozinhos ao abrir, com o relatório de importação');
  await btn(q1, 'ok'); await q1.click('.nv[data-v="revisao"]'); await q1.click('.rv [data-dec="cortado"] >> nth=0').catch(() => {});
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
