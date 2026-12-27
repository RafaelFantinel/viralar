// Suíte de contrato contra o mock em memória. A mesma suíte roda contra o Supabase em tests/integration/supabase/.
import { contratoAnimaisELares } from "./contrato/animais-e-lares";
import type { Fabrica } from "./contrato/fabrica";
import { contratoInteresseEAdocao } from "./contrato/interesse-e-adocao";
import { contratoPrivacidade } from "./contrato/privacidade";
import { contratoSessao } from "./contrato/sessao";
import { AGORA, novoRepositorio } from "./apoio";

const fabricaMock: Fabrica = {
  abrir: (orgId) => novoRepositorio(orgId),
  entrarComo: (repositorio, orgId) => repositorio.sessao.entrar(orgId),
  senha: "qualquer",
  agora: () => AGORA,
};

contratoSessao(fabricaMock);
contratoAnimaisELares(fabricaMock);
contratoInteresseEAdocao(fabricaMock);
contratoPrivacidade(fabricaMock);
