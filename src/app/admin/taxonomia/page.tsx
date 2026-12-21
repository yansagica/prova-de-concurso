"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

interface Disciplina { id: string; nome: string; slug: string; ordem: number; ativa: boolean }
interface Assunto { id: string; disciplina_id: string; parent_id: string | null; nome: string; slug: string; ordem: number; ativa: boolean }

export default function AdminTaxonomiaPage() {
  const [disciplinas, setDisciplinas] = useState<Disciplina[]>([]);
  const [assuntos, setAssuntos] = useState<Assunto[]>([]);
  const [novaDisciplina, setNovaDisciplina] = useState("");
  const [disciplinaId, setDisciplinaId] = useState("");
  const [parentId, setParentId] = useState("");
  const [novoAssunto, setNovoAssunto] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  async function carregar() {
    const res = await fetch("/api/admin/taxonomia");
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Erro ao carregar taxonomia.");
    setDisciplinas(data.disciplinas ?? []);
    setAssuntos(data.assuntos ?? []);
    if (!disciplinaId && data.disciplinas?.length) setDisciplinaId(data.disciplinas[0].id);
  }

  useEffect(() => { carregar().catch((e) => setErro(e.message)); }, []);

  const assuntosDaDisciplina = useMemo(
    () => assuntos.filter((a) => a.disciplina_id === disciplinaId),
    [assuntos, disciplinaId]
  );

  async function cadastrar(tipo: "disciplina" | "assunto") {
    setErro(null); setAviso(null);
    try {
      const res = await fetch("/api/admin/taxonomia", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(tipo === "disciplina"
          ? { tipo, nome: novaDisciplina }
          : { tipo, nome: novoAssunto, disciplinaId, parentId: parentId || null }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao cadastrar.");
      if (tipo === "disciplina") setNovaDisciplina(""); else setNovoAssunto("");
      setAviso("Cadastro salvo. Já pode ser usado na próxima migração.");
      await carregar();
    } catch (e) { setErro(e instanceof Error ? e.message : "Erro ao cadastrar."); }
  }

  async function alternar(tipo: "disciplina" | "assunto", id: string, ativa: boolean) {
    await fetch("/api/admin/taxonomia", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tipo, id, ativa: !ativa }),
    });
    await carregar();
  }

  const input = "h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none focus:border-blue-700 focus:ring-4 focus:ring-blue-700/10";
  const btn = "h-11 shrink-0 rounded-xl bg-blue-900 px-5 text-sm font-extrabold text-white hover:bg-blue-800";

  return (
    <main className="mx-auto max-w-6xl px-5 py-10">
      <Link href="/admin/importar" className="text-sm font-bold text-blue-800 hover:underline">← Voltar ao migrador</Link>
      <h1 className="mt-4 text-3xl font-extrabold tracking-tight">Taxonomia de assuntos</h1>
      <p className="mt-2 max-w-3xl text-slate-600">
        Cadastre aqui, antes da migração, as disciplinas e os assuntos que a IA pode usar.
        Durante a extração ela classifica cada questão somente dentro desta lista; se não encaixar,
        a questão fica pendente de classificação em vez de criar assunto novo sozinha.
      </p>
      {erro && <p className="mt-5 rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-700">{erro}</p>}
      {aviso && <p className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">{aviso}</p>}

      <section className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-extrabold">Nova disciplina</h2>
          <div className="mt-4 flex gap-3">
            <input className={input} value={novaDisciplina} onChange={(e) => setNovaDisciplina(e.target.value)} placeholder="Ex.: Direito Tributário" />
            <button className={btn} onClick={() => cadastrar("disciplina")}>Cadastrar</button>
          </div>
          <ul className="mt-6 space-y-2">
            {disciplinas.map((d) => (
              <li key={d.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                <span className={d.ativa ? "font-bold" : "font-bold text-slate-400 line-through"}>{d.nome}</span>
                <button className="text-xs font-extrabold text-blue-800" onClick={() => alternar("disciplina", d.id, d.ativa)}>
                  {d.ativa ? "Desativar" : "Ativar"}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-extrabold">Novo assunto / subassunto</h2>
          <label className="mt-4 block text-xs font-bold text-slate-600">Disciplina</label>
          <select className={input} value={disciplinaId} onChange={(e) => { setDisciplinaId(e.target.value); setParentId(""); }}>
            {disciplinas.map((d) => <option key={d.id} value={d.id}>{d.nome}</option>)}
          </select>
          <label className="mt-4 block text-xs font-bold text-slate-600">Assunto pai (opcional, para subassunto)</label>
          <select className={input} value={parentId} onChange={(e) => setParentId(e.target.value)}>
            <option value="">Sem pai — assunto principal</option>
            {assuntosDaDisciplina.filter((a) => !a.parent_id).map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}
          </select>
          <div className="mt-4 flex gap-3">
            <input className={input} value={novoAssunto} onChange={(e) => setNovoAssunto(e.target.value)} placeholder="Ex.: Direitos e Garantias Fundamentais" />
            <button className={btn} onClick={() => cadastrar("assunto")}>Cadastrar</button>
          </div>
          <ul className="mt-6 space-y-2">
            {assuntosDaDisciplina.map((a) => (
              <li key={a.id} className={`flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 ${a.parent_id ? "ml-6" : ""}`}>
                <span className={a.ativa ? "font-semibold" : "font-semibold text-slate-400 line-through"}>{a.parent_id ? "↳ " : ""}{a.nome}</span>
                <button className="text-xs font-extrabold text-blue-800" onClick={() => alternar("assunto", a.id, a.ativa)}>
                  {a.ativa ? "Desativar" : "Ativar"}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
