"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { ArrowLeft, Info, ShieldCheck } from "lucide-react";
import { interesseEsquema, type DadosInteresse } from "@/application/esquemas";
import type { Repositorio } from "@/application/portas";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { Carregando, Foto, ICONE, NomeOrg } from "@/components/comum/exibicao";
import { AREA, Campo, ENTRADA, focarPrimeiroErro, GRADE_CAMPOS, LARGO, MensagemErro, OPCAO_LINHA } from "@/components/comum/formulario";
import { useTituloDaPagina } from "@/components/comum/titulo";
import { useAcao, useConsulta } from "@/components/dados/provedor-dados";
import { MARCA } from "@/domain/marca";
import { resumoAnimal } from "@/domain/texto";
import type { Animal, OrganizacaoPublica, Perfil } from "@/domain/tipos";
import { CamposPerfil } from "./campos-perfil";
import { NaoEstaNaVitrine } from "./perfil-animal";
import { guardarPerfil, lerPerfilSalvo } from "./perfil-salvo";
import { Verificacao } from "./verificacao";

type EntradaInteresse = z.input<typeof interesseEsquema>;

const SECAO = "grid gap-4.5";

// Como no protótipo, espécie e porte preferidos não fazem parte do interesse por um animal específico.
function valoresIniciais(salvo: Partial<Perfil>): EntradaInteresse {
  return {
    nome: "", email: "", telefone: "", mensagem: "", aceite: false as unknown as true, verificacao: "", outrosAnimais: false,
    perfil: {
      especie: "", porte: "", cidade: salvo.cidade ?? "", moradia: salvo.moradia as Perfil["moradia"],
      horasSozinho: salvo.horasSozinho as number, energia: salvo.energia as Perfil["energia"], experiencia: salvo.experiencia as Perfil["experiencia"],
      criancas: Boolean(salvo.criancas), caes: Boolean(salvo.caes), gatos: Boolean(salvo.gatos),
    },
  };
}

interface PropsFormulario {
  animal: Animal;
  org: OrganizacaoPublica;
  aoEnviar: (nome: string) => void;
}

function FormularioInteresse({ animal, org, aoEnviar }: PropsFormulario) {
  const agir = useAcao();
  const [salvo] = useState(lerPerfilSalvo);
  // Cada token vale para um envio só: depois de uma recusa, a verificação recomeça.
  const [tentativa, setTentativa] = useState(0);
  const { register, handleSubmit, setValue, clearErrors, formState: { errors, isSubmitting } } = useForm<EntradaInteresse, unknown, DadosInteresse>({
    resolver: zodResolver(interesseEsquema),
    defaultValues: valoresIniciais(salvo),
    shouldFocusError: false,
  });

  const aoVerificar = useCallback((token: string) => {
    setValue("verificacao", token);
    if (token) clearErrors("verificacao");
  }, [setValue, clearErrors]);

  const aoValidar = async (dados: DadosInteresse) => {
    const { ok } = await agir((r) => r.vitrine.enviarInteresse(animal.id, dados));
    if (!ok) { setTentativa((t) => t + 1); return; }
    guardarPerfil(dados.perfil);
    aoEnviar(dados.nome);
  };

  return (
    <form noValidate onSubmit={(e) => { const formulario = e.currentTarget; return handleSubmit(aoValidar, () => focarPrimeiroErro(formulario))(e); }} className="grid justify-items-start gap-10 *:w-full">
      <header>
        <h1 className="text-[2.25rem] tracking-[-0.025em]">Quero adotar {animal.nome}</h1>
        <p className="mt-2 max-w-[60ch] text-tinta-2">Conte como é a sua casa. Não existe resposta certa: a ideia é saber se {animal.nome} vai ficar bem com você.</p>
      </header>
      <section className={SECAO}>
        <h2>Seu contato</h2>
        <div className={GRADE_CAMPOS}>
          <Campo rotulo="Nome completo" erro={errors.nome} className={LARGO}>
            {(c) => <input {...c} className={ENTRADA} autoComplete="name" maxLength={120} {...register("nome")} />}
          </Campo>
          <Campo rotulo="E-mail" erro={errors.email}>
            {(c) => <input {...c} type="email" className={ENTRADA} autoComplete="email" maxLength={160} {...register("email")} />}
          </Campo>
          <Campo rotulo="WhatsApp" erro={errors.telefone}>
            {(c) => <input {...c} type="tel" className={ENTRADA} autoComplete="tel" maxLength={20} {...register("telefone")} />}
          </Campo>
          <Campo rotulo="Cidade" erro={errors.perfil?.cidade} className={LARGO}>
            {(c) => <input {...c} className={ENTRADA} autoComplete="address-level2" maxLength={80} {...register("perfil.cidade")} />}
          </Campo>
        </div>
      </section>
      <section className={SECAO}>
        <h2>Sua casa e rotina</h2>
        {salvo.moradia && (
          <p className="flex gap-2 rounded-raio bg-azul-suave px-4 py-3 text-[0.9375rem] text-azul">
            <Info className={cn(ICONE, "mt-[0.2em]")} aria-hidden />Trouxemos suas respostas de “Encontrar meu par”. Confira antes de enviar.
          </p>
        )}
        <div className={GRADE_CAMPOS}><CamposPerfil register={register} erros={errors.perfil} /></div>
      </section>
      <section className={SECAO}>
        <h2>Mensagem</h2>
        <Campo rotulo={`Por que ${animal.nome}? (opcional)`} erro={errors.mensagem} dica="Dúvidas e melhores horários para contato também cabem aqui. Não inclua informações de saúde nem dados de crianças.">
          {(c) => <textarea {...c} className={AREA} maxLength={600} {...register("mensagem")} />}
        </Campo>
      </section>
      <section className={SECAO}>
        <h2>Privacidade</h2>
        <p className="max-w-[65ch] text-[0.9375rem] text-tinta-2">
          {org.nome} usa estes dados para analisar o seu pedido por {animal.nome} e entrar em contato. Veja prazos e direitos no <Link href="/privacidade">aviso de privacidade</Link>.
        </p>
        <div>
          <label className={OPCAO_LINHA}>
            <input type="checkbox" aria-invalid={errors.aceite ? true : undefined} {...register("aceite")} />
            <span>Tenho 18 anos ou mais e li o aviso de privacidade.</span>
          </label>
          <MensagemErro erro={errors.aceite} />
        </div>
        <label className={OPCAO_LINHA}>
          <input type="checkbox" {...register("outrosAnimais")} />
          <span>Aceito que {org.nome} também me considere para outros animais dela (opcional).</span>
        </label>
      </section>
      <div role="group" aria-label="Verificação contra robôs" tabIndex={-1} data-invalido={errors.verificacao ? true : undefined}>
        <Verificacao key={tentativa} aoMudar={aoVerificar} />
        <MensagemErro erro={errors.verificacao} />
      </div>
      <Button type="submit" variant="primario" disabled={isSubmitting} className="min-h-13 w-auto! px-7">Enviar interesse</Button>
    </form>
  );
}

function Lateral({ animal, org }: { animal: Animal; org: OrganizacaoPublica }) {
  return (
    <aside className="sticky top-6 grid gap-3 rounded-raio-g bg-fundo p-5 max-lg:static max-lg:order-first">
      <div className="flex items-center gap-3.5">
        <Foto animal={animal} preguicosa={false} className="size-20 rounded-raio object-cover" />
        <div><strong className="text-lg">{animal.nome}</strong><p className="text-[0.9375rem] text-tinta-2">{resumoAnimal(animal)}</p></div>
      </div>
      <h2 className="mt-2 text-base">Quem vai ler</h2>
      <p className="text-[0.9375rem]"><NomeOrg org={org} /></p>
      <p className="flex gap-2 text-[0.9375rem] text-tinta-2"><ShieldCheck className={cn(ICONE, "mt-[0.2em]")} aria-hidden />As outras organizações da rede não recebem seus dados.</p>
    </aside>
  );
}

function Confirmacao({ animal, org, nome }: { animal: Animal; org: OrganizacaoPublica; nome: string }) {
  const titulo = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    scrollTo(0, 0);
    titulo.current?.focus();
  }, []);
  return (
    <div className="limite grid grid-cols-[22rem_minmax(0,1fr)] items-center gap-12 pt-6 pb-20 max-lg:grid-cols-1 max-lg:gap-8">
      <Foto animal={animal} preguicosa={false} className="w-full rounded-raio-g max-lg:max-w-56" />
      <div>
        <h1 ref={titulo} tabIndex={-1} className="text-[2.25rem] outline-0">Pronto, {nome.split(" ")[0]}. {org.nome} recebeu seu interesse.</h1>
        <p className="mt-4 max-w-[60ch]">Agora a organização lê suas respostas e entra em contato pelo WhatsApp ou e-mail que você informou.</p>
        <p className="mt-4 max-w-[60ch]">Até a adoção ser confirmada, {animal.nome} continua na vitrine e outras pessoas podem se interessar.</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link className={buttonVariants({ variant: "primario" })} href="/">Voltar para a vitrine</Link>
          <Link className={buttonVariants()} href="/encontrar">Ver outros que combinam comigo</Link>
        </div>
      </div>
    </div>
  );
}

async function carregarAnimalEOrg(r: Repositorio, id: string) {
  const animal = await r.vitrine.animalPublico(id);
  if (!animal) return null;
  const org = (await r.vitrine.organizacoes()).find((o) => o.id === animal.orgId)!;
  return { animal, org };
}

export function PaginaInteresse({ id }: { id: string }) {
  const consulta = useConsulta((r) => carregarAnimalEOrg(r, id), [id]);
  const [enviadoPor, setEnviadoPor] = useState<string | null>(null);
  // A confirmação vale só para esta visita: ao sair da tela (que fica escondida, não desmontada), volta ao formulário.
  useLayoutEffect(() => () => setEnviadoPor(null), []);
  useTituloDaPagina(consulta.dados ? `Quero adotar ${consulta.dados.animal.nome} | ${MARCA}` : undefined);

  if (enviadoPor && consulta.dados) return <Confirmacao {...consulta.dados} nome={enviadoPor} />;
  if (consulta.carregando) return <div className="limite"><Carregando /></div>;
  if (consulta.erro) return <div className="limite py-8"><p role="alert" className="text-vermelho">{consulta.erro}</p></div>;
  if (!consulta.dados) return <NaoEstaNaVitrine />;
  const { animal, org } = consulta.dados;
  return (
    <div className="limite pt-6 pb-20">
      <Link href={`/animais/${animal.id}`} className="mb-3 inline-flex min-h-11 items-center gap-2 font-medium text-tinta-2 no-underline hover:text-tinta hover:underline">
        <ArrowLeft className={ICONE} aria-hidden />Voltar para {animal.nome}
      </Link>
      <div className="grid grid-cols-[minmax(0,1fr)_20rem] items-start gap-16 max-lg:grid-cols-1 max-lg:gap-8">
        <FormularioInteresse key={animal.id} animal={animal} org={org} aoEnviar={setEnviadoPor} />
        <Lateral animal={animal} org={org} />
      </div>
    </div>
  );
}

/** Lê o id da rota. Precisa de <Suspense> acima. */
export function InteressePelaRota() {
  const { id } = useParams<{ id: string }>();
  return <PaginaInteresse id={id} />;
}
