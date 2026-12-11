"use client";

import Link from "next/link";
import { useState } from "react";
import { CURRENT_RELEASE } from "@/domain/releases";
import { browserClient } from "@/lib/supabase/client";
import { Button } from "./ui/button";

export function ReleaseNotice({ initialRead }: { initialRead: boolean }) {
  const [read, setRead] = useState(initialRead);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (read) return null;
  async function dismiss() {
    setBusy(true); setError("");
    try {
      const result = await browserClient().rpc("dismiss_app_announcement", { notice_version: CURRENT_RELEASE });
      if (result.error) throw new Error();
      setRead(true);
    } catch { setError("Não foi possível marcar o aviso como lido. Tente novamente."); }
    finally { setBusy(false); }
  }
  return <section className="panel release-notice mb-6" aria-labelledby="release-notice-title">
    <span className="small-tag">NOVA VERSÃO · NOVIDADES PARA VOCÊS</span>
    <h2 id="release-notice-title" className="mt-3">Dinheiro livre, desafio e novos companheiros.</h2>
    <ul className="release-notice-list">
      <li>O Saldo livre é para passeios, compras e outros usos. Riscar números soma apenas no desafio.</li>
      <li>O guarda-roupa ganhou uma tela própria para experimentar, comprar e vestir usando lelecoins.</li>
      <li>A raposinha chegou! Agora são cinco mascotes para escolher.</li>
      <li>O guarda-roupa ganhou o vestido da Bela, o traje do Wolverine e a roupa do Mickey.</li>
    </ul>
    <div className="mt-4 flex flex-wrap items-center gap-4"><Button disabled={busy} onClick={() => void dismiss()}>{busy ? "Salvando…" : "Entendi"}</Button><Link className="underline" href="/mascotes">Ver mascotes e roupas</Link></div>
    {error && <p role="alert" className="form-error mt-3">{error}</p>}
  </section>;
}
