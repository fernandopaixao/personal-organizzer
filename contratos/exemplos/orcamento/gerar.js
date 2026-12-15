#!/usr/bin/env node
/* Gera os pedidos de orçamento de exemplo (gestao-orcamento-pedido/1, contratos/06-pedido-de-orcamento.md).
   node contratos/exemplos/orcamento/gerar.js
   - contratos/exemplos/orcamento/pedidos/<time>.json: um pedido por time, como uma IA de de-para entregaria;
   - financas/src/revisao-exemplo.json: os mesmos pedidos, que o build embute na Revisão de Orçamento ("Ver com dados de exemplo").
   Cenário fictício: grupo Tecnologia de Canais, 5 times, exercício 2027. codigoSap, aprovadorOriginal, rateio e
   sistemaOrigem são campos fora do dicionário de propósito: a ferramenta não os usa e devolve idênticos no exportado. */
'use strict';
const fs = require('node:fs'), path = require('node:path');
const AQUI = __dirname, RAIZ = path.resolve(AQUI, '..', '..', '..');
const T=[
 ['pagamentos','Pagamentos','Ana Lima',[
  ['PAG-L01','Squad terceirizada de antifraude','Pessoas','OPEX','recorrente',624000,576000,1,'Sem a squad, o antifraude volta para o time interno e atrasa o PIX automático.','PAG-042','Fornecedor A',true],
  ['PAG-L02','Licenças de observabilidade','Ferramentas e licenças','OPEX','recorrente',96000,84000,3,'Monitoração do checkout 24x7.',null,'Datadog',false],
  ['PAG-L03','Nova esteira de conciliação','Projetos','CAPEX','novo',420000,null,2,'Reduz 3 dias de fechamento contábil por mês.','PAG-051','Fornecedor B',false],
  ['PAG-L04','Certificação PCI anual','Compliance','OPEX','recorrente',58000,52000,1,'Exigência regulatória; sem ela não processamos cartão.',null,'Auditoria X',true],
  ['PAG-L05','Treinamento em arquitetura de eventos','Pessoas','OPEX','novo',36000,null,5,'',null,null,false]]],
 ['cartoes','Cartões','Bruno Reis',[
  ['CAR-L01','Time de sustentação do emissor','Pessoas','OPEX','recorrente',880000,820000,1,'Contrato vigente até 2028.','CAR-010','Fornecedor C',true],
  ['CAR-L02','Migração do autorizador para nuvem','Projetos','CAPEX','novo',1150000,null,2,'Fim do suporte do hardware atual em out/2027.','CAR-031','Fornecedor D',false],
  ['CAR-L03','Ferramenta de disputa de chargeback','Ferramentas e licenças','OPEX','novo',144000,null,4,'Hoje o processo é manual em planilha.',null,'Vendor Y',false],
  ['CAR-L04','Infra de homologação dedicada','Infraestrutura','OPEX','recorrente',210000,150000,3,'Ambiente compartilhado gera fila de testes.',null,'Nuvem',false]]],
 ['app-mobile','App Mobile','Carla Souza',[
  ['APP-L01','Redesenho da área logada','Projetos','CAPEX','novo',690000,null,1,'NPS do app caiu 9 pontos em 2026.','APP-007','Agência Z',false],
  ['APP-L02','Device farm para testes','Ferramentas e licenças','OPEX','recorrente',72000,60000,3,'Testes automáticos em 40 aparelhos.',null,'BrowserStack',false],
  ['APP-L03','Dois especialistas em acessibilidade','Pessoas','OPEX','novo',312000,null,2,'Adequação à lei de acessibilidade.',null,'Fornecedor A',false],
  ['APP-L04','Eventos e conferências','Viagens e eventos','OPEX','recorrente',48000,30000,6,'',null,null,false]]],
 ['dados','Dados','Diego Martins',[
  ['DAD-L01','Plataforma de dados (consumo)','Infraestrutura','OPEX','recorrente',960000,710000,1,'Crescimento de 35% no volume de dados.','DAD-002','Nuvem',true],
  ['DAD-L02','Catálogo de dados corporativo','Ferramentas e licenças','OPEX','novo',260000,null,3,'Pedido da auditoria interna.',null,'Vendor W',false],
  ['DAD-L03','Modelos de crédito com IA','Projetos','CAPEX','novo',540000,null,2,'Ganho estimado de 4% na aprovação.','DAD-015','Fornecedor B',false]]],
 ['plataforma','Plataforma','Elisa Prado',[
  ['PLT-L01','Times de SRE (sustentação 24x7)','Pessoas','OPEX','recorrente',1020000,960000,1,'Plantão de toda a área.',null,'Fornecedor C',true],
  ['PLT-L02','Renovação do gateway de APIs','Ferramentas e licenças','OPEX','recorrente',330000,300000,2,'Contrato vence em fev/2027.',null,'Vendor K',true],
  ['PLT-L03','Projeto de redução de custo de nuvem','Projetos','CAPEX','novo',380000,null,3,'Retorno estimado de R$ 600 mil por ano.','PLT-020','Fornecedor D',false],
  ['PLT-L04','Ferramenta interna de portal do desenvolvedor','Projetos','CAPEX','novo',260000,null,4,'',null,'Fornecedor B',false]]]];
const OBJ={'PAG-L01':'Risco e conformidade','PAG-L02':'Eficiência operacional','PAG-L03':'Eficiência operacional','PAG-L04':'Risco e conformidade','PAG-L05':'Pessoas e capacidades',
'CAR-L01':'Eficiência operacional','CAR-L02':'Eficiência operacional','CAR-L03':'Experiência do cliente','CAR-L04':'Eficiência operacional',
'APP-L01':'Experiência do cliente','APP-L02':'Experiência do cliente','APP-L03':'Experiência do cliente','APP-L04':'Pessoas e capacidades',
'DAD-L01':'Crescimento de receita','DAD-L02':'Risco e conformidade','DAD-L03':'Crescimento de receita',
'PLT-L01':'Eficiência operacional','PLT-L02':'Eficiência operacional','PLT-L03':'Eficiência operacional'};
// Grupos de orçamento (grupoOrcamento): um grupo junta várias linhas do mesmo pedido.
const GRP={'PAG-L01':'Antifraude','PAG-L05':'Antifraude','PAG-L02':'Operação do checkout','PAG-L04':'Operação do checkout',
'CAR-L01':'Emissor','CAR-L02':'Emissor','CAR-L04':'Emissor','DAD-L01':'Plataforma de dados','DAD-L02':'Plataforma de dados',
'PLT-L01':'Sustentação','PLT-L02':'Sustentação'};
const RESP={'Antifraude':'Rafael Costa','Emissor':'Marta Dias','Plataforma de dados':'Igor Nunes'};
// Total orçado em 2026 por time (ponto de partida, orcadoAnoAnterior)
const ORC26={pagamentos:1100000,cartoes:2050000,'app-mobile':820000,dados:1350000,plataforma:1850000};
const all=[];
for(const [id,nome,resp,ls] of T){
 const doc={schema:'gestao-orcamento-pedido/1',exercicio:2027,moeda:'BRL',
  origem:{time:nome,timeId:id,grupo:'Tecnologia de Canais',responsavel:resp,enviadoEm:'2026-12-10T14:00:00-03:00'},
  orcadoAnoAnterior:ORC26[id],
  sistemaOrigem:'Planilha de orçamento 2027 v3',
  linhas:ls.map(([lid,d,c,n,t,v,va,p,j,ini,f,ob],i)=>{const l={id:lid,...(GRP[lid]?{grupoOrcamento:GRP[lid]}:{}),...(RESP[GRP[lid]]?{responsavel:RESP[GRP[lid]]}:{}),descricao:d,valor:v,categoria:c,natureza:n,tipo:t,prioridadeTime:p};
   if(va)l.valorAnoAnterior=va; if(j)l.justificativa=j; if(ini)l.iniciativa=ini; if(f)l.fornecedor=f; if(ob)l.obrigatorio=true; if(OBJ[lid])l.objetivoEstrategico=OBJ[lid]; l.centroCusto='CC-'+(1000+T.findIndex(x=>x[0]===id)*10);
   l.codigoSap='SAP-'+(4100+all.length*7+i); l.aprovadorOriginal=resp; if(i===0)l.rateio={matriz:0.7,filial:0.3};
   return l;})};
 all.push(doc); fs.writeFileSync(path.join(AQUI, 'pedidos', `${id}.json`), JSON.stringify(doc, null, 2) + '\n');
}
fs.writeFileSync(path.join(RAIZ, 'financas', 'src', 'revisao-exemplo.json'), JSON.stringify(all, null, 1) + '\n');
let tot = 0; all.forEach(d => d.linhas.forEach(l => tot += l.valor)); console.log(`${all.length} pedidos, total R$ ${tot.toLocaleString('pt-BR')}`);

// Modelo do time de finanças ({ v, rows }, contratos/07-modelo-de-financas.md): o arquivo que a planilha de finanças
// baixa, com linhas do modelo (T…), algumas vazias, e linhas novas (N…). Cenário fictício: área de Pessoas e Cultura.
const mes = (v, dez = v) => [v, v, v, v, v, v, v, v, v, v, v, dez];
const FIN = [
 ['T1', 'Luís Prado', 'Consultorias', 'Experiência do colaborador', 'Agência Aurora', mes(30000, 60000), 'Prioridade 1', 'Clima', 'Pesquisa de clima e plano de ação', false],
 ['T2', 'Luís Prado', 'Consultorias', 'Experiência do colaborador', 'Estúdio Norte', mes(12000), 'Prioridade 2', 'Eventos', 'Festa de fim de ano e integração', false],
 ['T3', 'Sofia Mendes', 'Consultorias', 'Comunicação interna', 'Fornecedor Ômega', mes(8000), 'Comprometido', 'Canais', 'Contrato da intranet (vigente até 2028)', false],
 ['T4', 'Sofia Mendes', 'Consultorias', 'Comunicação interna', '', mes(null), '', '', '', false],
 ['T5', 'Sofia Mendes', 'Treinamento', 'Desenvolvimento de líderes', 'Escola Atlas', [0, 0, 45000, 45000, 0, 0, 45000, 45000, 0, 0, 0, 0], 'Prioridade 1', 'Liderança', 'Programa de líderes de primeira viagem', false],
 ['T6', 'Rui Teles', 'Treinamento', 'Trilhas técnicas', 'Plataforma Saber', mes(15000), 'Comprometido', 'Plataforma', 'Licenças da plataforma de cursos', false],
 ['T7', 'Rui Teles', 'Treinamento', 'Trilhas técnicas', '', mes(null), '', '', '', false],
 ['T8', 'Rui Teles', 'Treinamento', 'Idiomas', 'Instituto Ponte', mes(9000), 'Prioridade 3', 'Idiomas', 'Bolsas de inglês', false],
 ['T9', '', '', '', '', mes(null), '', '', '', false],
 ['N1702001', 'Luís Prado', 'Consultorias', 'Experiência do colaborador', 'Consultoria Vértice', [0, 0, 0, 0, 0, 80000, 0, 0, 0, 0, 0, 80000], 'Prioridade 2', 'Benefícios', 'Revisão da política de benefícios', true],
 ['N1702002', 'Rui Teles', 'Treinamento', 'Trilhas técnicas', 'Escola Atlas', mes(6000), '', 'Dados', 'Formação em dados para o RH', true]];
const fin = { v: 1, rows: FIN.map(([id, resp, grupo, classe, forn, m, tipo, tema, desc, novo]) => ({ id, lider: 'Paula Ramos', resp, grupo, classe, forn, m, tipo, tema, desc, novo, ...(/^T/.test(id) ? { _id: id } : {}) })) };
fs.mkdirSync(path.join(AQUI, 'modelo-financas'), { recursive: true });
fs.writeFileSync(path.join(AQUI, 'modelo-financas', 'pessoas-e-cultura.json'), `{"v":1,"rows":[\n${fin.rows.map(r => JSON.stringify(r)).join(',\n')}\n]}\n`);
