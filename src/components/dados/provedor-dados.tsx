"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { ErroDeUso, mensagemParaPessoa } from "@/application/erros";
import type { Repositorio } from "@/application/portas";
import { criarRepositorioMock } from "@/infrastructure/mock/repositorio-mock";

export interface Avisador {
  sucesso(texto: string): void;
  erro(texto: string): void;
}

const avisadorPadrao: Avisador = { sucesso: (t) => toast.success(t), erro: (t) => toast.error(t, { duration: 7000 }) };

interface ValorDados {
  repositorio: Repositorio | null;
  versao: number;
  alterou(): void;
  avisador: Avisador;
}

const ContextoDados = createContext<ValorDados | null>(null);

function registrarSeInesperado(erro: unknown) {
  if (!(erro instanceof ErroDeUso)) console.error("Erro inesperado", erro);
}

interface PropsProvedor {
  children: ReactNode;
  /** Troca a fonte dos dados; por padrão, o mock no localStorage do navegador. */
  criarRepositorio?: () => Repositorio;
  avisador?: Avisador;
}

// O repositório só existe no navegador: no servidor e na primeira renderização as consultas ainda estão carregando.
export function ProvedorDados({ children, criarRepositorio = () => criarRepositorioMock(localStorage), avisador = avisadorPadrao }: PropsProvedor) {
  const [repositorio] = useState(() => (typeof window === "undefined" ? null : criarRepositorio()));
  const [versao, setVersao] = useState(0);
  const alterou = useCallback(() => setVersao((v) => v + 1), []);
  const valor = useMemo(() => ({ repositorio, versao, alterou, avisador }), [repositorio, versao, alterou, avisador]);
  return <ContextoDados.Provider value={valor}>{children}</ContextoDados.Provider>;
}

function useDados(): ValorDados {
  const valor = useContext(ContextoDados);
  if (!valor) throw new Error("useDados precisa estar dentro de <ProvedorDados>.");
  return valor;
}

/** Avisos que não vêm de uma alteração de dados, como uma foto recusada. */
export const useAvisador = () => useDados().avisador;

export type EstadoConsulta<T> = { carregando: true; dados?: undefined; erro?: undefined } | { carregando: false; dados: T; erro?: undefined } | { carregando: false; dados?: undefined; erro: string };

/** Roda a consulta de novo a cada alteração feita pelo app ou quando as dependências mudam. */
export function useConsulta<T>(consulta: (repositorio: Repositorio) => Promise<T>, dependencias: readonly unknown[] = []): EstadoConsulta<T> {
  const { repositorio, versao } = useDados();
  const [estado, setEstado] = useState<EstadoConsulta<T>>({ carregando: true });

  useEffect(() => {
    if (!repositorio) return;
    let ativa = true;
    consulta(repositorio).then(
      (dados) => { if (ativa) setEstado({ carregando: false, dados }); },
      (erro: unknown) => {
        registrarSeInesperado(erro);
        if (ativa) setEstado({ carregando: false, erro: mensagemParaPessoa(erro) });
      },
    );
    return () => { ativa = false; };
    // A consulta é recriada a cada renderização; quem a chama declara do que ela depende.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [repositorio, versao, ...dependencias]);

  return estado;
}

export type ResultadoAcao<T> = { ok: true; resultado: T } | { ok: false };

/** Executa uma alteração, avisa a pessoa do resultado e faz as consultas da tela relerem. */
export function useAcao() {
  const { repositorio, alterou, avisador } = useDados();
  return useCallback(async <T,>(
    acao: (repositorio: Repositorio) => Promise<T>,
    sucesso?: string | ((resultado: T) => string),
  ): Promise<ResultadoAcao<T>> => {
    if (!repositorio) return { ok: false };
    try {
      const resultado = await acao(repositorio);
      alterou();
      if (sucesso) avisador.sucesso(typeof sucesso === "function" ? sucesso(resultado) : sucesso);
      return { ok: true, resultado };
    } catch (erro) {
      registrarSeInesperado(erro);
      avisador.erro(mensagemParaPessoa(erro));
      return { ok: false };
    }
  }, [repositorio, alterou, avisador]);
}
