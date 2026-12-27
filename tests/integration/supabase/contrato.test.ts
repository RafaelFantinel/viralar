// A mesma suíte de contrato do mock, agora contra o Supabase local, pelo adaptador real.
import { createClient } from "@supabase/supabase-js";
import type { Repositorio } from "@/application/portas";
import { criarRepositorioSupabase } from "@/infrastructure/supabase/repositorio-supabase";
import { contratoAnimaisELares } from "../contrato/animais-e-lares";
import type { Fabrica, OrgSeed } from "../contrato/fabrica";
import { contratoFotos } from "../contrato/fotos";
import { contratoInteresseEAdocao } from "../contrato/interesse-e-adocao";
import { contratoPrivacidade } from "../contrato/privacidade";
import { contratoSessao } from "../contrato/sessao";
import { memoria } from "../apoio";
import { ambienteLocal, EMAILS_SEED, recriarDados, SENHA_SEED } from "./ambiente";

const emailDe = (orgId: string) => EMAILS_SEED[orgId as OrgSeed] ?? `${orgId}@nao-existe.example`;

async function entrarComo(repositorio: Repositorio, orgId: string) {
  await repositorio.sessao.entrarComEmail(emailDe(orgId), SENHA_SEED);
}

const fabricaSupabase: Fabrica = {
  async abrir(orgId) {
    await recriarDados();
    const { API_URL, PUBLISHABLE_KEY } = ambienteLocal();
    const cliente = createClient(API_URL, PUBLISHABLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
    const repositorio = criarRepositorioSupabase({ cliente, armazenamento: memoria(), enderecoDoSite: "http://localhost:3000" });
    if (orgId) await entrarComo(repositorio, orgId);
    return repositorio;
  },
  entrarComo,
  senha: SENHA_SEED,
  agora: () => Date.now(),
};

contratoSessao(fabricaSupabase);
contratoAnimaisELares(fabricaSupabase);
contratoFotos(fabricaSupabase);
contratoInteresseEAdocao(fabricaSupabase);
contratoPrivacidade(fabricaSupabase);
