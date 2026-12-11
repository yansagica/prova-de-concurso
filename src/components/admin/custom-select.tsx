"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";

export interface SelectOptionItem {
  value: string;
  label: string;
  sublabel?: string;
  badge?: string;
}

interface CustomSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOptionItem[];
  placeholder?: string;
  searchable?: boolean;
  disabled?: boolean;
  size?: "sm" | "md";
}

export function CustomSelect({
  value,
  onChange,
  options,
  placeholder = "Selecione...",
  searchable = false,
  disabled = false,
  size = "md",
}: CustomSelectProps) {
  const [aberto, setAberto] = useState(false);
  const [busca, setBusca] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  const selecionado = useMemo(
    () => options.find((opt) => opt.value === value) ?? null,
    [options, value]
  );

  const opcoesFiltradas = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return options;
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(termo) ||
        (opt.sublabel && opt.sublabel.toLowerCase().includes(termo))
    );
  }, [options, busca]);

  useEffect(() => {
    function handleClickFora(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setAberto(false);
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setAberto(false);
      }
    }

    if (aberto) {
      document.addEventListener("mousedown", handleClickFora);
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickFora);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [aberto]);

  const heightClass = size === "sm" ? "h-9 px-2.5 text-xs" : "h-10.5 px-3.5 text-sm";

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          if (!disabled) {
            setAberto((prev) => !prev);
            setBusca("");
          }
        }}
        className={`flex w-full items-center justify-between gap-2 rounded-xl border bg-white text-left transition ${heightClass} ${
          aberto
            ? "border-blue-600 ring-4 ring-blue-600/10"
            : "border-slate-200/90 shadow-2xs hover:border-slate-300 hover:bg-slate-50/40"
        } disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-60`}
      >
        <span className="flex min-w-0 items-center gap-2">
          <span
            className={`truncate ${
              selecionado
                ? "font-semibold text-slate-800"
                : "font-normal text-slate-400"
            }`}
          >
            {selecionado ? selecionado.label : placeholder}
          </span>
          {selecionado?.badge && (
            <span className="shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-600">
              {selecionado.badge}
            </span>
          )}
        </span>

        <ChevronDown
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
            aberto ? "rotate-180 text-blue-700" : ""
          }`}
        />
      </button>

      {aberto && (
        <div className="absolute left-0 right-0 z-40 mt-1.5 min-w-52 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10">
          {(searchable || options.length > 8) && (
            <div className="border-b border-slate-100 p-2">
              <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5">
                <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                <input
                  type="text"
                  autoFocus
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                  placeholder="Filtrar opção..."
                  className="w-full bg-transparent text-xs text-slate-800 outline-none placeholder:text-slate-400"
                />
              </div>
            </div>
          )}

          <div className="max-h-60 overflow-y-auto p-1.5">
            {opcoesFiltradas.length === 0 ? (
              <p className="px-3 py-4 text-center text-xs text-slate-400">
                Nenhuma opção encontrada.
              </p>
            ) : (
              opcoesFiltradas.map((opt) => {
                const ativo = opt.value === value;
                return (
                  <button
                    key={opt.value || "__empty__"}
                    type="button"
                    onClick={() => {
                      onChange(opt.value);
                      setAberto(false);
                    }}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition ${
                      ativo
                        ? "bg-blue-50 font-bold text-blue-900"
                        : "font-medium text-slate-700 hover:bg-slate-100/80"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate">{opt.label}</span>
                        {opt.badge && (
                          <span
                            className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                              ativo
                                ? "bg-blue-100 text-blue-800"
                                : "bg-slate-100 text-slate-500"
                            }`}
                          >
                            {opt.badge}
                          </span>
                        )}
                      </div>
                      {opt.sublabel && (
                        <p className="mt-0.5 truncate text-[11px] font-normal text-slate-400">
                          {opt.sublabel}
                        </p>
                      )}
                    </div>

                    {ativo && (
                      <Check className="h-3.5 w-3.5 shrink-0 text-blue-700" />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
