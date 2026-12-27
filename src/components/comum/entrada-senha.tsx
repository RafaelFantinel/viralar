"use client";

import { useLayoutEffect, useState, type ComponentProps } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ENTRADA } from "./formulario";

/** Campo de senha com o botão de olho. O Edge tem um olho próprio, escondido aqui para não aparecerem dois. */
export function EntradaSenha({ className, ...props }: Omit<ComponentProps<"input">, "type">) {
  const [visivel, setVisivel] = useState(false);
  // A página visitada continua montada: sem isto, a senha estaria à mostra ao voltar para ela.
  useLayoutEffect(() => () => setVisivel(false), []);
  const Icone = visivel ? EyeOff : Eye;
  return (
    <div className="relative">
      <input {...props} type={visivel ? "text" : "password"} autoCapitalize="none" spellCheck={false} className={cn(ENTRADA, "pr-12 [&::-ms-reveal]:hidden", className)} />
      <Button variant="icone" className="absolute inset-y-0 right-0 my-auto hover:bg-transparent" aria-label={visivel ? "Ocultar senha" : "Mostrar senha"} aria-controls={props.id} onClick={() => setVisivel(!visivel)}>
        <Icone aria-hidden />
      </Button>
    </div>
  );
}
