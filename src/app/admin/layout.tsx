import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// A área administrativa depende da sessão e deve ser renderizada por requisição.
export const instant = false;

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: perfil } = await supabase
    .from("perfis")
    .select("is_admin")
    .eq("id", user.id)
    .single();

  if (!perfil?.is_admin) {
    redirect("/");
  }

  return <>{children}</>;
}
