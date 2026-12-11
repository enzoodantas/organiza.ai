"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { browserClient } from "@/lib/supabase/client";
import type { MascotPerson } from "@/lib/mascots";
import { AffectionateMascot } from "./affectionate-mascot";
import { LelecoinBalance } from "./lelecoin";
import { mascotNames, mascotSpecies, type MascotSpecies } from "@/domain/mascots";
import { Button } from "./ui/button";

type Mutation = { kind: "species"; species: MascotSpecies } | { kind: "review" };

export function MascotWardrobe({ userId, people, coins, xp, reviewed }: {
  userId: string; people: MascotPerson[];
  coins: number; xp: number; reviewed: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [reviewChecked, setReviewChecked] = useState(false);
  const me = people.find(person => person.id === userId);
  const orderedPeople = me ? [me, ...people.filter(person => person.id !== userId)] : people;

  function mutate(action: Mutation) {
    setMessage(""); setError("");
    startTransition(async () => {
      try {
        const client = browserClient();
        const result = action.kind === "species" ? await client.rpc("select_mascot", { target_species: action.species })
          : await client.rpc("complete_mascot_review");
        if (result.error) {
          setError(result.error.code === "23514" ? result.error.message : "Não foi possível salvar. Atualize e tente novamente.");
          return;
        }
        setMessage(action.kind === "species" ? "Mascote atualizado. Suas roupas e lelecoins continuam com você."
          : result.data === false ? "Sua revisão desta semana já foi reconhecida." : "Cuidado reconhecido: +20 XP!");
        router.refresh();
      } catch { setError("A conexão falhou. Atualize para conferir se a ação foi salva antes de tentar novamente."); }
    });
  }

  return <>
    {message && <p role="status" className="prepared-note mb-4">{message}</p>}
    {error && <p role="alert" className="form-error mb-4">{error}</p>}
    <div className="mascot-cards">{orderedPeople.map(person => <section className="panel mascot-profile" key={person.id}>
      <span className="small-tag">{person.id === userId ? "SEU COMPANHEIRO" : "NA MESMA JORNADA"}</span>
      <AffectionateMascot animal={person.mascot} name={person.display_name} items={person.items} />
      <h2>{person.display_name}</h2>
      {person.id === userId && <div className="mascot-closet-entry"><LelecoinBalance coins={coins} /><Button asChild><Link href="/mascotes/guarda-roupa">Abrir guarda-roupa</Link></Button></div>}
      {person.id === userId ? <div className="form-stack mt-4"><label htmlFor="mascot-species">Seu mascote</label><select id="mascot-species" disabled={pending} value={person.mascot} onChange={event => mutate({ kind: "species", species: event.target.value as MascotSpecies })}>{mascotSpecies.map(species => <option key={species} value={species}>{mascotNames[species]}</option>)}</select><p className="footnote">A escolha é sua. Vocês podem usar a mesma espécie; roupas, lelecoins e XP são preservados.</p></div> : <p className="muted mt-3">Cada pessoa cuida do próprio mascote.</p>}
    </section>)}</div>
    <section className="panel mt-6" aria-labelledby="coins-title"><span className="small-tag">UM NÚMERO, UMA LELECOIN</span><h2 id="coins-title" className="mt-3">Pequenos passos vestem seu mascote.</h2><div className="wardrobe-balance"><span>Nível {Math.floor(xp / 100) + 1} · {xp} XP</span></div><p className="muted">Cada novo número riscado no Desafio rende 1 lelecoin, seja de R$ 1 ou de R$ 200. Acumule para escolher as peças que mais gostar.</p><p className="footnote mt-3">A lelecoin é individual. Cada número rende uma lelecoin por pessoa no desafio; desfazer e riscar o mesmo número novamente não rende outra lelecoin. As lelecoins já recebidas continuam com você.</p><Link className="inline-block underline mt-4" href="/desafios">Abrir Desafio e riscar um número</Link></section>
    <section id="revisao" tabIndex={-1} className="panel mt-6" aria-labelledby="review-title">
      <span className="small-tag">UM CUIDADO POR SEMANA</span><h2 id="review-title" className="mt-3">Planejar também merece carinho.</h2>
      <p className="muted mt-3">Confira as estimativas, converse sobre o que mudou e reconheça esse cuidado. A revisão é uma confirmação sua, sem meta de gasto ou de economia.</p>
      <p className="footnote">Uma revisão por semana, de segunda a domingo no horário de Brasília: +20 XP. As lelecoins vêm dos números riscados no Desafio. Sem perda de sequência ou punição por pausas.</p>
      <Link className="inline-block underline mt-4" href="/planejamento">Abrir planejamento</Link>
      {reviewed ? <p className="prepared-note mt-4">Sua revisão desta semana já foi reconhecida. Volte no seu ritmo na próxima semana.</p> : <div className="form-stack mt-4"><label className="review-check"><input type="checkbox" checked={reviewChecked} onChange={event => setReviewChecked(event.target.checked)} disabled={pending} />Revisei nosso planejamento nesta semana.</label><Button disabled={pending || !reviewChecked} onClick={() => mutate({ kind: "review" })}>Reconhecer revisão semanal</Button></div>}
    </section>
  </>;
}
