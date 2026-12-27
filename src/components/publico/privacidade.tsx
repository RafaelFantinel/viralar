"use client";

import type { ModoDados } from "@/application/portas";
import { useModo } from "@/components/dados/provedor-dados";
import { MARCA } from "@/domain/marca";
import { DIAS_GUARDA_ENCERRADAS, VERSAO_PRIVACIDADE } from "@/domain/privacidade";
import { ApagarDados } from "./apagar-dados";

interface Secao { titulo: string; itens: string[] }

const PEDIMOS: Secao = {
  titulo: "O que pedimos e para quê",
  itens: [
    "Quem quer adotar: nome, e-mail, WhatsApp, cidade, respostas sobre a casa e a rotina e uma mensagem opcional. Servem para a organização analisar o pedido e entrar em contato.",
    "ONGs e protetores: nome, tipo, cidade e apresentação, que aparecem na vitrine; responsável, e-mail e WhatsApp, que não aparecem.",
    "Lares temporários: nome, WhatsApp, bairro, cidade e observações, informados pela organização para saber quem pode receber animais.",
  ],
};

const QUEM_VE: Secao = {
  titulo: "Quem vê",
  itens: [
    "Seu pedido de adoção chega só à organização responsável pelo animal. As outras participantes da rede não recebem.",
    "A organização só compara suas respostas com outros animais dela se você marcar essa opção. Você pode pedir para retirar depois.",
    "A nota de compatibilidade é uma sugestão. Quem decide é uma pessoa da organização.",
  ],
};

const ONDE_FICAM: Secao = {
  titulo: "Onde ficam os dados",
  itens: [
    `Pedidos, animais, lares e contas ficam no Supabase, que guarda e processa esses dados para o ${MARCA}, como operador, em servidores na região de São Paulo.`,
    "O site é hospedado na Vercel, que recebe os dados técnicos de cada acesso, como o endereço IP.",
    "Quem entra no painel recebe um cookie de sessão, necessário para manter a conta conectada. Ele sai quando a pessoa usa “Sair ou trocar de conta”. Não usamos cookies de publicidade nem de medição de audiência.",
    "Favoritos ficam só neste navegador.",
  ],
};

const DIREITOS: Secao = {
  titulo: "Seus direitos",
  itens: [
    "A LGPD garante, entre outros, confirmar se há dados seus, acessar, corrigir, pedir a exclusão e retirar um consentimento.",
    "O formulário de adoção é só para maiores de 18 anos. Não inclua dados de crianças nem informações de saúde nos campos de texto.",
  ],
};

// Enquanto o modo não é conhecido (servidor e primeira renderização), a regra sai sem dizer quando a limpeza roda.
const QUANDO_APAGA: Record<ModoDados, string> = {
  demonstracao: `, na próxima vez que o ${MARCA} for aberto`,
  real: "",
};

function prazos(modo: ModoDados | null): Secao {
  return {
    titulo: "Por quanto tempo",
    itens: [
      `Pedidos encerrados são apagados ${DIAS_GUARDA_ENCERRADAS} dias depois do encerramento${modo ? QUANDO_APAGA[modo] : ""}.`,
      "Pedidos que viraram adoção ficam guardados com o histórico do animal, mesmo que ele seja devolvido.",
      "A organização pode apagar antes os dados de um interessado sem adoção em vigor ou de um lar.",
      "As respostas de “Encontrar meu par” ficam só nesta aba e somem quando ela é fechada.",
    ],
  };
}

const AVISO: Record<ModoDados, string> = {
  demonstracao: `O ${MARCA} é uma demonstração. O que você preenche fica só neste navegador e não chega a nenhuma organização. Por isso ainda não há um responsável pelo tratamento nem um canal de atendimento; os dois precisam constar aqui antes de o serviço receber dados reais.`,
  real: `Ainda não há um responsável pelo tratamento nem um canal de atendimento definidos para o ${MARCA}. Os dois precisam constar aqui antes de o serviço receber dados reais.`,
};

export function Privacidade() {
  const modo = useModo();
  const secoes = [PEDIMOS, QUEM_VE, ...(modo === "real" ? [ONDE_FICAM] : []), prazos(modo), DIREITOS];
  return (
    <div className="limite max-w-[46rem] pt-6 pb-20">
      <h1 className="text-[2.25rem] tracking-[-0.025em]">Aviso de privacidade</h1>
      <p className="mt-2 text-tinta-2">Versão de {VERSAO_PRIVACIDADE.split("-").reverse().join("/")}.</p>
      {modo && <p className="mt-5 rounded-raio bg-ambar-suave px-4 py-3 text-ambar">{AVISO[modo]}</p>}
      {secoes.map(({ titulo, itens }) => (
        <section key={titulo} className="mt-9">
          <h2>{titulo}</h2>
          <ul className="mt-3 grid list-disc gap-2 pl-5">{itens.map((item) => <li key={item}>{item}</li>)}</ul>
        </section>
      ))}
      <ApagarDados />
    </div>
  );
}
