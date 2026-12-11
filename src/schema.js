const f=(name,type='text',required=false,options=[])=>({name,type,required,options});
const r=(name)=>f(name,'ref',true); const b=(name)=>f(name,'bool'); const t=(name)=>f(name,'text',true); const n=(name)=>f(name,'number',true); const d=(name,required=true)=>f(name,'date',required);
export const schemas={
 empresas:[t('razao_social'),t('nome_fantasia'),f('cnpj'),f('segmento'),f('email','email'),f('telefone'),f('endereco'),f('cidade'),f('estado'),f('cep'),b('ativo')],
 perfis:[t('nome'),f('telefone'),b('ativo')],
 empresa_usuarios:[r('empresa_id'),r('usuario_id'),f('perfil_acesso','select',true,['administrador','gerente','financeiro','comercial','operador','cliente']),b('ativo')],
 clientes:[r('empresa_id'),t('nome'),f('tipo_pessoa','select',true,['PF','PJ']),f('cpf_cnpj'),f('email','email'),f('telefone'),b('ativo')],
 modulos:[t('codigo'),t('nome'),f('descricao'),b('ativo')],
 empresa_modulos:[r('empresa_id'),r('modulo_id'),b('habilitado')],
 planos:[t('codigo'),t('nome'),n('valor_mensal'),b('ativo')],
 plano_modulos:[r('plano_id'),r('modulo_id')],
 contratos:[r('empresa_id'),r('plano_id'),t('numero'),d('inicio'),d('fim',false),n('valor_mensal'),f('status','select',true,['rascunho','ativo','suspenso','encerrado'])],
 licencas:[r('empresa_id'),r('contrato_id'),r('modulo_id'),d('inicio'),d('fim',false),b('ativo')],
 faturas:[r('empresa_id'),r('contrato_id'),d('competencia'),d('vencimento'),n('valor'),b('cancelada')],
 pagamentos:[r('empresa_id'),r('fatura_id'),n('valor'),t('referencia'),b('estornado')],
 configuracoes_empresa:[r('empresa_id'),f('preferencias','json',true)], auditoria:[]
};
export const refs={empresa_id:'empresas',usuario_id:'perfis',modulo_id:'modulos',plano_id:'planos',contrato_id:'contratos',fatura_id:'faturas'};
export const labels={empresas:'Empresas',perfis:'Funcionários',empresa_usuarios:'Vínculos e permissões',clientes:'Clientes',modulos:'Módulos',empresa_modulos:'Módulos por empresa',planos:'Planos',plano_modulos:'Composição dos planos',contratos:'Contratos',licencas:'Licenças',faturas:'Faturas',pagamentos:'Pagamentos',configuracoes_empresa:'Configurações',auditoria:'Auditoria'};
export function payload(fields,values){return Object.fromEntries(fields.map(x=>{let v=values[x.name];if(x.type==='bool')return [x.name,!!v];if(v===''||v==null){if(x.required)throw Error('Preencha '+x.name);return [x.name,null]}if(x.type==='number'){v=Number(v);if(!Number.isFinite(v)||v<0||(['valor'].includes(x.name)&&v===0))throw Error('Valor inválido')}if(x.type==='json'){v=JSON.parse(v);if(!v||Array.isArray(v)||typeof v!=='object')throw Error('JSON deve ser objeto')}return [x.name,v]}))}
export function balance(faturas,pagamentos){return faturas.filter(f=>!f.cancelada).map(f=>({...f,saldo:(Math.round(Number(f.valor)*100)-pagamentos.filter(p=>p.fatura_id===f.id&&!p.estornado).reduce((s,p)=>s+Math.round(Number(p.valor)*100),0))/100}))}
