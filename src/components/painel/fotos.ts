// Fotos do animal: escolhidas no navegador, reduzidas e entregues como data URL; o adaptador as envia ao servidor quando o cadastro é salvo.
import { MAXIMO_FOTOS } from "@/application/esquemas";

const LADO_MAXIMO_FOTO = 800;
const QUALIDADE_JPEG = 0.8;
export const TIPOS_FOTO = ["image/jpeg", "image/png", "image/webp"];

export const AVISO_TIPO = "Use fotos em JPG, PNG ou WebP.";
export const AVISO_LIMITE = `Cada animal pode ter até ${MAXIMO_FOTOS} fotos. Ficaram as primeiras.`;
export const AVISO_LEITURA = "Uma das fotos não pôde ser lida. Tente outro arquivo.";

/** Separa os arquivos que serão lidos e diz o que avisar; já existentes contam para o limite. */
export function escolherArquivos<A extends { type: string }>(arquivos: A[], jaTem: number): { aceitos: A[]; avisos: string[] } {
  const validos = arquivos.filter((a) => TIPOS_FOTO.includes(a.type));
  const vagas = Math.max(0, MAXIMO_FOTOS - jaTem);
  const avisos = [validos.length < arquivos.length && AVISO_TIPO, validos.length > vagas && AVISO_LIMITE].filter((a): a is string => Boolean(a));
  return { aceitos: validos.slice(0, vagas), avisos };
}

export async function reduzirFoto(arquivo: Blob): Promise<string> {
  const imagem = await createImageBitmap(arquivo);
  const escala = Math.min(1, LADO_MAXIMO_FOTO / Math.max(imagem.width, imagem.height));
  const tela = document.createElement("canvas");
  tela.width = Math.round(imagem.width * escala);
  tela.height = Math.round(imagem.height * escala);
  tela.getContext("2d")!.drawImage(imagem, 0, 0, tela.width, tela.height);
  imagem.close();
  return tela.toDataURL("image/jpeg", QUALIDADE_JPEG);
}

export const tornarCapa = (fotos: string[], indice: number) => [fotos[indice], ...fotos.filter((_, i) => i !== indice)];
