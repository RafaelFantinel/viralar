import { recusar, type Resultado } from "./resposta.ts";

/** O mesmo de src/domain/marca.ts; as funções não importam de src/. Um teste compara os dois. */
export const MARCA = "ViraLar";

export interface AvisoPendente { org_id: string; email: string; interesses: number; rede: number; ids: string[] }
export interface Mensagem { para: string; assunto: string; texto: string; html: string; chave: string }
/** "limite": a cota do fornecedor acabou, e insistir com as outras organizações não adianta. */
export type Envio = "enviado" | "falhou" | "limite";

interface Dependencias {
  autorizado: boolean;
  pendentes(): Promise<AvisoPendente[]>;
  enviar(mensagem: Mensagem): Promise<Envio>;
  registrar(ids: string[], situacao: "enviado" | "dispensado"): Promise<void>;
  enderecoDoApp: string;
}

/** Os domínios de exemplo do seed não recebem e-mail; tentar mancharia a reputação do remetente. */
const ficticio = (email: string) => /[@.]example(\.com|\.net|\.org)?$/i.test(email.trim());

const contar = (n: number, um: string, varios: string) => (n === 0 ? [] : [n === 1 ? `1 ${um}` : `${n} ${varios}`]);

/** Só contagens: nome, contato e respostas ficam no painel, que exige entrar na conta. */
export function montarMensagem(aviso: AvisoPendente, enderecoDoApp: string): Omit<Mensagem, "chave"> {
  const resumo = [...contar(aviso.interesses, "novo interesse em adoção", "novos interesses em adoção"), ...contar(aviso.rede, "mensagem da rede", "mensagens da rede")].join(" e ");
  const base = enderecoDoApp.replace(/\/+$/, "");
  const painel = `${base}/painel/notificacoes`;
  const ajustes = `${base}/painel/ajustes`;
  return {
    para: aviso.email,
    assunto: `${MARCA}: ${resumo}`,
    texto: `Sua organização recebeu ${resumo}.\n\nVeja no painel: ${painel}\n\nPara não receber estes avisos, desmarque E-mail em Ajustes: ${ajustes}\n`,
    html: `<h2>Você tem novidades no ${MARCA}</h2>\n<p>Sua organização recebeu ${resumo}.</p>\n<p><a href="${painel}">Ver no painel</a></p>\n<p>Para não receber estes avisos, desmarque E-mail em <a href="${ajustes}">Ajustes</a>.</p>\n`,
  };
}

/** Mesmas notificações, mesma chave: se o registro falhar depois do envio, repetir não manda outro e-mail. */
async function chaveDoAviso({ org_id, ids }: AvisoPendente): Promise<string> {
  const resumo = await crypto.subtle.digest("SHA-256", new TextEncoder().encode([org_id, ...ids].join("\n")));
  return `aviso-${Array.from(new Uint8Array(resumo), (b) => b.toString(16).padStart(2, "0")).join("")}`;
}

export async function tratarAvisos({ autorizado, pendentes, enviar, registrar, enderecoDoApp }: Dependencias): Promise<Resultado> {
  if (!autorizado) return recusar("Não autorizado.", 401);
  const total = { enviados: 0, falhas: 0 };
  for (const aviso of await pendentes()) {
    if (ficticio(aviso.email)) { await registrar(aviso.ids, "dispensado"); continue; }
    const envio = await enviar({ ...montarMensagem(aviso, enderecoDoApp), chave: await chaveDoAviso(aviso) });
    if (envio === "enviado") { await registrar(aviso.ids, "enviado"); total.enviados++; continue; }
    // Continua pendente: a próxima rodada tenta de novo.
    total.falhas++;
    if (envio === "limite") break;
  }
  return { status: 200, corpo: total };
}
