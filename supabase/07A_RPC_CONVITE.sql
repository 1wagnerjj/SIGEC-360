-- Adicional, sem alterar tabelas existentes. Executar como postgres.
BEGIN;
CREATE FUNCTION public.sigec_autorizar_convite(p_empresa_id uuid) RETURNS boolean LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $$ SELECT sigec_privado.eh_superadministrador() AND EXISTS(SELECT 1 FROM public.empresas WHERE id=p_empresa_id AND ativo) $$;
REVOKE ALL ON FUNCTION public.sigec_autorizar_convite(uuid) FROM PUBLIC, anon, service_role;
GRANT EXECUTE ON FUNCTION public.sigec_autorizar_convite(uuid) TO authenticated;
CREATE FUNCTION public.sigec_vincular_convidado(p_usuario_id uuid,p_empresa_id uuid,p_nome text,p_perfil text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
 IF NOT public.sigec_autorizar_convite(p_empresa_id) THEN RAISE EXCEPTION 'Acesso negado'; END IF;
 IF p_nome IS NULL OR length(trim(p_nome))=0 THEN RAISE EXCEPTION 'Nome obrigatório'; END IF;
 INSERT INTO public.perfis(id,nome) VALUES(p_usuario_id,p_nome) ON CONFLICT(id) DO NOTHING;
 INSERT INTO public.empresa_usuarios(empresa_id,usuario_id,perfil_acesso) VALUES(p_empresa_id,p_usuario_id,p_perfil);
END $$;
REVOKE ALL ON FUNCTION public.sigec_vincular_convidado(uuid,uuid,text,text) FROM PUBLIC, anon, service_role;
GRANT EXECUTE ON FUNCTION public.sigec_vincular_convidado(uuid,uuid,text,text) TO authenticated;
COMMIT;
