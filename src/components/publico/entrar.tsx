"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { ArrowRight } from "lucide-react";
import { ErroEmailNaoConfirmado } from "@/application/erros";
import { entrarEsquema } from "@/application/esquemas";
import { Button } from "@/components/ui/button";
import { Carregando, SeloOrg } from "@/components/comum/exibicao";
import { Campo, ENTRADA, focarPrimeiroErro } from "@/components/comum/formulario";
import { useAcao, useConsulta, useModo } from "@/components/dados/provedor-dados";
import type { Organizacao } from "@/domain/tipos";
import { destinoDaUrl } from "./destino";

type DadosEntrar = z.output<typeof entrarEsquema>;

export const descreverTipo = (org: Pick<Organizacao, "tipo">) => (org.tipo === "ong" ? "ONG" : "Protetor independente");

function ContasDemo() {
  const contas = useConsulta((r) => r.sessao.contasDemo());
  const agir = useAcao();
  const router = useRouter();
  const entrar = async (id: string) => { if ((await agir((r) => r.sessao.entrar(id))).ok) router.push(destinoDaUrl()); };
  return (
    <section aria-labelledby="demo-titulo">
      <h2 id="demo-titulo" className="text-[1.0625rem]">Contas de demonstração</h2>
      <p className="text-sm text-tinta-2">Entre em mais de uma para ver que cada ambiente mostra só os próprios dados.</p>
      {contas.carregando && <Carregando />}
      {contas.dados && (
        <ul className="mt-3 overflow-hidden rounded-raio-g border border-linha [&>li+li]:border-t [&>li+li]:border-linha">
          {contas.dados.map((org) => (
            <li key={org.id}>
              <button type="button" onClick={() => entrar(org.id)} className="flex w-full items-center gap-3.5 px-4 py-3 text-left hover:bg-fundo focus-visible:-outline-offset-3">
                <SeloOrg org={org} />
                <span><strong>{org.nome}</strong><small className="block text-sm text-tinta-2">{descreverTipo(org)}, {org.cidade}</small></span>
                <ArrowRight className="ml-auto size-[1.125em] text-tinta-3" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** O proxy e a rota dos links mandam ?aviso=link-vencido quando o link não vale mais. */
function AvisoLinkVencido() {
  const [vencido] = useState(() => new URLSearchParams(window.location.search).get("aviso") === "link-vencido");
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

function FormularioEmail({ real }: { real: boolean }) {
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
      <h2 className="text-[1.0625rem]">{real ? "E-mail e senha" : "Ou use seu e-mail"}</h2>
      <Campo rotulo="E-mail" erro={errors.email}>
        {(c) => <input {...c} type="email" className={ENTRADA} autoComplete="username" {...register("email")} />}
      </Campo>
      <Campo rotulo="Senha" erro={errors.senha} dica={real ? undefined : "Nesta demonstração a senha não é conferida nem guardada. Não use uma senha real."}>
        {(c) => <input {...c} type="password" className={ENTRADA} autoComplete="current-password" {...register("senha")} />}
      </Campo>
      <Button type="submit" variant="primario" className="w-full" disabled={isSubmitting}>Entrar</Button>
      {faltaConfirmar && <ReenviarLink email={faltaConfirmar} />}
      {real && <p className="text-sm"><Link href="/entrar/recuperar">Esqueci a senha</Link></p>}
    </form>
  );
}

export function Entrar() {
  const modo = useModo();
  // Até o repositório existir, não dá para saber o modo; nada de contas de demonstração por engano.
  if (!modo) return <div className="limite py-12"><Carregando /></div>;
  const real = modo === "real";
  return (
    <div className="grid min-h-[calc(100dvh-4.3rem)] grid-cols-2 max-lg:grid-cols-1">
      <div className="mx-auto my-12 grid w-[min(27rem,100%-3rem)] content-center gap-7">
        <div>
          <h1>Entrar no seu ambiente</h1>
          <p className="mt-2 text-tinta-2">Para ONGs e protetores que fazem parte da rede.</p>
        </div>
        {real && <AvisoLinkVencido />}
        {!real && <ContasDemo />}
        <FormularioEmail real={real} />
        <p>Ainda não participa? <Link href="/cadastro">Crie o ambiente da sua organização</Link></p>
      </div>
      <Image src="/animais/65.jpg" alt="Caramelo, cão sem raça definida, olhando para a câmera" width={800} height={800} sizes="50vw" className="size-full object-cover max-lg:hidden" />
    </div>
  );
}
