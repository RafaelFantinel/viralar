import { tratarExclusao } from "../_shared/excluir-conta.ts";
import { criarAdmin, criarVisitante, servir } from "../_shared/servir.ts";

const POR_PAGINA = 1000;

servir((corpo, req) => {
  const admin = criarAdmin();
  const conferir = <T>({ data, error }: { data: T; error: Error | null }) => { if (error) throw error; return data; };
  return tratarExclusao(corpo, {
    async usuario() {
      const token = req.headers.get("Authorization")?.replace(/^Bearer /, "") ?? "";
      const { data } = await admin.auth.getUser(token);
      return data.user?.email ? { id: data.user.id, email: data.user.email } : null;
    },
    async senhaConfere(email, senha) {
      const { error } = await criarVisitante().auth.signInWithPassword({ email, password: senha });
      if (error && error.code !== "invalid_credentials") throw error;
      return !error;
    },
    orgDe: async (id) => conferir(await admin.from("membros").select("org_id").eq("usuario_id", id).maybeSingle())?.org_id ?? null,
    async apagarFotos(orgId) {
      for (const nome of ["vitrine", "fotos"]) {
        const bucket = admin.storage.from(nome);
        // Apagar encurta a lista, então a primeira página sempre traz os que faltam.
        for (;;) {
          const arquivos = conferir(await bucket.list(orgId, { limit: POR_PAGINA })) ?? [];
          if (arquivos.length === 0) break;
          conferir(await bucket.remove(arquivos.map((a) => `${orgId}/${a.name}`)));
        }
      }
    },
    async apagarOrganizacao(id) { conferir(await admin.rpc("excluir_organizacao", { p_usuario: id })); },
    async apagarConta(id) { conferir(await admin.auth.admin.deleteUser(id)); },
  });
});
