import { createClient } from "@/lib/supabase/server";

export async function verificarAcessoAdmin(): Promise<{
  autorizado: boolean;
  userId: string | null;
  motivo?: string;
}> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const { data: perfil } = await supabase
        .from("perfis")
        .select("is_admin")
        .eq("id", user.id)
        .single<{ is_admin: boolean }>();

      if (perfil?.is_admin) {
        return { autorizado: true, userId: user.id };
      }

      return {
        autorizado: false,
        userId: user.id,
        motivo: "Usuário autenticado não possui permissão de administrador (is_admin).",
      };
    }

    // Em desenvolvimento local (antes de conectar a tela de login), permite testar o importador
    if (process.env.NODE_ENV === "development") {
      return { autorizado: true, userId: null };
    }

    return {
      autorizado: false,
      userId: null,
      motivo: "Autenticação administrativa obrigatória.",
    };
  } catch {
    if (process.env.NODE_ENV === "development") {
      return { autorizado: true, userId: null };
    }
    return {
      autorizado: false,
      userId: null,
      motivo: "Falha ao validar sessão administrativa.",
    };
  }
}
