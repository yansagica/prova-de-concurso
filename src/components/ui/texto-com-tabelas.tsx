"use client";

import React from "react";

interface TextoComTabelasProps {
  texto: string;
  className?: string;
}

function parseLinhaTabela(linha: string): string[] {
  return linha
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((c) => c.trim());
}

function isLinhaSeparadora(linha: string): boolean {
  const celulas = parseLinhaTabela(linha);
  return celulas.length > 0 && celulas.every((c) => /^:?-{2,}:?$/.test(c));
}

/**
 * Renderiza texto preservando quebras de linha e convertendo tabelas Markdown
 * (mesmo quando vêm em uma única linha com `| |`) em tabelas HTML estilizadas.
 */
export function TextoComTabelas({ texto, className }: TextoComTabelasProps) {
  // Normaliza separadores de tabela que vieram colados na mesma linha: `| |` -> `|\n|`
  const normalizado = texto.replace(/\|\s+\|(?=\s*[^|\n])/g, "|\n|");

  const linhas = normalizado.split(/\r?\n/);
  const blocos: Array<
    | { tipo: "texto"; conteudo: string }
    | { tipo: "tabela"; cabecalho: string[]; linhas: string[][] }
  > = [];

  let i = 0;
  while (i < linhas.length) {
    const linhaAtual = linhas[i].trim();

    // Detecta início de tabela Markdown: linha com `|` seguida de linha separadora `| --- |`
    if (
      linhaAtual.startsWith("|") &&
      linhaAtual.endsWith("|") &&
      i + 1 < linhas.length &&
      isLinhaSeparadora(linhas[i + 1])
    ) {
      const cabecalho = parseLinhaTabela(linhaAtual);
      i += 2; // pula cabeçalho e separador
      const corpo: string[][] = [];
      while (i < linhas.length) {
        const l = linhas[i].trim();
        if (l.startsWith("|") && l.endsWith("|")) {
          corpo.push(parseLinhaTabela(l));
          i++;
        } else {
          break;
        }
      }
      blocos.push({ tipo: "tabela", cabecalho, linhas: corpo });
      continue;
    }

    // Acumula linhas de texto comuns
    const ultimo = blocos[blocos.length - 1];
    if (ultimo && ultimo.tipo === "texto") {
      ultimo.conteudo += (ultimo.conteudo ? "\n" : "") + linhas[i];
    } else {
      blocos.push({ tipo: "texto", conteudo: linhas[i] });
    }
    i++;
  }

  return (
    <div className={className}>
      {blocos.map((bloco, idx) => {
        if (bloco.tipo === "tabela") {
          return (
            <div
              key={idx}
              className="my-3 overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-2xs"
            >
              <table className="w-full border-collapse text-left text-xs">
                <thead className="bg-slate-100 text-slate-800">
                  <tr>
                    {bloco.cabecalho.map((col, cIdx) => (
                      <th
                        key={cIdx}
                        className="border-b border-r border-slate-200 px-3 py-2 font-bold last:border-r-0"
                      >
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {bloco.linhas.map((row, rIdx) => (
                    <tr
                      key={rIdx}
                      className="border-b border-slate-100 last:border-b-0 odd:bg-white even:bg-slate-50/50"
                    >
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className="border-r border-slate-100 px-3 py-2 text-slate-700 last:border-r-0"
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        if (!bloco.conteudo.trim()) return null;

        return (
          <p key={idx} className="whitespace-pre-line">
            {bloco.conteudo.trim()}
          </p>
        );
      })}
    </div>
  );
}
