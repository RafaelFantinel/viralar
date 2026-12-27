"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { Building2, MailCheck, User } from "lucide-react";
import { cadastroEsquema } from "@/application/esquemas";
import { Button } from "@/components/ui/button";
import { ICONE, IconeNivel } from "@/components/comum/exibicao";
import { Campo, ENTRADA, focarPrimeiroErro, GRADE_CAMPOS, GrupoCampos, LARGO, OPCAO_CARTAO } from "@/components/comum/formulario";
import { useAcao, useModo } from "@/components/dados/provedor-dados";
import { NIVEIS } from "@/domain/rotulos";
import type { Nivel } from "@/domain/tipos";

type EntradaOrganizacao = z.input<typeof cadastroEsquema>;
type DadosOrganizacao = z.output<typeof cadastroEsquema>;

const TIPOS = [
  ["ong", "ONG ou abrigo", "Tem equipe ou sede", Building2],
  ["protetor", "Protetor independente", "Resgata por conta própria", User],
] as const;

const SECAO = "grid gap-4.5";

/** Modo real: a conta só abre depois do link. A mesma tela aparece se o e-mail já tinha conta. */
function LinkEnviado({ email }: { email: string }) {
  return (
    <div className="limite grid max-w-[36rem] justify-items-start gap-4 pt-12 pb-20" role="status">
      <MailCheck className="size-9 text-tinta-2" aria-hidden />
      <h1 className="text-[2rem] tracking-[-0.02em]">Confirme o seu e-mail</h1>
      <p className="text-tinta-2">Se <strong className="text-tinta">{email}</strong> puder receber um cadastro, enviamos um link para lá. Abra o link para ativar o ambiente.</p>
      <p className="text-sm text-tinta-2">Não chegou? Confira a caixa de spam. Na tela <Link href="/entrar">Entrar</Link>, dá para pedir outro link.</p>
    </div>
  );
}

export function Cadastro() {
  const agir = useAcao();
  const router = useRouter();
  const real = useModo() === "real";
  const [enviadoPara, setEnviadoPara] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<EntradaOrganizacao, unknown, DadosOrganizacao>({
    resolver: zodResolver(cadastroEsquema),
    defaultValues: { tipo: "ong", nome: "", responsavel: "", cidade: "", uf: "", telefone: "", email: "", senha: "", confirmacao: "", nivelPadrao: "vitrine" },
    shouldFocusError: false,
  });
  const aoValidar = async (campos: DadosOrganizacao) => {
    const feito = await agir((r) => r.sessao.cadastrarOrganizacao(campos));
    if (!feito.ok) return;
    if (feito.resultado.confirmarEmail) setEnviadoPara(campos.email);
    else router.push("/painel");
  };

  if (enviadoPara) return <LinkEnviado email={enviadoPara} />;

  return (
    <div className="limite max-w-[46rem] pt-6 pb-20">
      <form
        noValidate
        onSubmit={(e) => { const f = e.currentTarget; return handleSubmit(aoValidar, () => focarPrimeiroErro(f))(e); }}
        className="grid justify-items-start gap-10 *:w-full"
      >
        <header>
          <h1 className="text-[2.25rem] tracking-[-0.025em]">Criar o ambiente da sua organização</h1>
          <p className="mt-2 max-w-[60ch] text-tinta-2">Seus animais, lares e interessados ficam separados dos das outras. Você decide o que vai para a rede.</p>
          <p className="mt-2 max-w-[60ch] text-tinta-2">Nome, cidade e texto de apresentação aparecem na vitrine. Responsável, e-mail e WhatsApp, não. Veja o <Link href="/privacidade">aviso de privacidade</Link>.</p>
        </header>
        <section className={SECAO}>
          <h2>Quem resgata</h2>
          <GrupoCampos legenda="Tipo de conta" erro={errors.tipo}>
            <div className="grid grid-cols-2 gap-3 max-md:grid-cols-1">
              {TIPOS.map(([valor, titulo, texto, Icone]) => (
                <label key={valor} className={OPCAO_CARTAO}>
                  <input type="radio" value={valor} {...register("tipo")} />
                  <Icone className={`${ICONE} mt-[0.15em] text-tinta-2`} aria-hidden />
                  <span><strong>{titulo}</strong><small className="block text-sm leading-[1.35] text-tinta-2">{texto}</small></span>
                </label>
              ))}
            </div>
          </GrupoCampos>
          <div className={GRADE_CAMPOS}>
            <Campo rotulo="Nome que aparece na vitrine" erro={errors.nome} className={LARGO}>
              {(c) => <input {...c} className={ENTRADA} maxLength={80} {...register("nome")} />}
            </Campo>
            <Campo rotulo="Pessoa responsável" erro={errors.responsavel} className={LARGO}>
              {(c) => <input {...c} className={ENTRADA} autoComplete="name" maxLength={120} {...register("responsavel")} />}
            </Campo>
            <Campo rotulo="Cidade" erro={errors.cidade}>
              {(c) => <input {...c} className={ENTRADA} autoComplete="address-level2" maxLength={80} {...register("cidade")} />}
            </Campo>
            <Campo rotulo="Estado (sigla)" erro={errors.uf}>
              {(c) => <input {...c} className={ENTRADA} autoComplete="address-level1" maxLength={2} {...register("uf")} />}
            </Campo>
            <Campo rotulo="WhatsApp" erro={errors.telefone}>
              {(c) => <input {...c} type="tel" className={ENTRADA} autoComplete="tel" maxLength={20} {...register("telefone")} />}
            </Campo>
            <Campo rotulo="E-mail de acesso" erro={errors.email}>
              {(c) => <input {...c} type="email" className={ENTRADA} autoComplete="email" maxLength={160} {...register("email")} />}
            </Campo>
            <Campo rotulo="Senha" erro={errors.senha} dica="Pelo menos 8 caracteres.">
              {(c) => <input {...c} type="password" className={ENTRADA} autoComplete="new-password" maxLength={72} {...register("senha")} />}
            </Campo>
            <Campo rotulo="Repita a senha" erro={errors.confirmacao}>
              {(c) => <input {...c} type="password" className={ENTRADA} autoComplete="new-password" maxLength={72} {...register("confirmacao")} />}
            </Campo>
          </div>
        </section>
        <section className={SECAO}>
          <h2>Compartilhamento padrão</h2>
          <p className="text-tinta-2">Vale para novos cadastros. Dá para mudar em cada animal quando quiser.</p>
          <GrupoCampos legenda="Compartilhamento padrão" legendaOculta erro={errors.nivelPadrao}>
            <div className="grid grid-cols-3 gap-3 max-md:grid-cols-1">
              {(Object.entries(NIVEIS) as [Nivel, (typeof NIVEIS)[Nivel]][]).map(([valor, n]) => (
                <label key={valor} className={OPCAO_CARTAO}>
                  <input type="radio" value={valor} {...register("nivelPadrao")} />
                  <IconeNivel nivel={valor} className={`${ICONE} mt-[0.15em] text-tinta-2`} />
                  <span><strong>{n.rotulo}</strong><small className="block text-sm leading-[1.35] text-tinta-2">{n.resumo}</small></span>
                </label>
              ))}
            </div>
          </GrupoCampos>
        </section>
        <Button type="submit" variant="primario" disabled={isSubmitting} className="min-h-13 w-auto! px-7">Criar ambiente</Button>
        <p className="text-sm text-tinta-2">{!real && "Demonstração: os dados ficam só neste navegador. Não use dados reais. "}Já tem conta? <Link href="/entrar">Entrar</Link></p>
      </form>
    </div>
  );
}
