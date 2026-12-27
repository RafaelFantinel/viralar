"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { emailEsquema, novaSenhaEsquema } from "@/application/esquemas";
import { Button } from "@/components/ui/button";
import { Carregando } from "@/components/comum/exibicao";
import { Campo, ENTRADA, focarPrimeiroErro } from "@/components/comum/formulario";
import { useAcao, useModo } from "@/components/dados/provedor-dados";

type DadosEmail = z.output<typeof emailEsquema>;
type DadosNovaSenha = z.output<typeof novaSenhaEsquema>;

function Moldura({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <div className="mx-auto my-12 grid w-[min(27rem,100%-3rem)] gap-5">
      <h1>{titulo}</h1>
      {children}
    </div>
  );
}

/** Na demonstração não existe senha de verdade: as telas só explicam isso. */
function SemSenhaNaDemonstracao({ titulo }: { titulo: string }) {
  return (
    <Moldura titulo={titulo}>
      <p className="text-tinta-2">Na demonstração a senha não é conferida. Entre com uma das contas de demonstração.</p>
      <p><Link href="/entrar">Voltar para Entrar</Link></p>
    </Moldura>
  );
}

function FormularioRecuperar({ aoEnviar }: { aoEnviar: (email: string) => void }) {
  const agir = useAcao();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<DadosEmail>({
    resolver: zodResolver(emailEsquema), defaultValues: { email: "" }, shouldFocusError: false,
  });
  const aoValidar = async ({ email }: DadosEmail) => { if ((await agir((r) => r.sessao.recuperarSenha(email))).ok) aoEnviar(email); };
  return (
    <form noValidate className="grid gap-4" onSubmit={(e) => { const f = e.currentTarget; return handleSubmit(aoValidar, () => focarPrimeiroErro(f))(e); }}>
      <p className="text-tinta-2">Informe o e-mail de acesso. Se houver conta, enviamos um link para criar uma senha nova.</p>
      <Campo rotulo="E-mail" erro={errors.email}>
        {(c) => <input {...c} type="email" className={ENTRADA} autoComplete="username" {...register("email")} />}
      </Campo>
      <Button type="submit" variant="primario" className="w-full" disabled={isSubmitting}>Enviar link</Button>
      <p className="text-sm"><Link href="/entrar">Voltar para Entrar</Link></p>
    </form>
  );
}

export function RecuperarSenha() {
  const modo = useModo();
  const [enviadoPara, setEnviadoPara] = useState<string | null>(null);
  if (!modo) return <div className="limite py-12"><Carregando /></div>;
  if (modo === "demonstracao") return <SemSenhaNaDemonstracao titulo="Esqueci a senha" />;
  return (
    <Moldura titulo="Esqueci a senha">
      {enviadoPara ? (
        // Mesma resposta exista ou não a conta, para não revelar quais e-mails estão cadastrados.
        <div className="grid gap-3" role="status">
          <p>Se <strong>{enviadoPara}</strong> tiver conta, enviamos um link para lá. Ele vale por pouco tempo.</p>
          <p className="text-sm text-tinta-2">Não chegou? Confira a caixa de spam ou peça de novo daqui a alguns minutos.</p>
          <p className="text-sm"><Link href="/entrar">Voltar para Entrar</Link></p>
        </div>
      ) : <FormularioRecuperar aoEnviar={setEnviadoPara} />}
    </Moldura>
  );
}

function FormularioNovaSenha() {
  const agir = useAcao();
  const router = useRouter();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<DadosNovaSenha>({
    resolver: zodResolver(novaSenhaEsquema), defaultValues: { senha: "", confirmacao: "" }, shouldFocusError: false,
  });
  const aoValidar = async ({ senha }: DadosNovaSenha) => {
    if ((await agir((r) => r.sessao.redefinirSenha(senha), "Senha alterada.")).ok) router.push("/painel");
  };
  return (
    <form noValidate className="grid gap-4" onSubmit={(e) => { const f = e.currentTarget; return handleSubmit(aoValidar, () => focarPrimeiroErro(f))(e); }}>
      <Campo rotulo="Senha nova" erro={errors.senha} dica="Pelo menos 8 caracteres.">
        {(c) => <input {...c} type="password" className={ENTRADA} autoComplete="new-password" {...register("senha")} />}
      </Campo>
      <Campo rotulo="Repita a senha" erro={errors.confirmacao}>
        {(c) => <input {...c} type="password" className={ENTRADA} autoComplete="new-password" {...register("confirmacao")} />}
      </Campo>
      <Button type="submit" variant="primario" className="w-full" disabled={isSubmitting}>Salvar senha</Button>
    </form>
  );
}

export function NovaSenha() {
  const modo = useModo();
  if (!modo) return <div className="limite py-12"><Carregando /></div>;
  if (modo === "demonstracao") return <SemSenhaNaDemonstracao titulo="Nova senha" />;
  return <Moldura titulo="Nova senha"><FormularioNovaSenha /></Moldura>;
}
