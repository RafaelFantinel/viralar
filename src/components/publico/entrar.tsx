"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { ArrowRight } from "lucide-react";
import { entrarEsquema } from "@/application/esquemas";
import { Button } from "@/components/ui/button";
import { Carregando, SeloOrg } from "@/components/comum/exibicao";
import { Campo, ENTRADA, focarPrimeiroErro } from "@/components/comum/formulario";
import { useAcao, useConsulta } from "@/components/dados/provedor-dados";
import type { Organizacao } from "@/domain/tipos";

type DadosEntrar = z.output<typeof entrarEsquema>;

export const descreverTipo = (org: Pick<Organizacao, "tipo">) => (org.tipo === "ong" ? "ONG" : "Protetor independente");

function ContasDemo() {
  const contas = useConsulta((r) => r.sessao.contasDemo());
  const agir = useAcao();
  const router = useRouter();
  const entrar = async (id: string) => { if ((await agir((r) => r.sessao.entrar(id))).ok) router.push("/painel"); };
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

function FormularioEmail() {
  const agir = useAcao();
  const router = useRouter();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<DadosEntrar>({
    resolver: zodResolver(entrarEsquema), defaultValues: { email: "", senha: "" }, shouldFocusError: false,
  });
  const aoValidar = async ({ email }: DadosEntrar) => { if ((await agir((r) => r.sessao.entrarComEmail(email))).ok) router.push("/painel"); };
  return (
    <form noValidate className="grid gap-4" onSubmit={(e) => { const f = e.currentTarget; return handleSubmit(aoValidar, () => focarPrimeiroErro(f))(e); }}>
      <h2 className="text-[1.0625rem]">Ou use seu e-mail</h2>
      <Campo rotulo="E-mail" erro={errors.email}>
        {(c) => <input {...c} type="email" className={ENTRADA} autoComplete="username" {...register("email")} />}
      </Campo>
      <Campo rotulo="Senha" erro={errors.senha} dica="Nesta demonstração a senha não é conferida nem guardada. Não use uma senha real.">
        {(c) => <input {...c} type="password" className={ENTRADA} autoComplete="current-password" {...register("senha")} />}
      </Campo>
      <Button type="submit" variant="primario" className="w-full" disabled={isSubmitting}>Entrar</Button>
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
        <ContasDemo />
        <FormularioEmail />
        <p>Ainda não participa? <Link href="/cadastro">Crie o ambiente da sua organização</Link></p>
      </div>
      <Image src="/animais/65.jpg" alt="Caramelo, cão sem raça definida, olhando para a câmera" width={800} height={800} sizes="50vw" className="size-full object-cover max-lg:hidden" />
    </div>
  );
}
