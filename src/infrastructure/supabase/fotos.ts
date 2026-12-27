// Fotos no Storage: o banco guarda caminhos, as telas recebem endereços e devolvem endereços ou imagens novas (data URL).
// Ver openspec/specs/fotos-dos-animais.
import { ErroDeUso } from "@/application/erros";
import type { Animal } from "@/domain/tipos";
import { renovarPaginasPublicas, type Contexto } from "./contexto";
import { chamar, resultado } from "./erros";

const ORIGINAIS = "fotos";
const PUBLICAS = "vitrine";
/** Um expediente: a página do painel pode ficar aberta o dia todo. */
const VALIDADE_ENDERECO_S = 8 * 60 * 60;
/** Curta de propósito: uma foto que sai da vitrine não pode continuar muito tempo em cache. */
const CACHE_S = "3600";
const EXTENSOES: Record<string, string> = { "image/jpeg": "jpg", "image/webp": "webp" };

export const MENSAGEM_FOTOS_NAO_ENVIADAS = "Não foi possível enviar as fotos. Nada foi salvo; tente de novo.";

const ehImagemNova = (foto: string) => foto.startsWith("data:");

/** Caminho no Storage de um endereço público ou assinado que o próprio adaptador montou. */
export function caminhoDoEndereco(endereco: string): string {
  const [, caminho] = /\/object\/(?:public|sign)\/(?:fotos|vitrine)\/([^?]+)/.exec(endereco) ?? [];
  return caminho ? decodeURIComponent(caminho) : endereco;
}

export function comFotosPublicas({ cliente }: Contexto, animal: Animal): Animal {
  return { ...animal, fotos: animal.fotos.map((caminho) => cliente.storage.from(PUBLICAS).getPublicUrl(caminho).data.publicUrl) };
}

/** Endereços temporários, para o painel e a rede: só saem para quem pode ver o animal. */
export async function comFotosAssinadas({ cliente }: Contexto, animais: Animal[]): Promise<Animal[]> {
  const caminhos = [...new Set(animais.flatMap((a) => a.fotos))];
  if (caminhos.length === 0) return animais;
  const bucket = cliente.storage.from(ORIGINAIS);
  const assinados = resultado(await bucket.createSignedUrls(caminhos, VALIDADE_ENDERECO_S));
  const enderecos = new Map(assinados.map((a) => [a.path, a.signedUrl]));
  // Arquivo sumido: a imagem não abre, mas o caminho continua no endereço e a edição não perde a foto do cadastro.
  const endereco = (caminho: string) => enderecos.get(caminho) || bucket.getPublicUrl(caminho).data.publicUrl;
  return animais.map((a) => ({ ...a, fotos: a.fotos.map(endereco) }));
}

async function apagarOriginais({ cliente }: Contexto, caminhos: string[]): Promise<void> {
  if (caminhos.length > 0) resultado(await cliente.storage.from(ORIGINAIS).remove(caminhos));
}

async function semInterromper(tarefa: () => Promise<void>, oQue: string): Promise<void> {
  try {
    await tarefa();
  } catch (erro) {
    console.error(oQue, erro);
  }
}

async function enviarFoto({ cliente }: Contexto, orgId: string, foto: string): Promise<string> {
  const arquivo = await (await fetch(foto)).blob();
  const caminho = `${orgId}/${crypto.randomUUID()}.${EXTENSOES[arquivo.type] ?? "jpg"}`;
  resultado(await cliente.storage.from(ORIGINAIS).upload(caminho, arquivo, { contentType: arquivo.type, cacheControl: CACHE_S }));
  return caminho;
}

/** Envia as imagens novas e grava os caminhos. Se o envio ou a gravação falhar, apaga o que já tinha enviado. */
export async function gravarComFotos<T>(ctx: Contexto, fotos: string[], gravar: (caminhos: string[]) => Promise<T>): Promise<T> {
  const novas = fotos.filter(ehImagemNova);
  const orgId = novas.length > 0 ? resultado<{ id: string }>(await ctx.cliente.from("organizacoes").select("id").single()).id : "";
  const envios = await Promise.allSettled(novas.map((foto) => enviarFoto(ctx, orgId, foto)));
  const enviadas = envios.flatMap((e) => (e.status === "fulfilled" ? [e.value] : []));
  try {
    const falha = envios.find((e) => e.status === "rejected");
    if (falha) {
      console.error("Falha ao enviar foto", falha.reason);
      throw new ErroDeUso(MENSAGEM_FOTOS_NAO_ENVIADAS);
    }
    const restantes = [...enviadas];
    return await gravar(fotos.map((foto) => (ehImagemNova(foto) ? restantes.shift()! : caminhoDoEndereco(foto))));
  } catch (erro) {
    await semInterromper(() => apagarOriginais(ctx, enviadas), "Falha ao desfazer o envio de fotos");
    throw erro;
  }
}

/** Outra aba pode ter publicado a mesma foto um instante antes: já estar lá é o resultado esperado. */
const jaPublicada = (erro: object) => "statusCode" in erro && erro.statusCode === "409";

async function publicarFoto({ cliente }: Contexto, caminho: string): Promise<void> {
  const { error } = await cliente.storage.from(ORIGINAIS).copy(caminho, caminho, { destinationBucket: PUBLICAS });
  if (error && !jaPublicada(error)) throw error;
}

interface Conferencia { publicar: string[]; recolher: string[]; apagar: string[] }

/**
 * Deixa o Storage de acordo com os animais da organização: publica quem entrou na vitrine, recolhe quem saiu e apaga
 * fotos fora de uso. Não lança: a alteração já foi gravada, e o que falhar aqui é refeito na próxima conferência.
 */
export async function conferirFotos(ctx: Contexto, removidas: string[] = []): Promise<void> {
  await semInterromper(async () => {
    const { publicar, recolher, apagar } = await chamar<Conferencia>(ctx.cliente, "fotos_a_conferir");
    // Recolher vem primeiro: é a parte que protege a foto de um animal que deixou de ser público.
    if (recolher.length > 0) resultado(await ctx.cliente.storage.from(PUBLICAS).remove(recolher));
    await apagarOriginais(ctx, [...new Set([...removidas, ...apagar])]);
    await Promise.all(publicar.map((caminho) => publicarFoto(ctx, caminho)));
  }, "Falha ao conferir as fotos no Storage");
}

/** Termina toda escrita que põe, tira ou muda um animal da vitrine: acerta as fotos públicas e renova as páginas guardadas. */
export async function vitrineMudou(ctx: Contexto, removidas: string[] = []): Promise<void> {
  try {
    await conferirFotos(ctx, removidas);
  } finally {
    await renovarPaginasPublicas(ctx);
  }
}
