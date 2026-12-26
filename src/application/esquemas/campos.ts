// Peças de validação com as mesmas regras e mensagens dos formulários do protótipo.
import { z } from "zod";

export const MENSAGEM_PADRAO = "Preencha este campo.";
export const MENSAGEM_MARCAR = "Marque para continuar.";
export const MENSAGEM_OPCAO = "Escolha uma opção.";
const PADRAO_TELEFONE = /^[\d\s()+-]{10,20}$/;

interface RegrasTexto { vazio?: string; minimo?: number; maximo: number }

export const textoObrigatorio = ({ vazio = MENSAGEM_PADRAO, minimo, maximo }: RegrasTexto) => {
  let campo = z.string({ error: vazio }).trim().min(1, vazio);
  if (minimo) campo = campo.min(minimo, `Use pelo menos ${minimo} caracteres.`);
  return campo.max(maximo, `Use no máximo ${maximo} caracteres.`);
};

export const textoOpcional = (maximo: number) => z.string().trim().max(maximo, `Use no máximo ${maximo} caracteres.`);

export const email = (vazio: string) =>
  textoObrigatorio({ vazio, maximo: 160 }).pipe(z.email("Use um e-mail completo, como nome@email.com."));

export const telefone = () =>
  textoObrigatorio({ vazio: "Informe um número com DDD.", maximo: 20 }).regex(PADRAO_TELEFONE, "Use DDD e número, como (19) 91234-5678.");

/** Escolha entre valores fixos; vazio ou fora da lista mostra a mensagem. */
export const escolha = <const T extends readonly [string, ...string[]]>(valores: T, mensagem = MENSAGEM_OPCAO) =>
  z.enum(valores, { error: mensagem });

export const escolhaNumero = <const T extends readonly [number, ...number[]]>(valores: T, mensagem = MENSAGEM_OPCAO) =>
  z.number({ error: mensagem }).refine((n): n is T[number] => valores.includes(n), mensagem) as unknown as z.ZodType<T[number]>;

export const inteiro = (minimo: number, maximo: number, vazio = MENSAGEM_PADRAO) =>
  z.number({ error: vazio }).int(vazio).min(minimo, `O valor mínimo é ${minimo}.`).max(maximo, `O valor máximo é ${maximo}.`);

export const marcado = (mensagem = MENSAGEM_MARCAR) => z.literal(true, { error: mensagem });
