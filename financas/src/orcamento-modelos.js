/* Modelos de arquivo do orçamento (ADR-0049): o dicionário da Remessa (gestao-orcamento-pedido/1) e o modelo de
   finanças, o arquivo de preenchimento que a planilha HTML do time de finanças exporta: { "v": 1, "rows": [ ... ] },
   uma linha por responsável + classe de valor + fornecedor, com os 12 meses em "m".
   Funções puras, usadas pelo Pedido e pela Revisão de Orçamento. Contrato do modelo de finanças em
   contratos/07-modelo-de-financas.md. Valores em reais. */
const MODELO_FIN = 'modelo-financas/1';
const FIN_CAMPOS = ['id', '_id', 'lider', 'resp', 'grupo', 'classe', 'forn', 'm', 'tipo', 'tema', 'desc', 'novo'];
const FIN_TIPOS = ['Comprometido', 'Prioridade 1', 'Prioridade 2', 'Prioridade 3'];
// Reconhece o modelo de finanças: objeto com "rows" (lista) e sem "schema"; "v" ou linhas com "m" confirmam.
function ehModeloFinancas(o) {
  return !!o && typeof o === 'object' && !Array.isArray(o) && !o.schema && Array.isArray(o.rows)
    && (o.v != null || o.rows.some(r => r && typeof r === 'object' && (Array.isArray(r.m) || 'forn' in r || 'resp' in r)));
}
// Qual dos dois modelos chegou: 'remessa' (dicionário), 'financas' ou '' (nenhum dos dois)
function modeloDoArquivo(o) {
  if (ehModeloFinancas(o)) return 'financas';
  if (o && typeof o === 'object' && Array.isArray(o.linhas) && (!o.schema || o.schema === 'gestao-orcamento-pedido/1')) return 'remessa';
  return '';
}
const finNum = v => typeof v === 'number' && isFinite(v) ? v : 0;
const finTotal = r => (Array.isArray(r?.m) ? r.m : []).reduce((s, v) => s + finNum(v), 0);
// Linha "vazia" do modelo (sem valor, sem classificação, tema nem descrição): o arquivo de finanças traz todas as
// linhas do modelo, preenchidas ou não. As vazias ficam guardadas e voltam no exportado, mas não entram na revisão.
const finTemConteudo = r => !!r && (finTotal(r) !== 0 || !!(r.tipo || r.tema || r.desc));
const r2 = v => Math.round(v * 100) / 100;
// mesesDoAno(ano) vem do núcleo: ['AAAA-01', …, 'AAAA-12']

// Uma linha do modelo de finanças lida como linha do dicionário. Não altera a original.
// grupo → grupoOrcamento · classe → categoria · forn → fornecedor · resp → responsavel · m → meses + valor ·
// tipo: Comprometido → obrigatorio, Prioridade n → prioridadeTime n · novo → tipo novo/recorrente · desc → descricao
// (sem desc: tema, senão classe · fornecedor) · natureza: OPEX (o modelo não traz). tema, lider e _id seguem como vieram.
function linhaDeFinancas(r, ano) {
  const meses = {}; mesesDoAno(ano).forEach((k, i) => { const v = r.m?.[i]; if (typeof v === 'number' && isFinite(v)) meses[k] = v; });
  const desc = String(r.desc || '').trim() || String(r.tema || '').trim() || [r.classe, r.forn].filter(Boolean).join(' · ') || 'Sem descrição';
  const l = { id: r.id != null ? String(r.id) : undefined, descricao: desc.slice(0, 160), valor: r2(finTotal(r)), meses, natureza: 'OPEX', tipo: r.novo ? 'novo' : 'recorrente' };
  if (r.grupo) l.grupoOrcamento = String(r.grupo).slice(0, 80);
  if (r.resp) l.responsavel = String(r.resp).slice(0, 80);
  if (r.classe) l.categoria = String(r.classe);
  if (r.forn) l.fornecedor = String(r.forn);
  if (r.tipo === 'Comprometido') l.obrigatorio = true;
  const pr = /^Prioridade (\d+)$/.exec(r.tipo || ''); if (pr) l.prioridadeTime = +pr[1];
  for (const k of Object.keys(r)) if (!['id', 'grupo', 'resp', 'classe', 'forn', 'm', 'tipo', 'desc', 'novo'].includes(k)) l[k] = r[k];
  if (l.id === undefined) delete l.id;
  return l;
}
// Quem lidera o arquivo de finanças: o líder mais frequente nas linhas
function finLider(o) {
  const c = new Map(); for (const r of o.rows || []) if (r?.lider) c.set(r.lider, (c.get(r.lider) || 0) + 1);
  return [...c].sort((a, b) => b[1] - a[1])[0]?.[0] || '';
}
// O arquivo de finanças inteiro como pedido do dicionário. vazias = as linhas do modelo sem conteúdo, guardadas à parte.
function pedidoDeFinancas(o, { ano, nome = '' } = {}) {
  const lider = finLider(o), rows = (o.rows || []).filter(r => r && typeof r === 'object');
  const time = lider || String(nome).replace(/\.json$/i, '') || 'Modelo de finanças';
  return {
    pedido: { schema: 'gestao-orcamento-pedido/1', exercicio: ano, moeda: 'BRL', origem: { time, responsavel: lider }, linhas: rows.filter(finTemConteudo).map(r => linhaDeFinancas(r, ano)) },
    vazias: rows.filter(r => !finTemConteudo(r)), lider
  };
}
// id estável no padrão do modelo de finanças ("N" + números) para linhas que não vieram de lá
function finIdNovo(chave) {
  let h = 0; for (const ch of String(chave)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return 'N' + String(h).padStart(10, '0');
}
// Valores mensais na ordem do modelo (12 posições). Com meses, usa os do ano; sem meses, reparte o valor em 12 partes.
function finMeses(l, ano, total) {
  const ks = mesesDoAno(ano), temM = l.meses && typeof l.meses === 'object' && Object.keys(l.meses).length;
  if (temM) {
    const base = ks.map(k => (typeof l.meses[k] === 'number' ? l.meses[k] : l.meses[k] == null ? null : Number(String(l.meses[k]).replace(/\./g, '').replace(',', '.')) || 0));
    if (total == null) return base;
    const soma = base.reduce((s, v) => s + finNum(v), 0); if (!soma) return ks.map((_, i) => i === 11 ? r2(total) : 0);
    const out = base.map(v => v == null ? null : r2(v * total / soma)); const dif = r2(total - out.reduce((s, v) => s + finNum(v), 0));
    if (dif) { const i = out.map((v, j) => [v, j]).filter(([v]) => v != null).sort((a, b) => b[0] - a[0])[0]?.[1] ?? 11; out[i] = r2(finNum(out[i]) + dif); }
    return out;
  }
  const v = total != null ? total : finNum(typeof l.valor === 'number' ? l.valor : Number(l.valor) || 0);
  if (!v) return ks.map(() => null);
  const parte = Math.floor(v / 12 * 100) / 100, out = ks.map(() => parte); out[11] = r2(v - parte * 11);
  return out;
}
// Uma linha do dicionário escrita como linha do modelo de finanças. total: o valor a gravar (ex.: o revisado).
function linhaParaFinancas(l, { ano, origem = {}, chave = '', total = null } = {}) {
  const id = /^[TN]\d+$/.test(String(l.id || '')) ? String(l.id) : finIdNovo(chave || l.id || l.descricao);
  const p = l.prioridadeTime, pr = typeof p === 'number' ? Math.min(3, Math.max(1, p)) : { alta: 1, media: 2, baixa: 3 }[p];
  const r = { id, lider: l.lider || origem.responsavel || '', resp: l.responsavel || origem.responsavel || '', grupo: l.grupoOrcamento || '', classe: l.categoria || '', forn: l.fornecedor || '',
    m: finMeses(l, ano, total), tipo: l.obrigatorio === true ? 'Comprometido' : pr ? `Prioridade ${pr}` : '', tema: l.tema != null ? String(l.tema) : (l.iniciativa || ''), desc: l.descricao || '', novo: !/^T\d+$/.test(id) };
  if (l._id != null) r._id = l._id;
  // nenhum outro campo: o schema do modelo de finanças é fechado (additionalProperties: false)
  return r;
}

// JSON do modelo de finanças com uma linha do arquivo por linha de orçamento (fácil de comparar e de ler)
function finJson(o) {
  const { rows = [], ...raiz } = o;
  const cab = JSON.stringify(raiz).slice(0, -1);
  return `${cab}${cab.length > 1 ? ',' : ''}"rows":[\n${rows.map(r => JSON.stringify(r)).join(',\n')}\n]}\n`;
}
