"use client";
import { listContributions } from "@/lib/finance/queries";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { browserClient } from "@/lib/supabase/client";
import { challengeTotalCents } from "@/domain/challenge";
import { moneyFromCents } from "@/domain/finance";
import { type NumberContribution } from "@/lib/finance/records";
import { LelecoinIcon } from "./lelecoin";
import { Button } from "./ui/button";
import { ChallengeForecast } from "./challenge-forecast";
import { ParticipantShare } from "./participant-share";
import { Empty, PageHeading, Progress } from "./primitives";

export function RealChallengeView({ relationshipId, names, initialContributions, initialCampaignId }: {
  relationshipId: string;
  names: Record<string, string>;
  initialContributions: NumberContribution[];
  initialCampaignId: string | null;
}) {
  const [contributions, setContributions] = useState(initialContributions);
  const [campaignId, setCampaignId] = useState(initialCampaignId);
  const [selected, setSelected] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const reservationForm = useRef<HTMLElement>(null);
  const numberGrid = useRef<HTMLDivElement>(null);
  const request = useRef<{ fingerprint: string; key: string } | null>(null);
  const active = contributions.filter(item => !item.reversed_at);
  const activeSlots = new Set(active.map(item => item.slot));
  const saved = active.reduce((sum, item) => sum + BigInt(item.amount_cents), 0n);

  async function refresh() {
    const supabase = browserClient();
    const result = await listContributions(supabase, relationshipId);
    if (result.error) throw new Error("Não foi possível atualizar o desafio. Recarregue a página.");
    setContributions((result.data ?? []) as NumberContribution[]);
  }

  async function reserve(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const number = Number(selected);
    if (!Number.isInteger(number) || number < 1 || number > 200) { setError("Escolha um número de 1 a 200."); return; }
    if (activeSlots.has(number)) { setError("Este número já está riscado."); return; }
    setBusy(true); setError(""); setNotice("");
    try {
      const supabase = browserClient();
      let currentCampaign = campaignId;
      if (!currentCampaign) {
        const { data: created, error: campaignError } = await supabase.rpc("ensure_number_campaign", { target_relationship: relationshipId });
        if (campaignError || !created) throw new Error("Não foi possível preparar a meta. Tente novamente.");
        currentCampaign = String(created);
        setCampaignId(currentCampaign);
      }
      const fingerprint = `${currentCampaign}:${number}`;
      if (request.current?.fingerprint !== fingerprint)
        request.current = { fingerprint, key: crypto.randomUUID() };
      const { error: reserveError } = await supabase.rpc("mark_challenge_number", {
        target_relationship: relationshipId,
        target_campaign: currentCampaign,
        selected_slot: number,
        request_key: request.current.key,
      });
      if (reserveError) {
        if (reserveError.code === "23505") throw new Error("Este número já foi riscado. Atualize a página.");
        throw new Error("Não foi possível riscar o número. Tente novamente.");
      }
      await refresh();
      request.current = null;
      setSelected("");
      setNotice(`Número ${number} riscado. Seu saldo livre não mudou. A primeira marcação deste número por você rende 1 lelecoin para seu mascote.`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Não foi possível riscar o número.");
    } finally { setBusy(false); }
  }

  async function reverse(item: NumberContribution) {
    if (busy || !window.confirm(`Desfazer o número ${item.slot} no desafio? O total do desafio será reduzido e o saldo livre não mudará. O histórico será preservado.`)) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const { error: reverseError } = await browserClient().rpc("reverse_number", { contribution_id: item.id });
      if (reverseError) throw new Error("Não foi possível desfazer esse número.");
      await refresh();
      setNotice("Número desfeito no desafio; o Saldo livre não mudou.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Não foi possível atualizar a meta.");
    } finally { setBusy(false); }
  }

  return <>
    <PageHeading eyebrow="NOSSO SIM, UM PASSO POR VEZ" title="Desafio dos R$ 20.100" description="Cada número riscado soma seu valor ao desafio, separado do dinheiro livre para vocês usarem." />
    <section className="panel">
      <div className="goal-value"><strong>{moneyFromCents(saved)}</strong><span>de {moneyFromCents(challengeTotalCents)}</span></div>
      <Progress value={Number(saved) / challengeTotalCents * 100} label="Progresso conjunto" />
      <div className="participant-progress">
          {Object.entries(names).map(([id, name]) => {
            const amount = active.filter(item => item.participant_id === id)
              .reduce((sum, item) => sum + BigInt(item.amount_cents), 0n);
            return <ParticipantShare key={id} name={name} amount={Number(amount)} total={Number(saved)} />;
          })}
          <span>{activeSlots.size}/200 números</span>
      </div>
      <ChallengeForecast active={active.map(item => ({ date: item.created_at, cents: Number(item.amount_cents) }))} />
      <section className="prepared-note challenge-reward mt-4" aria-labelledby="challenge-reward-title">
        <h2 id="challenge-reward-title"><LelecoinIcon />Lelecoins do desafio</h2>
        <div>
          <p>Cada pessoa ganha <strong>1 lelecoin por número riscado</strong>, independentemente do valor.</p>
          <p>Desfazer e riscar o mesmo número novamente não rende outra moeda.</p>
        </div>
        <Button asChild variant="outline"><Link href="/mascotes/guarda-roupa">Ver guarda-roupa</Link></Button>
      </section>
      <p className="footnote">Saldo do desafio: soma dos números riscados. Riscar ou desfazer um número não altera o Saldo livre, nem cria receitas ou despesas.</p>
    </section>
    {error && <p role="alert" className="form-error mt-6">{error}</p>}
    {notice && <p role="status" className="form-success mt-6">{notice}</p>}
    <div className="finance-columns mt-6">
      <section className="panel"><h2>O mapa do nosso objetivo</h2><p className="muted mb-5">Cada número vale seu valor em reais. Verde indica um número riscado.</p>
        <div ref={numberGrid} className="number-grid">{Array.from({ length: 200 }, (_, index) => index + 1).map(number =>
          <button key={number} type="button" className={`${activeSlots.has(number) ? "filled" : ""} ${selected === String(number) ? "selected" : ""}`}
            disabled={activeSlots.has(number)} aria-label={`${number} reais: ${activeSlots.has(number) ? "riscado" : "selecionar"}`}
            aria-pressed={selected === String(number)} onClick={() => { setSelected(String(number)); setError(""); setNotice(""); reservationForm.current?.focus(); }}>{number}</button>)}</div>
      </section>
      <div className="space-y-6">
        <section ref={reservationForm} tabIndex={-1} className="panel reservation-form" aria-labelledby="reservation-title"><h2 id="reservation-title">Riscar um número</h2>
          {Number.isInteger(Number(selected)) && Number(selected) >= 1 && Number(selected) <= 200 && <p role="status" className="prepared-note mt-4">Selecionado: {moneyFromCents(Number(selected) * 100)}. Confirme para somar esse valor ao desafio.</p>}
          <button type="button" className="text-link mt-3" onClick={() => (numberGrid.current?.querySelector<HTMLButtonElement>('button[aria-pressed="true"]') ?? numberGrid.current?.querySelector<HTMLButtonElement>('button:not(:disabled)'))?.focus()}>Voltar aos números</button>
          <form className="form-stack" onSubmit={reserve}>
            <label>Número de 1 a 200<input name="number" type="number" min={1} max={200} step={1} required inputMode="numeric" value={selected} onChange={event => setSelected(event.target.value)} /></label>
            <p className="footnote">O desafio tem seu próprio acumulado. Seu Saldo livre permanece disponível para passeios, compras e outros usos.</p>
            <Button disabled={busy}>{busy ? "Registrando…" : "Confirmar número"}</Button>
          </form>
        </section>
        <section className="panel"><h2>Histórico do desafio</h2>
          {!contributions.length ? <Empty>O primeiro número ainda não foi riscado.</Empty> :
            <ul className="contribution-list">{contributions.map(item => <li key={item.id}>
              <div>
                <strong>{moneyFromCents(item.amount_cents)}</strong>
                <small>Número {item.slot} · {names[item.participant_id] ?? "Participante"}</small>
                <small><time dateTime={item.created_at}>{new Date(item.created_at).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" })}</time></small>
              </div>
              {item.reversed_at ? <small>Revertido</small> :
                <Button type="button" variant="ghost" disabled={busy} onClick={() => reverse(item)}>Reverter</Button>}</li>)}</ul>}
        </section>
      </div>
    </div>
  </>;
}
