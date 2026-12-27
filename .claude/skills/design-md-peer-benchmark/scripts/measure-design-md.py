#!/usr/bin/env python3
"""Mede um DESIGN.md contra outros: palavras, secoes, cores e cobertura de topicos (pt e en)."""
import re
import statistics
import sys

TOPICOS = {
    'estado de foco': r'foco|focus',
    'desabilitado': r'desabilitad|disabled',
    'hover': r'hover',
    'responsivo': r'responsiv|breakpoint|mobile|\b390\b|\b1280\b',
    'contraste': r'contraste|contrast|wcag',
    'voz e tom': r'\bvoz\b|\btom\b|voice|tone|microcopy',
    'carregando e vazio': r'carregando|loading|vazio|empty state|skeleton',
    'navegacao': r'navega|navigation|\bmenu\b',
    'fotos e imagens': r'foto|imagem|imagery|photograph',
    'o que evitar': r'evitar|avoid|don.?t|anti-pattern|nao fazer',
    'prompts de agente': r'prompt',
}


def medir(caminho):
    with open(caminho, encoding='utf8') as arquivo:
        texto = arquivo.read()
    return {
        'palavras': len(texto.split()),
        'h2': len(re.findall(r'^## ', texto, re.M)),
        'h3': len(re.findall(r'^### ', texto, re.M)),
        'cores': len(set(re.findall(r'#[0-9a-fA-F]{6}\b', texto))),
        'topicos': {nome: bool(re.search(padrao, texto, re.I)) for nome, padrao in TOPICOS.items()},
    }


def main():
    if len(sys.argv) < 3:
        sys.exit('uso: measure-design-md.py ALVO.md PAR1.md [PAR2.md ...]')
    alvo, *pares = sys.argv[1:]
    doc = medir(alvo)
    outros = [medir(par) for par in pares]
    print(f'{len(outros)} sistemas de comparacao')
    for chave in ('palavras', 'h2', 'h3', 'cores'):
        valores = sorted(o[chave] for o in outros)
        acima = sum(valor < doc[chave] for valor in valores)
        print(f'{chave}: mediana {statistics.median(valores)} | alvo {doc[chave]} | alvo acima de {acima} de {len(valores)}')
    for nome in TOPICOS:
        cobertura = 100 * sum(o['topicos'][nome] for o in outros) / len(outros)
        print(f"{nome:20} pares {cobertura:4.0f}% | alvo {'sim' if doc['topicos'][nome] else 'nao'}")


if __name__ == '__main__':
    main()
