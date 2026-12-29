"use client";

import Link from "next/link";
import { useState } from "react";
import { CURRENT_RELEASE } from "@/domain/releases";
import { browserClient } from "@/lib/supabase/client";
import { Button } from "./ui/button";

export function ReleaseNotice({ initialRead, giftCoins }: { initialRead: boolean; giftCoins?: number }) {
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
    <h2 id="release-notice-title">Feliz Natal! 🎄</h2>
    {giftCoins && <p className="mt-3">Você ganhou <strong>{giftCoins} lelecoins</strong> de presente! Elas já estão na sua carteira.</p>}
    <p className="mt-3">Que cada passo de vocês dois aproxime o dia do sim. ❤️</p>
    <ul className="release-notice-list">
      <li>A arara colorida chegou com três conjuntos novos para todos os mascotes.</li>
      <li>O Desafio agora mostra a participação de cada um no total que vocês juntaram.</li>
    </ul>
    <div className="mt-4 flex flex-wrap items-center gap-4"><Button disabled={busy} onClick={() => void dismiss()}>{busy ? "Salvando…" : "Entendi"}</Button><Link className="underline" href="/mascotes">Ver mascotes e roupas</Link></div>
    {error && <p role="alert" className="form-error mt-3">{error}</p>}
  </section>;
}
