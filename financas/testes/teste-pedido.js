// Teste de ponta a ponta do Pedido de Orçamento (financas/pedido_orcamento.html, ADR-0047).
// Uso: node financas/testes/teste-pedido.js   (precisa do Playwright e do Chromium instalados)
// TELAS=pasta salva as telas de cada passo (ESCALA=2 para telas em alta resolução).
// Confere: montar à mão, colar do Excel, trazer do plano cifrado do time, conferir, gerar o JSON,
// validar o JSON com contratos/validar.js, ida e volta sem perder campos e leitura na Revisão de Orçamento.
const { chromium } = require('playwright');
const { spawnSync } = require('child_process');
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const RAIZ = path.resolve(__dirname, '..', '..');
const EXEMPLO = path.join(RAIZ, 'contratos', 'exemplos', 'orcamento', 'pedidos', 'pagamentos.json');
const PLANO = path.join(RAIZ, 'contratos', 'exemplos', 'Gestao-Compartilhado', 'times', 'pagamentos', 'financas', 'plano.json');
const CHAVE_FIN = 'GK1.pagamentos-fin-2611.3YwTZ2i8m1IepzBD-94TjnjMakbDMAK_RCQzg_bSI_Q';
let falhas = 0;
const ok = (c, msg) => { console.log((c ? '  ok  ' : '  FALHOU  ') + msg); if (!c) falhas++; };

const srv = http.createServer((q, r) => {
  const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); fs.createReadStream(f).pipe(r);
});
const semToasts = p => p.evaluate(() => document.querySelectorAll('.toast').forEach(t => t.remove()));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pedido-'));
const validar = arq => spawnSync(process.execPath, [path.join(RAIZ, 'contratos', 'validar.js'), 'conteudo', arq], { encoding: 'utf8' });
const semEnvio = o => { const c = JSON.parse(JSON.stringify(o)); if (c.origem) delete c.origem.enviadoEm; return c; };

(async () => {
  await new Promise(r => srv.listen(0, r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  const url = `${base}/financas/pedido_orcamento.html`;
  const browser = await chromium.launch();
  const ctxB = await browser.newContext({ colorScheme: 'dark', viewport: { width: 1440, height: 900 }, deviceScaleFactor: +process.env.ESCALA || 1, acceptDownloads: true });
  const erros = [];
  const nova = async (u = url) => { const p = await ctxB.newPage(); p.on('pageerror', e => erros.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/revisao-orcamento-dados\.js/.test(m.location().url || '')) erros.push(m.text()); }); await p.goto(u); return p; };
  const telas = process.env.TELAS; if (telas) fs.mkdirSync(telas, { recursive: true });
  const tela = async (p, nome) => { if (!telas) return; await semToasts(p); await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: path.join(telas, nome + '.png'), fullPage: true }); };
  const baixado = async (p, sel) => { const [d] = await Promise.all([p.waitForEvent('download'), p.click(sel)]); const f = path.join(tmp, d.suggestedFilename()); await d.saveAs(f); return f; };

  console.log('Abertura');
  const p = await nova();
  ok(await p.evaluate(() => document.documentElement.dataset.tema) === 'claro', 'começa no modo claro, mesmo com o sistema no escuro');
  ok(await p.isVisible('#wNovo') && await p.isVisible('#wAbr') && await p.isVisible('#wEx'), 'boas-vindas com começar, abrir e exemplo');
  await tela(p, '0-boas-vindas');

  console.log('Ida e volta com o exemplo: nada se perde');
  await p.click('#wEx'); await p.click('#dlg [data-r="ok"]');
  const ida = JSON.parse(fs.readFileSync(EXEMPLO, 'utf8'));
  const volta = await p.evaluate(() => montarPedido(false));
  const esperado = semEnvio(ida);
  ok(JSON.stringify(semEnvio(volta)) === JSON.stringify(esperado) || JSON.stringify(sortKeys(semEnvio(volta))) === JSON.stringify(sortKeys(esperado)), 'o exemplo aberto e gerado de novo sai igual (inclusive codigoSap, rateio e sistemaOrigem)');
  function sortKeys(o) { return Array.isArray(o) ? o.map(sortKeys) : o && typeof o === 'object' ? Object.fromEntries(Object.keys(o).sort().map(k => [k, sortKeys(o[k])])) : o; }
  await p.click('.nv[data-v="conferir"]'); await tela(p, '3-conferir-exemplo');
  await p.click('.nv[data-v="linhas"]'); await p.click('[data-abre]'); await tela(p, '2-despesas-exemplo');
  await p.click('.nv[data-v="ajustes"]'); await p.click('#aNovo'); await p.click('#dlg [data-r="ok"]');
  ok(await p.isVisible('#wNovo'), 'começar do zero volta às boas-vindas');

  console.log('Passos');
  await p.click('#wNovo');
  const passos = await p.evaluate(() => PASSOS.map(x => x[0]));
  ok(passos.join() === 'sobre,linhas,conferir,gerar', 'quatro passos: sobre, despesas, conferir, gerar o JSON');
  let todos = true;
  for (const k of passos) { await p.click(`.nv[data-v="${k}"]`); const t = (await p.textContent('.serve')).trim(); if (!/^Para /.test(t) || t.length > 120) todos = false; }
  ok(todos, 'cada passo diz em uma linha para que serve');

  console.log('Sobre o pedido');
  await p.click('.nv[data-v="sobre"]');
  await p.fill('#sTime', 'Pagamentos'); await p.press('#sTime', 'Tab');
  await p.fill('#sGrupo', 'Tecnologia de Canais'); await p.press('#sGrupo', 'Tab');
  await p.fill('#sResp', 'Ana Lima'); await p.press('#sResp', 'Tab');
  await p.fill('#sAno', '2027'); await p.press('#sAno', 'Tab');
  await p.fill('#sPart', '1,1 mi'); await p.press('#sPart', 'Tab');
  ok(await p.evaluate(() => P().orcadoAnoAnterior === 1100000), 'total orçado em 2026 aceita “1,1 mi”');
  ok(await p.evaluate(() => P().origem.time === 'Pagamentos' && P().exercicio === 2027), 'time e ano guardados');
  await tela(p, '1-sobre');

  console.log('Digitar despesas');
  await p.click('#sDig');
  await p.fill('input.ds', 'Licenças de observabilidade'); await p.press('input.ds', 'Tab');
  await p.fill('tr.ln >> nth=0 >> [data-f="valor"]', '96 mil'); await p.press('tr.ln >> nth=0 >> [data-f="valor"]', 'Tab');
  // cada Tab grava e redesenha a linha: espera gravar antes de preencher o próximo campo (senão o campo some no redesenho)
  await p.waitForFunction(() => LS()[0]?.valor === 96000);
  await p.selectOption('tr.ln >> nth=0 >> select[data-f="natureza"]', 'OPEX');
  await p.selectOption('tr.ln >> nth=0 >> select[data-f="tipo"]', 'recorrente');
  await p.fill('tr.ln >> nth=0 >> [data-f="valorAnoAnterior"]', '84.000'); await p.press('tr.ln >> nth=0 >> [data-f="valorAnoAnterior"]', 'Tab');
  await p.waitForFunction(() => LS()[0]?.valorAnoAnterior === 84000);
  await p.fill('tr.ln >> nth=0 >> [data-f="categoria"]', 'Ferramentas e licenças'); await p.press('tr.ln >> nth=0 >> [data-f="categoria"]', 'Tab');
  let l0 = await p.evaluate(() => LS()[0]);
  ok(l0.valor === 96000 && l0.valorAnoAnterior === 84000 && l0.natureza === 'OPEX' && l0.tipo === 'recorrente', '“96 mil” vira 96000 e “84.000” vira 84000');
  ok(/^PAG-L01$/.test(l0.id), 'id gerado com o prefixo do time: ' + l0.id);
  await p.focus('input.ds'); await p.press('input.ds', 'Enter');
  ok(await p.evaluate(() => LS().length) === 2, 'Enter na última descrição abre uma linha nova');
  await p.fill('tr.ln >> nth=1 >> input.ds', 'Nova esteira de conciliação'); await p.press('tr.ln >> nth=1 >> input.ds', 'Tab');
  ok(await p.evaluate(() => conferir().erros.some(e => /sem valor/.test(e.t))), 'linha sem valor aparece como erro');
  await p.click('tr.ln >> nth=1 >> [data-abre]');
  await p.check('[data-pm]');
  await p.fill('[data-f="m:2027-07"]', '70.000'); await p.press('[data-f="m:2027-07"]', 'Tab');
  await p.fill('[data-f="m:2027-08"]', '70.000'); await p.press('[data-f="m:2027-08"]', 'Tab');
  await p.fill('textarea[data-f="justificativa"]', 'Reduz 3 dias de fechamento contábil por mês.'); await p.press('textarea[data-f="justificativa"]', 'Tab');
  let l1 = await p.evaluate(() => LS()[1]);
  ok(l1.valor === 140000 && Object.keys(l1.meses).length === 12 && l1.meses['2027-07'] === 70000, 'valor por mês: a linha vale a soma dos meses');
  ok(!!l1.justificativa, 'justificativa guardada pelo detalhe');
  await tela(p, '2-despesas-detalhe');

  console.log('Colar do Excel');
  await p.click('#lCol');
  const cola = ['Item\tValor 2027\tCategoria\tOPEX/CAPEX\tNovo ou recorrente\tObjetivo\tCompromisso\tCódigo SAP',
    'Squad terceirizada de antifraude\tR$ 624.000,00\tPessoas\tOpex\tRecorrente\tRisco e conformidade\tsim\tSAP-4100',
    'Certificação PCI anual\t58.000\tCompliance\tOPEX\trecorrente\tRisco e conformidade\tx\tSAP-4103',
    'Servidores de homologação\t1,2 mi\tInfraestrutura\tInvestimento\tnovo\tEficiência operacional\t\tSAP-4104'].join('\n');
  await p.fill('#cTxt', cola);
  const mapa = await p.$$eval('[data-col]', ss => ss.map(s => s.value));
  ok(mapa.join() === 'descricao,valor,categoria,natureza,tipo,objetivoEstrategico,obrigatorio,_extra', 'colunas reconhecidas pelo nome: ' + mapa.join());
  await tela(p, '2-colar');
  await p.click('#cOk');
  const col = await p.evaluate(() => LS().slice(2));
  ok(col.length === 3 && col[0].valor === 624000 && col[0].obrigatorio === true && col[0].natureza === 'OPEX' && col[0].codigoSap === 'SAP-4100', 'linhas coladas com valor em formato brasileiro, compromisso e coluna extra (codigoSap)');
  ok(col[2].valor === 1200000 && col[2].natureza === 'CAPEX' && col[2].tipo === 'novo' && !('obrigatorio' in col[2]), '“1,2 mi” e “Investimento” viram 1200000 e CAPEX');
  // Planilha mês a mês
  await p.click('#lCol');
  await p.fill('#cTxt', 'Descrição;jan/27;fev/27;mar/27\nNuvem do checkout;10.000;10.000;12.500');
  ok((await p.$$eval('[data-col]', ss => ss.map(s => s.value))).join() === 'descricao,m:2027-01,m:2027-02,m:2027-03', 'colunas de meses reconhecidas (jan/27…)');
  await p.click('#cOk');
  const nuvem = await p.evaluate(() => LS().at(-1));
  ok(nuvem.valor === 32500 && nuvem.meses['2027-03'] === 12500, 'planilha mês a mês vira valor por mês');

  console.log('Várias despesas no mesmo grupo de orçamento');
  await p.click('#lCol');
  await p.fill('#cTxt', 'Código\tGrupo\tResponsável\tDescrição\tValor\nGRP-1\tObservabilidade\tLuiz Prado\tLicenças de logs\t30.000\nGRP-1\tObservabilidade\tLuiz Prado\tLicenças de métricas\t20.000');
  ok((await p.$$eval('[data-col]', ss => ss.map(s => s.value))).join() === 'id,grupoOrcamento,responsavel,descricao,valor', 'colunas Grupo e Responsável reconhecidas pelo nome');
  await p.click('#cOk');
  const grp = await p.evaluate(() => LS().filter(l => l.grupoOrcamento === 'Observabilidade'));
  ok(grp.length === 2 && grp.every(l => l.responsavel === 'Luiz Prado'), 'duas despesas no mesmo grupo, com o responsável');
  ok(new Set(grp.map(l => l.id)).size === 2, 'ao colar, o código repetido não vira id repetido: cada despesa ganha o seu');
  const cg = await p.evaluate(() => { const g = LS().filter(l => l.grupoOrcamento === 'Observabilidade'); g[1].id = g[0].id; return conferir(); });
  ok(!cg.erros.some(e => /id repetido/.test(e.t)) && cg.avisos.some(a => /id repetido/.test(a.t)), 'id repetido (código do grupo) é só aviso, não impede gerar');
  ok(await p.$$eval('th', ts => ts.some(t => t.textContent === 'Grupo')), 'a tabela de despesas tem a coluna Grupo');
  await p.click('.nv[data-v="conferir"]');
  ok(/Por grupo de orçamento/.test(await p.textContent('main')), 'Conferir mostra o total por grupo de orçamento');
  await p.evaluate(() => { db.pedido.linhas.filter(l => l.grupoOrcamento === 'Observabilidade').forEach((l, i) => { l.id = 'PAG-G0' + (i + 1); }); });
  await p.click('.nv[data-v="linhas"]');

  console.log('Trazer do plano cifrado do time');
  await p.setInputFiles('#arqs', PLANO);
  await p.waitForSelector('#chT'); await p.fill('#chT', CHAVE_FIN); await p.click('#dlg [data-r="ok"]');
  await p.waitForSelector('#plFonte');
  ok(await p.inputValue('#plFonte') === 'forecast', 'para 2027 sem orçado, sugere a previsão');
  await p.selectOption('#plModo', 'add'); await p.click('#dlg [data-r="ok"]');
  const doPlano = await p.evaluate(() => LS().filter(l => /^ln-/.test(l.id)));
  ok(doPlano.length >= 1 && doPlano.every(l => l.meses && l.valor > 0), `${doPlano.length} despesas do plano, com o valor por mês`);

  console.log('Conferir');
  await p.click('.nv[data-v="conferir"]');
  const c = await p.evaluate(() => conferir());
  ok(c.ok, 'sem erros: ' + c.erros.map(e => e.t).join('; '));
  ok(c.avisos.some(a => /sem justificativa/.test(a.t)), 'sugere justificativa nas linhas que não têm');
  ok(/Orçado em 2026: R\$\s?1\.100\.000/.test(await p.textContent('main')), 'Conferir compara o pedido com o total orçado em 2026');
  await tela(p, '3-conferir');
  await p.click('[data-lin] >> nth=0'); await p.waitForSelector('tr.det');
  ok(await p.evaluate(() => view) === 'linhas', 'clicar numa despesa na conferência abre a linha');

  console.log('Gerar o JSON');
  await p.click('.nv[data-v="gerar"]');
  await tela(p, '4-gerar');
  const fJson = await baixado(p, '#gBaixar');
  ok(path.basename(fJson) === 'pedido-orcamento-2027-pagamentos.json', 'nome do arquivo: ' + path.basename(fJson));
  const out = JSON.parse(fs.readFileSync(fJson, 'utf8'));
  ok(out.schema === 'gestao-orcamento-pedido/1' && out.origem.timeId === 'pagamentos' && /T.*[+-]\d\d:\d\d$/.test(out.origem.enviadoEm), 'schema, timeId e enviadoEm com fuso');
  ok(out.linhas.every(l => !('_k' in l)), 'chaves internas não vão para o arquivo');
  const v = validar(fJson);
  ok(v.status === 0, 'o JSON confere no validador dos contratos' + (v.status ? '\n' + v.stdout + v.stderr : ''));
  await p.fill('#gPara', 'revisor@example.com');
  const fEml = await baixado(p, '#gEml');
  const eml = fs.readFileSync(fEml, 'utf8');
  ok(/^To: revisor@example.com/m.test(eml) && /filename="pedido-orcamento-2027-pagamentos.json"/.test(eml) && /X-Unsent: 1/.test(eml), 'e-mail .eml com o JSON anexo, pronto para o Outlook');

  console.log('Rascunho');
  await p.reload(); await p.waitForSelector('.serve');
  ok(await p.evaluate(() => LS().length) === out.linhas.length, 'recarregar a aba mantém o pedido');
  const p2 = await nova(); await p2.waitForSelector('#wCont');
  ok(/Pagamentos/.test(await p2.textContent('.cont')), 'aba nova oferece “Continuar de onde parei”');
  await p2.close();

  console.log('Leitura na Revisão de Orçamento');
  const r = await nova(`${base}/financas/revisao_orcamento.html`);
  await r.setInputFiles('#arqs', fJson); await r.waitForSelector('#dlg [data-r="ok"]');
  const rel = await r.textContent('#dlg');
  ok(/Importar/.test(rel) && !/Não importado/.test(rel), 'a Revisão importa o pedido gerado');
  ok(/codigoSap/.test(rel), 'a coluna extra da planilha chega como campo preservado');
  await r.click('#dlg [data-r="ok"]');
  ok(await r.evaluate(n => linhas().length === n, out.linhas.length), 'todas as linhas entram na Revisão');

  console.log('Modelo de finanças ({ v, rows })');
  const FINARQ = path.join(RAIZ, 'contratos', 'exemplos', 'orcamento', 'modelo-financas', 'pessoas-e-cultura.json');
  const fin0 = JSON.parse(fs.readFileSync(FINARQ, 'utf8'));
  const pf = await ctxB.newPage(); pf.on('pageerror', e => erros.push(e.message));
  await pf.addInitScript(() => { localStorage.clear(); sessionStorage.clear(); }); await pf.goto(url);
  await pf.evaluate(() => { db = novoDb(); hist = []; });
  await pf.setInputFiles('#arqs', FINARQ); await pf.waitForSelector('#dlg [data-r="ok"]');
  const dF = await pf.textContent('#dlg');
  ok(/Modelo de finanças/.test(dF) && /3 linhas vazias/.test(dF), 'abre o arquivo do modelo de finanças e diz que reconheceu o modelo');
  await pf.click('#dlg [data-r="ok"]');
  const lsF = await pf.evaluate(() => LS().map(l => ({ id: l.id, grp: l.grupoOrcamento, resp: l.responsavel, ob: !!l.obrigatorio, pt: l.prioridadeTime, forn: l.fornecedor })));
  ok(lsF.length === 8 && lsF.find(l => l.id === 'T3').ob && lsF.find(l => l.id === 'T1').pt === 1 && lsF.find(l => l.id === 'T1').grp === 'Consultorias', 'as 8 linhas preenchidas viram despesas com grupo, responsável, régua e fornecedor');
  await pf.click('.nv[data-v="gerar"]');
  ok(await pf.$$eval('[data-fmt]', b => b.length) === 2 && await pf.$eval('[data-fmt="financas"]', b => b.classList.contains('on')), 'Gerar o JSON oferece os dois modelos e já vem no de finanças');
  await tela(pf, '5-modelo-financas');
  const fFin = await baixado(pf, '#gBaixar');
  ok(/-modelo-financas\.json$/.test(fFin), 'nome do arquivo indica o modelo de finanças');
  const outF = JSON.parse(fs.readFileSync(fFin, 'utf8'));
  ok(JSON.stringify(outF) === JSON.stringify(fin0), 'ida e volta sem mudar nada: o arquivo sai idêntico ao que entrou');
  ok(validar(fFin).status === 0, 'o JSON no modelo de finanças confere no validador dos contratos');
  await pf.click('.nv[data-v="linhas"]');
  await pf.evaluate(() => mudar(() => { LS().push({ _k: uid('l-'), descricao: 'Mentoria externa', valor: 24000, natureza: 'OPEX', grupoOrcamento: 'Treinamento', responsavel: 'Rui Teles', prioridadeTime: 2 }); }));
  await pf.click('.nv[data-v="gerar"]');
  const outF2 = JSON.parse(fs.readFileSync(await baixado(pf, '#gBaixar'), 'utf8')), nova1 = outF2.rows.find(r => r.desc === 'Mentoria externa');
  ok(outF2.rows.length === 12 && nova1 && /^N\d+$/.test(nova1.id) && nova1.novo && nova1.tipo === 'Prioridade 2' && nova1.m.reduce((a, v) => a + v, 0) === 24000 && nova1.lider === 'Paula Ramos', 'despesa nova sai como linha N com 12 meses, a régua e o líder do arquivo');
  await pf.click('[data-fmt="remessa"]');
  const fRem = await baixado(pf, '#gBaixar'), outR = JSON.parse(fs.readFileSync(fRem, 'utf8'));
  ok(outR.schema === 'gestao-orcamento-pedido/1' && outR.linhas.length === 9 && validar(fRem).status === 0, 'o mesmo pedido também sai no dicionário da Remessa');

  ok(!erros.length, 'sem erros no console' + (erros.length ? ': ' + erros.join(' | ') : ''));
  await browser.close(); srv.close();
  console.log(falhas ? `\n${falhas} falha(s).` : '\nTudo certo.');
  process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
