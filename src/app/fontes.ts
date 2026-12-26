import localFont from "next/font/local";

// Dois arquivos da Figtree, cada um com o seu intervalo de caracteres, sob o mesmo nome de família.
export const figtreeLatin = localFont({
  src: "./fontes/figtree-latin.woff2",
  weight: "300 900",
  display: "swap",
  declarations: [
    { prop: "font-family", value: "Figtree" },
    { prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2212, U+FFFD" },
  ],
});

export const figtreeLatinExt = localFont({
  src: "./fontes/figtree-latin-ext.woff2",
  weight: "300 900",
  display: "swap",
  preload: false,
  declarations: [
    { prop: "font-family", value: "Figtree" },
    { prop: "unicode-range", value: "U+0100-02BA, U+1E00-1E9F, U+20A0-20AB, U+20AD-20C4" },
  ],
});
