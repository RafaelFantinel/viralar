import { captchaValido } from "../_shared/captcha.ts";
import { tratarInteresse } from "../_shared/enviar-interesse.ts";
import { criarAdmin, lerSegredo, servir } from "../_shared/servir.ts";

servir((corpo) => tratarInteresse(corpo, {
  captchaValido: (token) => captchaValido(lerSegredo("TURNSTILE_SECRET_KEY"), token),
  gravar: (pedido) => criarAdmin().rpc("enviar_interesse", pedido),
}));
