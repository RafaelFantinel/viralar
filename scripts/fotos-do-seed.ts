// Fotos fictícias do seed: onde cada uma fica no Storage e o envio dos arquivos de public/animais.
import { readFileSync } from "node:fs";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Animal } from "@/domain/tipos";

const BUCKETS = ["fotos", "vitrine"] as const;
const PASTA_PUBLICA = new URL("../public", import.meta.url);

/** O número da foto vira o fim do uuid, então o seed e o envio chegam sozinhos ao mesmo caminho. */
export const caminhoNoStorage = (orgId: string, foto: string) =>
  `${orgId}/00000000-0000-4000-8000-${foto.replace(/^.*\/(\d+)\.jpg$/, "$1").padStart(12, "0")}.jpg`;

type AnimalDoSeed = Pick<Animal, "orgId" | "fotos" | "status" | "nivel">;

function esperadas(animais: AnimalDoSeed[]) {
  const fotos = animais.flatMap((a) => a.fotos.map((foto) => ({ foto, caminho: caminhoNoStorage(a.orgId, foto), publica: a.status === "disponivel" && a.nivel === "vitrine" })));
  return { fotos: new Map(fotos.map((f) => [f.caminho, f.foto])), vitrine: new Map(fotos.filter((f) => f.publica).map((f) => [f.caminho, f.foto])) };
}

function conferir<T>({ data, error }: { data: T | null; error: Error | null }): T {
  if (error) throw new Error(`O Storage recusou as fotos do seed: ${error.message}`);
  return data as T;
}

/** Deixa os dois buckets iguais ao seed: envia o que falta e tira o que sobra. Precisa da chave de serviço. */
export async function sincronizarFotosDoSeed(admin: SupabaseClient, animais: AnimalDoSeed[]): Promise<void> {
  const alvo = esperadas(animais);
  await Promise.all(BUCKETS.map(async (nome) => {
    const bucket = admin.storage.from(nome);
    const pastas = conferir(await bucket.list("", { limit: 1000 })).map((p) => p.name);
    const atuais = (await Promise.all(pastas.map(async (pasta) => conferir(await bucket.list(pasta, { limit: 1000 })).map((a) => `${pasta}/${a.name}`)))).flat();
    const sobram = atuais.filter((caminho) => !alvo[nome].has(caminho));
    const faltam = [...alvo[nome]].filter(([caminho]) => !atuais.includes(caminho));
    if (sobram.length) conferir(await bucket.remove(sobram));
    await Promise.all(faltam.map(async ([caminho, foto]) =>
      conferir(await bucket.upload(caminho, readFileSync(`${PASTA_PUBLICA.pathname}${foto}`), { contentType: "image/jpeg", upsert: true }))));
  }));
}
