import type { Metadata } from "next";
import { Suspense } from "react";
import { Carregando } from "@/components/comum/exibicao";
import { montarPerfil } from "@/components/publico/dados-perfil";
import { PerfilAnimal } from "@/components/publico/perfil-animal";
import { MARCA } from "@/domain/marca";
import { lerAnimalPublico, lerVitrinePublica } from "@/infrastructure/supabase/vitrine-publica";

type Props = PageProps<"/animais/[id]">;

// O build exige ao menos um endereço; com a vitrine vazia, este mostra "não está mais na vitrine".
const NENHUM_ANIMAL = [{ id: "nenhum" }];

export async function generateStaticParams() {
  const { animais } = await lerVitrinePublica();
  return animais.length > 0 ? animais.map(({ id }) => ({ id })) : NENHUM_ANIMAL;
}

async function lerPerfil(id: string) {
  const vitrine = await lerVitrinePublica();
  const animal = vitrine.animais.some((a) => a.id === id) ? await lerAnimalPublico(id) : null;
  return animal && montarPerfil(animal, vitrine);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const perfil = await lerPerfil((await params).id);
  return perfil ? { title: `${perfil.animal.nome} para adoção | ${MARCA}` } : {};
}

async function Perfil({ params }: Pick<Props, "params">) {
  const { id } = await params;
  return <PerfilAnimal key={id} id={id} inicial={await lerPerfil(id)} />;
}

export default function PaginaDoAnimal({ params }: Props) {
  return (
    <Suspense fallback={<div className="limite"><Carregando /></div>}>
      <Perfil params={params} />
    </Suspense>
  );
}
