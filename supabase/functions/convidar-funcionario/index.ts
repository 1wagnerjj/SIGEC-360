import { createClient } from 'npm:@supabase/supabase-js@2.49.4';
Deno.serve(async req=>{
 const origin=Deno.env.get('SIGEC_APP_ORIGIN')||'http://localhost:5173';
 const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'authorization, x-client-info, apikey, content-type','Access-Control-Allow-Methods':'POST, OPTIONS','Content-Type':'application/json','Vary':'Origin'};
 const out=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers});
 if(req.method==='OPTIONS')return new Response(null,{headers});
 if(req.method!=='POST')return out({error:'Método inválido'},405);
 try{
 const auth=req.headers.get('Authorization');if(!auth?.startsWith('Bearer '))return out({error:'Não autenticado'},401);
 const url=Deno.env.get('SUPABASE_URL')!,anon=Deno.env.get('SUPABASE_ANON_KEY')!;
 const user=createClient(url,anon,{global:{headers:{Authorization:auth}},auth:{persistSession:false}});
 const {data:u,error:ue}=await user.auth.getUser();if(ue||!u.user)return out({error:'Não autenticado'},401);
 const {email,nome,empresa_id,perfil_acesso}=await req.json();
 if(typeof email!=='string'||!email.includes('@')||typeof nome!=='string'||!nome.trim()||!['administrador','gerente','financeiro','comercial','operador','cliente'].includes(perfil_acesso))return out({error:'Dados inválidos'},400);
 const {data:allowed,error:ae}=await user.rpc('sigec_autorizar_convite',{p_empresa_id:empresa_id});if(ae||!allowed)return out({error:'Acesso negado'},403);
 const admin=createClient(url,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,{auth:{persistSession:false}});
 const {data,error}=await admin.auth.admin.inviteUserByEmail(email,{redirectTo:origin});if(error||!data.user)return out({error:'Convite não criado; confira se o usuário já existe e o serviço de e-mail.'},400);
 const {error:ve}=await user.rpc('sigec_vincular_convidado',{p_usuario_id:data.user.id,p_empresa_id:empresa_id,p_nome:nome,p_perfil:perfil_acesso});
 if(ve)return out({error:'Convite enviado, mas vínculo falhou. Administrador deve regularizar o perfil e vínculo no Supabase; não repita o convite.'},409);
 return out({ok:true});
 }catch{return out({error:'Falha no processamento'},500)}
});
