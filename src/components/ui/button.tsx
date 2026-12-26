import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

// Variantes ajustadas ao botão do protótipo aprovado (.botao, .primario, .perigo, .discreto, .botao-icone).
const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-raio border font-semibold leading-[1.2] no-underline transition-[background-color,border-color,transform] duration-160 ease-suave active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[1.125em]",
  {
    variants: {
      variant: {
        padrao: "border-linha-media bg-papel text-tinta hover:border-linha-forte hover:bg-fundo",
        primario: "border-acao bg-acao text-white hover:border-acao-escura hover:bg-acao-escura",
        perigo: "border-vermelho bg-vermelho text-white hover:bg-vermelho-escuro",
        discreto: "border-transparent bg-transparent text-tinta hover:bg-cinza-suave",
        icone: "relative size-11 border-0 bg-transparent p-0 text-tinta-2 hover:bg-cinza-suave hover:text-tinta",
      },
      size: {
        default: "min-h-11 px-4 py-2 text-[0.9375rem]",
        sm: "min-h-[2.375rem] px-3 py-1 text-[0.9375rem]",
        icone: "",
      },
    },
    compoundVariants: [{ variant: "icone", className: "min-h-0 px-0 py-0" }],
    defaultVariants: { variant: "padrao", size: "default" },
  }
)

function Button({
  className,
  variant = "padrao",
  size = "default",
  asChild = false,
  type,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size: variant === "icone" ? "icone" : size, className }))}
      type={asChild ? undefined : (type ?? "button")}
      {...props}
    />
  )
}

export { Button, buttonVariants }
