"use client"

import { Toaster as Sonner, type ToasterProps } from "sonner"
import { CircleCheckIcon, TriangleAlertIcon } from "lucide-react"

// Avisos no visual do protótipo: marinho para sucesso, vermelho-escuro para erro, no canto inferior direito.
const Toaster = (props: ToasterProps) => (
  <Sonner
    position="bottom-right"
    icons={{
      success: <CircleCheckIcon className="size-[1.125em] text-[#7fe0a4]" />,
      error: <TriangleAlertIcon className="size-[1.125em] text-[#ffc9c4]" />,
    }}
    toastOptions={{
      unstyled: true,
      classNames: {
        toast: "flex w-[min(24rem,calc(100vw-2rem))] items-start gap-2.5 rounded-raio bg-tinta px-4 py-3.5 text-[0.9375rem] font-medium text-white shadow-sombra",
        error: "bg-vermelho-escuro",
        icon: "mt-[0.15em]",
      },
    }}
    {...props}
  />
)

export { Toaster }
