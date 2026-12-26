// Os pesos são uma proposta do protótipo e ainda precisam ser validados com quem faz adoção.
import { normalizar } from "./texto";
import type { Animal, Perfil } from "./tipos";

export const TETO_COM_IMPEDIMENTO = 35;
export const COMPATIBILIDADE_ALTA = 80;
const COMPATIBILIDADE_MEDIA = 60;

export interface Criterio {
  nome: string;
  peso: number;
  /** De 0 a 1. */
  nota: number;
  texto: string;
  impede?: boolean;
}

export interface Compatibilidade {
  nota: number;
  criterios: Criterio[];
  impedimentos: Criterio[];
}

type Avaliacao = Pick<Criterio, "nota" | "texto" | "impede">;

function avaliarConvivio(animal: Animal, campo: "criancas" | "caes" | "gatos", quem: string): Avaliacao {
  const valor = animal[campo];
  if (valor === null) return { nota: 0.5, texto: `Convívio com ${quem} ainda não foi testado` };
  return valor
    ? { nota: 1, texto: `Convive bem com ${quem}` }
    : { nota: 0, texto: `Não convive com ${quem}, e há ${quem} na casa`, impede: true };
}

function avaliarEnergia(perfil: Perfil, animal: Animal): Avaliacao {
  const distancia = Math.abs(perfil.energia - animal.energia);
  const textos = ["Ritmo de vida igual ao do animal", "Ritmo de vida próximo ao do animal", "Ritmo de vida oposto ao do animal"];
  return { nota: [1, 0.55, 0][distancia], texto: textos[distancia] };
}

function avaliarTempo(perfil: Perfil, animal: Animal): Avaliacao {
  const horas = perfil.horasSozinho > 8 ? "mais de 8h" : `até ${perfil.horasSozinho}h`;
  const excesso = perfil.horasSozinho - animal.horasSozinho;
  if (excesso <= 0) return { nota: 1, texto: `Ficaria ${horas} sozinho, dentro do limite de ${animal.horasSozinho}h` };
  return { nota: excesso <= 2 ? 0.5 : 0, texto: `Ficaria ${horas} sozinho, acima do limite de ${animal.horasSozinho}h` };
}

function avaliarMoradia(perfil: Perfil, animal: Animal): Avaliacao {
  if (!animal.precisaQuintal) return { nota: 1, texto: "Adapta-se a qualquer moradia" };
  if (perfil.moradia === "casa_quintal") return { nota: 1, texto: "Tem o quintal de que o animal precisa" };
  return { nota: perfil.moradia === "casa" ? 0.4 : 0.1, texto: "Precisa de quintal, e a moradia não tem" };
}

function avaliarExperiencia(perfil: Perfil, animal: Animal): Avaliacao {
  const falta = animal.experiencia - perfil.experiencia;
  if (falta <= 0) return { nota: 1, texto: "Experiência suficiente para este animal" };
  return { nota: falta === 1 ? 0.4 : 0, texto: "Pede um tutor com mais experiência" };
}

const avaliarPreferencia = (igual: boolean, sim: string, nao: string): Avaliacao => ({ nota: igual ? 1 : 0, texto: igual ? sim : nao });

function avaliarDistancia(perfil: Perfil, cidadeAnimal: string): Avaliacao {
  const mesma = normalizar(perfil.cidade) === normalizar(cidadeAnimal);
  return { nota: mesma ? 1 : 0.5, texto: mesma ? "Mesma cidade" : `O animal está em ${cidadeAnimal}` };
}

// Critérios que não se aplicam (sem crianças, sem preferência de porte) ficam fora da média.
function listarCriterios(perfil: Perfil, animal: Animal, cidadeAnimal: string): Criterio[] {
  const lista: (Criterio | false | "")[] = [
    perfil.especie && { nome: "Espécie", peso: 20, ...avaliarPreferencia(perfil.especie === animal.especie, "É a espécie procurada", "Não é a espécie procurada") },
    { nome: "Ritmo", peso: 20, ...avaliarEnergia(perfil, animal) },
    { nome: "Tempo sozinho", peso: 15, ...avaliarTempo(perfil, animal) },
    { nome: "Moradia", peso: 15, ...avaliarMoradia(perfil, animal) },
    perfil.criancas && { nome: "Crianças", peso: 15, ...avaliarConvivio(animal, "criancas", "crianças") },
    perfil.caes && { nome: "Cães", peso: 12, ...avaliarConvivio(animal, "caes", "cães") },
    perfil.gatos && { nome: "Gatos", peso: 12, ...avaliarConvivio(animal, "gatos", "gatos") },
    { nome: "Experiência", peso: 10, ...avaliarExperiencia(perfil, animal) },
    perfil.porte && { nome: "Porte", peso: 8, ...avaliarPreferencia(perfil.porte === animal.porte, "É o porte procurado", "Não é o porte procurado") },
    perfil.cidade && { nome: "Distância", peso: 5, ...avaliarDistancia(perfil, cidadeAnimal) },
  ];
  return lista.filter((c): c is Criterio => Boolean(c));
}

export function calcularCompatibilidade(perfil: Perfil, animal: Animal, cidadeAnimal: string): Compatibilidade {
  const criterios = listarCriterios(perfil, animal, cidadeAnimal);
  const pesoTotal = criterios.reduce((soma, c) => soma + c.peso, 0);
  const media = Math.round((criterios.reduce((soma, c) => soma + c.nota * c.peso, 0) / pesoTotal) * 100);
  const impedimentos = criterios.filter((c) => c.impede);
  return { nota: impedimentos.length ? Math.min(media, TETO_COM_IMPEDIMENTO) : media, criterios, impedimentos };
}

export type TomNota = "verde" | "ambar" | "vermelho";

export function classificarNota(nota: number): { rotulo: string; tom: TomNota } {
  if (nota >= COMPATIBILIDADE_ALTA) return { rotulo: "Alta", tom: "verde" };
  return nota >= COMPATIBILIDADE_MEDIA ? { rotulo: "Média", tom: "ambar" } : { rotulo: "Baixa", tom: "vermelho" };
}
