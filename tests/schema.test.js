import test from 'node:test';import assert from 'node:assert/strict';import {schemas,payload,balance} from '../src/schema.js';
test('valor positivo obrigatório',()=>assert.throws(()=>payload(schemas.faturas,{empresa_id:'a',contrato_id:'b',competencia:'2026-12-01',vencimento:'2026-12-10',valor:'0'})));
test('plano gratuito permitido',()=>assert.equal(payload(schemas.planos,{codigo:'A',nome:'A',valor_mensal:'0',ativo:true}).valor_mensal,0));
test('JSON inválido rejeitado',()=>assert.throws(()=>payload(schemas.configuracoes_empresa,{empresa_id:'a',preferencias:'[]'})));
test('saldo ignora estorno e cancelamento',()=>assert.deepEqual(balance([{id:'a',valor:100},{id:'b',valor:20,cancelada:true}],[{fatura_id:'a',valor:30},{fatura_id:'a',valor:10,estornado:true}]).map(x=>x.saldo),[70]));
test('auditoria somente leitura',()=>assert.equal(schemas.auditoria.length,0));
