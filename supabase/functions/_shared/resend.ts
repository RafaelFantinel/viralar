// Envio pela API do Resend.
import type { Envio, Mensagem } from "./enviar-avisos.ts";

const ENDERECO = "https://api.resend.com/emails";
const ESPERA_MS = 10_000;
const LIMITE_ATINGIDO = 429;

export async function enviarPeloResend(chaveDaApi: string, remetente: string, { para, assunto, texto, html, chave }: Mensagem, buscar: typeof fetch = fetch): Promise<Envio> {
  try {
    const resposta = await buscar(ENDERECO, {
      method: "POST",
      headers: { Authorization: `Bearer ${chaveDaApi}`, "Content-Type": "application/json", "Idempotency-Key": chave },
      body: JSON.stringify({ from: remetente, to: [para], subject: assunto, text: texto, html }),
      signal: AbortSignal.timeout(ESPERA_MS),
    });
    await resposta.body?.cancel();
    if (resposta.ok) return "enviado";
    // Só o código: a resposta pode repetir o endereço de quem receberia.
    console.error(`Resend respondeu ${resposta.status}.`);
    return resposta.status === LIMITE_ATINGIDO ? "limite" : "falhou";
  } catch (erro) {
    console.error("Resend fora do alcance", erro instanceof Error ? erro.name : "");
    return "falhou";
  }
}
