import { supabase } from '../config/supabase.js';

export class RelatorioModel {
  static async buscarPorIdoso(idosoId) {
    const { data, error } = await supabase
      .from('relatorios')
      .select('*')
      .eq('idoso_id', idosoId)
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return data;
  }

  static async criar(relatorio) {
    const { data, error } = await supabase
      .from('relatorios')
      .insert([relatorio])
      .select();

    if (error) throw new Error(error.message);
    return data;
  }

  static async atualizar(id, relatorio) {
    const { data, error } = await supabase
      .from('relatorios')
      .update(relatorio)
      .eq('id', id)
      .select();

    if (error) throw new Error(error.message);
    if (!data || data.length === 0) {
      throw new Error('Nenhum registro foi alterado. Verifique as permissões de UPDATE (RLS) da tabela relatorios no Supabase.');
    }
    return data;
  }

  static async remover(id) {
    const { data, error } = await supabase
      .from('relatorios')
      .delete()
      .eq('id', id)
      .select();

    if (error) throw new Error(error.message);
    if (!data || data.length === 0) {
      throw new Error('Nenhum registro foi removido. Verifique as permissões de DELETE (RLS) da tabela relatorios no Supabase.');
    }
    return data;
  }
}
