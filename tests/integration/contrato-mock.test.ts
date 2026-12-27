// Suíte de contrato contra o mock em memória. A mesma suíte roda contra o Supabase em tests/integration/supabase/.
import { contratoAnimaisELares } from "./contrato/animais-e-lares";
import type { Fabrica } from "./contrato/fabrica";
import { contratoFotos } from "./contrato/fotos";
import { contratoInteresseEAdocao } from "./contrato/interesse-e-adocao";
import { contratoPrivacidade } from "./contrato/privacidade";
import { contratoSessao } from "./contrato/sessao";
import { AGORA, novoRepositorio } from "./apoio";
import type { RepositorioDeTeste } from "../apoio/mock/repositorio-mock";

const fabricaMock: Fabrica = {
  abrir: (orgId) => novoRepositorio(orgId),
  // A suíte só recebe repositórios criados por abrir(), que são do dublê.
  entrarComo: (repositorio, orgId) => (repositorio as RepositorioDeTeste).entrarComo(orgId),
  senha: "qualquer",
  agora: () => AGORA,
};

contratoSessao(fabricaMock);
contratoAnimaisELares(fabricaMock);
contratoFotos(fabricaMock);
contratoInteresseEAdocao(fabricaMock);
contratoPrivacidade(fabricaMock);
