import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ user: null, perfil: null });
    }

    const { data: perfil } = await supabase
      .from("perfis")
      .select("id, nome, email, plano, plano_expira_em, is_admin")
      .eq("id", user.id)
      .maybeSingle();

    return NextResponse.json({
      user: { id: user.id, email: user.email },
      perfil: perfil ?? null,
    });
  } catch {
    return NextResponse.json({ user: null, perfil: null });
  }
}
