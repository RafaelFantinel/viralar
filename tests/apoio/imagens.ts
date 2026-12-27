// Fotos de teste: o Storage confere o tipo declarado e o tamanho, não o conteúdo. O texto distingue uma foto da outra.
export const imagem = (texto: string, tipo = "image/jpeg") => `data:${tipo};base64,${Buffer.from(texto).toString("base64")}`;
