"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { exclusaoEsquema } from "@/application/esquemas";
import { Dialogo, useAberto } from "@/components/comum/dialogo";
import { EntradaSenha } from "@/components/comum/entrada-senha";
import { Campo, focarPrimeiroErro } from "@/components/comum/formulario";
import { useAcao } from "@/components/dados/provedor-dados";
import { Button } from "@/components/ui/button";
import type { Organizacao } from "@/domain/tipos";
import { BLOCO } from "./comum";

type DadosExclusao = z.output<typeof exclusaoEsquema>;

export function ExcluirConta({ org }: { org: Organizacao }) {
  const agir = useAcao();
  const router = useRouter();
  const dialogo = useAberto();
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<DadosExclusao>({
    resolver: zodResolver(exclusaoEsquema), defaultValues: { senha: "" }, shouldFocusError: false,
  });
  const mudar = (aberto: boolean) => { dialogo.setAberto(aberto); reset(); };
  const excluir = async ({ senha }: DadosExclusao) => {
    if ((await agir((r) => r.sessao.excluirConta(senha), "Conta excluída.")).ok) router.push("/entrar");
  };
  return (
    <section className={BLOCO}>
      <h2 className="mb-1 text-[1.0625rem]">Excluir conta</h2>
      <p className="mb-4 max-w-[65ch] text-tinta-2">Apaga {org.nome} e tudo o que está no seu ambiente. Quem tem um pedido aberto não é avisado: fale com essas pessoas antes.</p>
      <Button variant="perigo" onClick={() => mudar(true)}><Trash2 aria-hidden />Excluir conta</Button>
      <Dialogo
        aberto={dialogo.aberto} aoMudar={mudar} titulo={`Excluir ${org.nome}?`} confirmar="Excluir tudo" perigo ocupado={isSubmitting}
        aoEnviar={(e) => { const f = e.currentTarget; return handleSubmit(excluir, () => focarPrimeiroErro(f))(e); }}
      >
        <p>Animais, fotos, lares, interessados, adoções e notificações serão apagados agora. Não dá para desfazer.</p>
        <Campo rotulo="Sua senha" erro={errors.senha}>{(c) => <EntradaSenha {...c} autoComplete="current-password" {...register("senha")} />}</Campo>
      </Dialogo>
    </section>
  );
}
