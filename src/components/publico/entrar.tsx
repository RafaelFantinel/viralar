"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { ErroEmailNaoConfirmado } from "@/application/erros";
import { entrarEsquema } from "@/application/esquemas";
import { Button } from "@/components/ui/button";
import { EntradaSenha } from "@/components/comum/entrada-senha";
import { Campo, ENTRADA, focarPrimeiroErro } from "@/components/comum/formulario";
import { useAcao } from "@/components/dados/provedor-dados";
import type { Organizacao } from "@/domain/tipos";
import { destinoDaUrl } from "./destino";

type DadosEntrar = z.output<typeof entrarEsquema>;

export const descreverTipo = (org: Pick<Organizacao, "tipo">) => (org.tipo === "ong" ? "ONG" : "Protetor independente");

const semAssinatura = () => () => {};
const linkVencido = () => new URLSearchParams(window.location.search).get("aviso") === "link-vencido";

/**
 * O proxy e a rota dos links mandam ?aviso=link-vencido quando o link não vale mais. No servidor e na hidratação
 * não há endereço para ler, e o aviso só aparece depois, sem divergir do HTML.
 */
function AvisoLinkVencido() {
  const vencido = useSyncExternalStore(semAssinatura, linkVencido, () => false);
  if (!vencido) return null;
  return (
    <div role="status" className="grid gap-1 rounded-raio border border-linha bg-fundo p-4 text-sm">
      <strong>Este link não vale mais.</strong>
      <span className="text-tinta-2">Ele venceu ou já foi usado. Para confirmar o e-mail, entre com e-mail e senha e peça outro link. Para trocar a senha, <Link href="/entrar/recuperar">peça um link novo</Link>.</span>
    </div>
  );
}

/** Aparece quando a senha confere mas o e-mail ainda não foi confirmado. */
function ReenviarLink({ email }: { email: string }) {
  const agir = useAcao();
  return (
    <Button type="button" className="w-full" onClick={() => agir((r) => r.sessao.reenviarConfirmacao(email), "Enviamos um novo link. Confira também a caixa de spam.")}>
      Reenviar link de confirmação
    </Button>
  );
}

function FormularioEmail() {
  const agir = useAcao();
  const router = useRouter();
  const [faltaConfirmar, setFaltaConfirmar] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<DadosEntrar>({
    resolver: zodResolver(entrarEsquema), defaultValues: { email: "", senha: "" }, shouldFocusError: false,
  });
  const aoValidar = async ({ email, senha }: DadosEntrar) => {
    setFaltaConfirmar(null);
    const entrou = await agir(async (r) => {
      try {
        await r.sessao.entrarComEmail(email, senha);
      } catch (erro) {
        if (erro instanceof ErroEmailNaoConfirmado) setFaltaConfirmar(email);
        throw erro;
      }
    });
    if (entrou.ok) router.push(destinoDaUrl());
  };
  return (
    <form noValidate className="grid gap-4" onSubmit={(e) => { const f = e.currentTarget; return handleSubmit(aoValidar, () => focarPrimeiroErro(f))(e); }}>
      <h2 className="text-[1.0625rem]">E-mail e senha</h2>
      <Campo rotulo="E-mail" erro={errors.email}>
        {(c) => <input {...c} type="email" className={ENTRADA} autoComplete="username" {...register("email")} />}
      </Campo>
      <Campo rotulo="Senha" erro={errors.senha}>
        {(c) => <EntradaSenha {...c} autoComplete="current-password" {...register("senha")} />}
      </Campo>
      <Button type="submit" variant="primario" className="w-full" disabled={isSubmitting}>Entrar</Button>
      {faltaConfirmar && <ReenviarLink email={faltaConfirmar} />}
      <p className="text-sm"><Link href="/entrar/recuperar">Esqueci a senha</Link></p>
    </form>
  );
}

export function Entrar() {
  return (
    <div className="grid min-h-[calc(100dvh-4.3rem)] grid-cols-2 max-lg:grid-cols-1">
      <div className="mx-auto my-12 grid w-[min(27rem,100%-3rem)] content-center gap-7">
        <div>
          <h1>Entrar no seu ambiente</h1>
          <p className="mt-2 text-tinta-2">Para ONGs e protetores que fazem parte da rede.</p>
        </div>
        <AvisoLinkVencido />
        <FormularioEmail />
        <p>Ainda não participa? <Link href="/cadastro">Crie o ambiente da sua organização</Link></p>
      </div>
      <Image src="/animais/65.jpg" alt="Caramelo, cão sem raça definida, olhando para a câmera" width={800} height={800} sizes="50vw" className="size-full object-cover max-lg:hidden" />
    </div>
  );
}
