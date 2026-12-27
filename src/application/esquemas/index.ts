// Esquemas no formato do domínio. Os formulários validam com eles antes de enviar,
// e o adaptador de dados valida de novo antes de gravar.
import { z } from "zod";
import { MOTIVOS_ENCERRAMENTO } from "@/domain/rotulos";
import { dataParaCampo } from "@/domain/texto";
import { email, escolha, escolhaNumero, inteiro, marcado, MENSAGEM_PADRAO, telefone, textoObrigatorio, textoOpcional } from "./campos";

export const MAXIMO_FOTOS = 5;

const ESPECIES = ["cao", "gato"] as const;
const PORTES = ["pequeno", "medio", "grande"] as const;
const NIVEIS = ["privado", "rede", "vitrine"] as const;
const HORAS = [2, 4, 6, 8, 10] as const;
const ENERGIAS = [1, 2, 3] as const;
const EXPERIENCIAS = [0, 1, 2] as const;
const convivio = z.boolean().nullable();

export const perfilEsquema = z.object({
  especie: z.enum(["", ...ESPECIES]),
  porte: z.enum(["", ...PORTES]),
  moradia: escolha(["apartamento", "casa", "casa_quintal"], "Escolha o tipo de moradia."),
  horasSozinho: escolhaNumero(HORAS, "Escolha uma faixa."),
  energia: escolhaNumero(ENERGIAS, "Escolha o ritmo da casa."),
  experiencia: escolhaNumero(EXPERIENCIAS),
  criancas: z.boolean(),
  caes: z.boolean(),
  gatos: z.boolean(),
  cidade: textoOpcional(80),
});

/** "Encontrar meu par": as mesmas respostas de rotina, com espécie, porte e cidade opcionais. */
export const encontrarEsquema = z.object({ perfil: perfilEsquema });

export const interesseEsquema = z.object({
  nome: textoObrigatorio({ vazio: "Informe seu nome.", minimo: 3, maximo: 120 }),
  email: email("Informe um e-mail para a resposta."),
  telefone: telefone(),
  mensagem: textoOpcional(600),
  perfil: perfilEsquema.extend({ cidade: textoObrigatorio({ vazio: "Informe a sua cidade.", maximo: 80 }) }),
  aceite: marcado(),
  verificacao: z.string().min(1, "Conclua a verificação para enviar."),
  outrosAnimais: z.boolean(),
});

export const organizacaoEsquema = z.object({
  tipo: escolha(["ong", "protetor"]),
  nome: textoObrigatorio({ vazio: "Informe o nome da organização ou o seu.", minimo: 3, maximo: 80 }),
  responsavel: textoObrigatorio({ vazio: "Informe quem responde pela conta.", maximo: 120 }),
  cidade: textoObrigatorio({ vazio: "Informe a cidade.", maximo: 80 }),
  uf: textoObrigatorio({ vazio: "Informe a sigla do estado.", maximo: 2 }).regex(/^[A-Za-z]{2}$/, "Use a sigla, como SP.").transform((uf) => uf.toUpperCase()),
  telefone: telefone(),
  email: email("Informe um e-mail."),
  nivelPadrao: escolha(NIVEIS),
});

export const entrarEsquema = z.object({
  email: email("Informe seu e-mail."),
  // Sem regra de tamanho aqui: no login, quem decide se a senha vale é o servidor.
  senha: z.string().min(1, "Informe sua senha."),
});

// O Supabase Auth guarda a senha com bcrypt, que só considera os primeiros 72 bytes.
const MINIMO_SENHA = 8;
const MAXIMO_SENHA = 72;
export const senhaEsquema = z.string()
  .min(MINIMO_SENHA, `Use pelo menos ${MINIMO_SENHA} caracteres.`)
  .max(MAXIMO_SENHA, `Use no máximo ${MAXIMO_SENHA} caracteres.`);

/** Confirmação de Excluir conta. */
export const exclusaoEsquema = z.object({ senha: z.string().min(1, "Informe sua senha.") });

const confirmacaoIgual = { message: "As senhas não conferem.", path: ["confirmacao"] };

/** Senha nova, digitada duas vezes. */
export const novaSenhaEsquema = z.object({ senha: senhaEsquema, confirmacao: z.string() })
  .refine((d) => d.senha === d.confirmacao, confirmacaoIgual);

/** Formulário Criar ambiente: os campos da organização e a senha da conta. */
export const cadastroEsquema = organizacaoEsquema.extend({ senha: senhaEsquema, confirmacao: z.string() })
  .refine((d) => d.senha === d.confirmacao, confirmacaoIgual);

export const emailEsquema = z.object({ email: email("Informe seu e-mail.") });

export const ajustesEsquema = z.object({
  nome: textoObrigatorio({ maximo: 120 }),
  responsavel: textoObrigatorio({ maximo: 120 }),
  cidade: textoObrigatorio({ maximo: 120 }),
  telefone: textoObrigatorio({ maximo: 120 }),
  sobre: textoOpcional(300),
  nivelPadrao: escolha(NIVEIS),
  canais: z.object({ painel: z.literal(true), email: z.boolean(), whatsapp: z.boolean() }),
});

export const animalEsquema = z.object({
  nome: textoObrigatorio({ vazio: "Dê um nome, mesmo que provisório.", maximo: 40 }),
  raca: textoOpcional(60).transform((raca) => raca || "SRD"),
  historia: textoOpcional(800),
  especie: escolha(ESPECIES),
  sexo: escolha(["F", "M"]),
  porte: escolha(PORTES),
  idadeMeses: inteiro(0, 360, "Informe a idade aproximada."),
  energia: escolhaNumero(ENERGIAS),
  horasSozinho: escolhaNumero(HORAS),
  experiencia: escolhaNumero(EXPERIENCIAS),
  criancas: convivio,
  caes: convivio,
  gatos: convivio,
  precisaQuintal: z.boolean(),
  castrado: z.boolean(),
  vacinado: z.boolean(),
  vermifugado: z.boolean(),
  fotos: z.array(z.string()).max(MAXIMO_FOTOS, `Cada animal pode ter até ${MAXIMO_FOTOS} fotos.`),
});

export const animalNovoEsquema = animalEsquema.extend({
  status: escolha(["disponivel", "reservado", "tratamento", "indisponivel"]),
  nivel: escolha(NIVEIS),
});

// No formulário, o convívio é um seletor Sim / Não / Não testado.
const convivioDoCampo = z.enum(["sim", "nao", ""], { error: MENSAGEM_PADRAO }).transform((v) => (v === "sim" ? true : v === "nao" ? false : null));
const camposConvivio = { criancas: convivioDoCampo, caes: convivioDoCampo, gatos: convivioDoCampo };
export const formularioAnimalEsquema = animalEsquema.extend(camposConvivio);
export const formularioAnimalNovoEsquema = animalNovoEsquema.extend(camposConvivio);

export const larEsquema = z.object({
  nome: textoObrigatorio({ maximo: 80 }),
  telefone: textoObrigatorio({ maximo: 80 }),
  bairro: textoObrigatorio({ maximo: 80 }),
  cidade: textoObrigatorio({ maximo: 80 }),
  capacidade: inteiro(1, 50),
  aceita: z.array(z.enum(ESPECIES)).min(1, "Marque pelo menos uma espécie que o lar recebe."),
  disponivelAte: z.number().nullable(),
  ativo: z.boolean(),
  obs: textoOpcional(300),
});

/** No formulário, o prazo é um campo de data opcional (AAAA-MM-DD). */
export const formularioLarEsquema = larEsquema.omit({ disponivelAte: true }).extend({ ate: z.string() });

/** A data não pode passar de hoje; por isso o esquema depende do relógio. */
export const registroAdocaoEsquema = (agora: number) => z.object({
  data: z.number({ error: "Informe a data." }).max(agora, "Use uma data até hoje."),
  observacoes: textoOpcional(400),
});

/**
 * No formulário a data vem do campo (AAAA-MM-DD). A adoção de hoje fica com a hora atual,
 * para não cair no futuro quando registrada antes do meio-dia.
 */
export const formularioAdocaoEsquema = (agora: number) => z.object({
  data: z.string().min(1, "Informe a data.").refine((dia) => dia <= dataParaCampo(agora), "Use uma data até hoje.")
    .transform((dia) => (dia === dataParaCampo(agora) ? agora : new Date(`${dia}T12:00`).getTime())),
  observacoes: textoOpcional(400),
  termo: marcado(),
});

export const encerramentoEsquema = z.object({ motivo: z.enum(MOTIVOS_ENCERRAMENTO, { error: MENSAGEM_PADRAO }) });

export const ajudaEsquema = z.object({
  tipo: textoObrigatorio({ maximo: 80 }),
  mensagem: textoObrigatorio({ vazio: "Escreva uma mensagem curta.", minimo: 5, maximo: 400 }),
});

export const anotacoesEsquema = z.object({ anotacoes: textoOpcional(1000) });

export type DadosInteresse = z.output<typeof interesseEsquema>;
