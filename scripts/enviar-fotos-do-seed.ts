// Envia as fotos fictícias ao Storage local. Uso: npm run seed:fotos, depois de `npx supabase start` ou `db reset`.
// Apaga dos buckets o que não é do seed, então só fala com o banco local, com a chave que o CLI informa na hora.
import { execFileSync } from "node:child_process";
import { createClient } from "@supabase/supabase-js";
import { criarDadosIniciais } from "../tests/apoio/mock/dados-iniciais";
import { sincronizarFotosDoSeed } from "./fotos-do-seed";

const status = JSON.parse(execFileSync("npx", ["supabase", "status", "-o", "json"], { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] })) as { API_URL: string; SECRET_KEY: string };
const admin = createClient(status.API_URL, status.SECRET_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
await sincronizarFotosDoSeed(admin, criarDadosIniciais(Date.now()).animais);
console.log("Fotos do seed no Storage local.");
