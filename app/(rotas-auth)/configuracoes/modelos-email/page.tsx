import { auth } from "@/lib/auth";
import { podeAdministrarSistema } from "@/lib/permissoes";
import { ModelosEmailContent } from "./_components/modelos-email-content";

export default async function ModelosEmailPage() {
  const session = await auth();
  const permissao = (session as { usuario?: { permissao?: string } })?.usuario?.permissao ?? "";

  if (!podeAdministrarSistema(permissao)) {
    return (
      <div className="w-full px-0 md:px-8 pb-20 md:pb-14 md:container mx-auto">
        <h1 className="text-xl md:text-2xl font-bold">Acesso não permitido</h1>
        <p className="text-sm text-muted-foreground mt-2">
          Somente administradores podem gerenciar os modelos de e-mail.
        </p>
      </div>
    );
  }

  return <ModelosEmailContent />;
}
