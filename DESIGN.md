---
name: ViraLar
colors:
  tinta: "#14213d"
  tinta-2: "#46536e"
  papel: "#ffffff"
  fundo: "#f4f6f9"
  linha: "#dfe4ec"
  acao: "#cc420b"
  acao-escura: "#a83305"
  acao-suave: "#fdeee7"
typography:
  familia: Figtree
rounded:
  controle: 8px
  superficie: 12px
---

# Design

Padrão da categoria, a pedido do usuário (referências PetCare, PawMatch, painel de abrigo, Fixoria). Tokens em `css/base.css`.

- **Cor:** superfícies brancas sobre cinza frio, tinta marinho. Laranja só para ação principal, seleção e contadores. Marinho ocupa o hero e a chamada para ONGs.
- **Cor da organização:** azul `#2a6fdb`, âmbar `#c98500`, verde `#0f9372`. Fixa por organização em cards, barra da rede, menu e gráficos, sempre ao lado do nome. As três passaram na validação de daltonismo; as cores das organizações novas não foram validadas.
- **Status:** verde disponível, azul reservado, âmbar em tratamento, cinza indisponível, roxo adotado. Sempre com texto.
- **Tipo:** Figtree em tudo. Títulos 700 a 800, corpo 1rem, menor texto 0,8125rem.
- **Forma:** raio 8px em controles e 12px em superfícies; borda de 1px em repouso, sombra só em hover, diálogo e aviso.
- **Movimento:** 160 a 250ms, só para estado. Respeita `prefers-reduced-motion`.
- **Assinatura:** a barra da rede, proporcional aos animais de cada organização, que também filtra a vitrine.
