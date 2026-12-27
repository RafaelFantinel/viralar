import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { criarClienteServidor, destinoDoLink } from "@/infrastructure/supabase/servidor";

// Abre os links dos e-mails de confirmação e de senha nova, em qualquer navegador.
export async function GET(request: NextRequest) {
  const pote = await cookies();
  const cliente = criarClienteServidor({
    ler: () => pote.getAll(),
    gravar: (lista) => lista.forEach(({ name, value, options }) => pote.set(name, value, options)),
  });
  const { searchParams } = request.nextUrl;
  const destino = await destinoDoLink(cliente, searchParams.get("token_hash"), searchParams.get("type"));
  return NextResponse.redirect(new URL(destino, request.nextUrl.origin));
}
