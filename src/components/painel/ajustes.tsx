"use client";

import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { Bell, Mail, MessageCircle, type LucideIcon } from "lucide-react";
import { ajustesEsquema } from "@/application/esquemas";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ICONE, IconeNivel } from "@/components/comum/exibicao";
import { Dialogo, useAberto } from "@/components/comum/dialogo";
import { AREA, Campo, ENTRADA, focarPrimeiroErro, GRADE_CAMPOS, LARGO, OPCAO_NIVEL } from "@/components/comum/formulario";
import { useAcao, useModo } from "@/components/dados/provedor-dados";
import { NIVEIS } from "@/domain/rotulos";
import type { Nivel, Organizacao } from "@/domain/tipos";
import { BLOCO, Cabecalho, ComOrg, TITULO_BLOCO } from "./comum";
import { esquecerPerfil } from "@/components/publico/perfil-salvo";

type DadosAjustes = z.output<typeof ajustesEsquema>;
type Texto = "nome" | "responsavel" | "cidade" | "telefone";

const TEXTOS: [Texto, string][] = [["nome", "Nome na vitrine"], ["responsavel", "Pessoa responsável"], ["cidade", "Cidade"], ["telefone", "WhatsApp"]];
const CANAIS: ["painel" | "email" | "whatsapp", string, string, LucideIcon][] = [
  ["painel", "No painel", "Sempre ativo", Bell], ["email", "E-mail", "Um aviso por interessado", Mail], ["whatsapp", "WhatsApp", "Para o número da organização", MessageCircle],
];
const EM_LINHA = "grid grid-cols-3 gap-2 max-md:grid-cols-1";
const RESUMO = "block text-sm leading-[1.3] text-tinta-2";

const valoresDe = (org: Organizacao): DadosAjustes => ({
  nome: org.nome, responsavel: org.responsavel, cidade: org.cidade, telefone: org.telefone, sobre: org.sobre, nivelPadrao: org.nivelPadrao, canais: { ...org.canais, painel: true },
});

function FormularioAjustes({ org }: { org: Organizacao }) {
  const agir = useAcao();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<DadosAjustes>({
    resolver: zodResolver(ajustesEsquema), defaultValues: valoresDe(org), shouldFocusError: false,
  });
  const salvar = (campos: DadosAjustes) => agir((r) => r.sessao.salvarOrganizacao(campos), "Ajustes salvos.");
  return (
    <form noValidate className="grid max-w-[56rem] content-start gap-5" onSubmit={(e) => { const f = e.currentTarget; return handleSubmit(salvar, () => focarPrimeiroErro(f))(e); }}>
      <section className={BLOCO}>
        <h2 className={TITULO_BLOCO}>Organização</h2>
        <div className={GRADE_CAMPOS}>
          {TEXTOS.map(([nome, rotulo]) => (
            <Campo key={nome} rotulo={rotulo} erro={errors[nome]}>{(c) => <input {...c} className={ENTRADA} maxLength={120} {...register(nome)} />}</Campo>
          ))}
          <Campo rotulo="Sobre" erro={errors.sobre} className={LARGO}>{(c) => <textarea {...c} className={AREA} maxLength={300} {...register("sobre")} />}</Campo>
        </div>
      </section>
      <section className={BLOCO}>
        <h2 className="mb-1 text-[1.0625rem]">Compartilhamento padrão</h2>
        <p className="mb-4 text-tinta-2">Vale para novos cadastros. Os animais atuais não mudam.</p>
        <fieldset>
          <legend className="sr-only">Compartilhamento padrão</legend>
          <div className={EM_LINHA}>
            {(Object.entries(NIVEIS) as [Nivel, (typeof NIVEIS)[Nivel]][]).map(([valor, n]) => (
              <label key={valor} className={OPCAO_NIVEL}>
                <input type="radio" value={valor} {...register("nivelPadrao")} />
                <IconeNivel nivel={valor} className={cn(ICONE, "text-tinta-2")} />
                <span><strong className="text-[0.9375rem] font-semibold">{n.rotulo}</strong><small className={RESUMO}>{n.resumo}</small></span>
              </label>
            ))}
          </div>
        </fieldset>
      </section>
      <section className={BLOCO}>
        <h2 className="mb-1 text-[1.0625rem]">Canais de notificação</h2>
        <p className="mb-4 text-tinta-2">Nesta fase só o painel funciona: e-mail e WhatsApp não enviam nada. As escolhas ficam salvas para a integração.</p>
        <fieldset>
          <legend className="sr-only">Canais de notificação</legend>
          <div className={EM_LINHA}>
            {CANAIS.map(([canal, rotulo, texto, Icone]) => (
              <label key={canal} className={OPCAO_NIVEL}>
                {canal === "painel" ? <input type="checkbox" checked disabled readOnly /> : <input type="checkbox" {...register(`canais.${canal}`)} />}
                <Icone className={cn(ICONE, "text-tinta-2")} aria-hidden />
                <span><strong className="text-[0.9375rem] font-semibold">{rotulo}</strong><small className={RESUMO}>{texto}</small></span>
              </label>
            ))}
          </div>
        </fieldset>
      </section>
      <div className="sticky bottom-0 flex justify-end gap-2 border-t border-linha bg-fundo py-3.5">
        <Button type="submit" variant="primario" disabled={isSubmitting}>Salvar ajustes</Button>
      </div>
    </form>
  );
}

function Recomecar() {
  const agir = useAcao();
  const router = useRouter();
  const dialogo = useAberto();
  async function confirmar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!(await agir((r) => r.sessao.recomecar())).ok) return;
    esquecerPerfil();
    router.push("/entrar");
  }
  return (
    <section className={cn(BLOCO, "mt-5 flex max-w-[56rem] items-center justify-between gap-4 max-md:flex-col max-md:items-stretch")}>
      <div>
        <h2 className="text-[1.0625rem]">Recomeçar demonstração</h2>
        <p className="text-tinta-2">Apaga tudo o que foi feito neste navegador e volta aos dados iniciais.</p>
      </div>
      <Button className="text-vermelho" onClick={dialogo.abrir}>Recomeçar</Button>
      <Dialogo aberto={dialogo.aberto} aoMudar={dialogo.setAberto} titulo="Recomeçar a demonstração?" confirmar="Apagar e recomeçar" perigo aoEnviar={confirmar}>
        <p>Cadastros, fotos e solicitações criados neste navegador serão perdidos.</p>
      </Dialogo>
    </section>
  );
}

export function Ajustes() {
  return (
    <>
      <Cabecalho titulo="Ajustes" texto="Dados que aparecem na vitrine e preferências do seu ambiente." />
      <ComOrg>{(org) => <FormularioAjustes key={org.id} org={org} />}</ComOrg>
      {useModo() === "demonstracao" && <Recomecar />}
    </>
  );
}
