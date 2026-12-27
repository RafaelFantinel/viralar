import { tratarAvisos, type AvisoPendente } from "../_shared/enviar-avisos.ts";
import { enviarPeloResend } from "../_shared/resend.ts";
import { segredoConfere } from "../_shared/segredo.ts";
import { criarAdmin, lerSegredo, servir } from "../_shared/servir.ts";

function exigir(nome: string): string {
  const valor = Deno.env.get(nome);
  if (!valor) throw new Error(`Falta ${nome}.`);
  return valor;
}

servir(async (_, req) => {
  const autorizado = segredoConfere(lerSegredo("AVISOS_TOKEN"), req.headers.get("Authorization")?.replace(/^Bearer /, ""));
  const admin = criarAdmin();
  const chamar = async (funcao: string, parametros?: object) => {
    const { data, error } = await admin.rpc(funcao, parametros);
    if (error) throw new Error(error.message);
    return data;
  };
  return tratarAvisos({
    autorizado,
    enderecoDoApp: autorizado ? exigir("APP_URL") : "",
    pendentes: async () => {
      // Antes de ler: sem configuração, nada é tentado e tudo continua pendente.
      exigir("RESEND_API_KEY"); exigir("AVISOS_REMETENTE");
      return (await chamar("avisos_pendentes")) as AvisoPendente[];
    },
    enviar: (mensagem) => enviarPeloResend(exigir("RESEND_API_KEY"), exigir("AVISOS_REMETENTE"), mensagem),
    registrar: async (ids, situacao) => { await chamar("registrar_avisos", { p_ids: ids, p_situacao: situacao }); },
  });
});
