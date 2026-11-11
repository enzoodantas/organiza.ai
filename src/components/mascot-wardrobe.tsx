"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { browserClient } from "@/lib/supabase/client";
import type { MascotPerson, OwnedItem, WardrobeItem } from "@/lib/mascots";
import { Mascot } from "./mascot";
import { mascotNames, mascotSpecies, type MascotSpecies } from "@/domain/mascots";
import { Button } from "./ui/button";

type Mutation = { kind: "species"; species: MascotSpecies } | { kind: "review" } | { kind: "buy"; item: string } | { kind: "equip"; item: string; wear: boolean };

export function MascotWardrobe({ userId, people, catalog, owned, coins, xp, reviewed }: {
  userId: string; people: MascotPerson[]; catalog: WardrobeItem[]; owned: OwnedItem[];
  coins: number; xp: number; reviewed: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [confirmItem, setConfirmItem] = useState<string | null>(null);
  const [reviewChecked, setReviewChecked] = useState(false);
  const me = people.find(person => person.id === userId);

  function mutate(action: Mutation) {
    setMessage(""); setError("");
    startTransition(async () => {
      try {
        const client = browserClient();
        const result = action.kind === "species" ? await client.rpc("select_mascot", { target_species: action.species })
          : action.kind === "review" ? await client.rpc("complete_mascot_review")
          : action.kind === "buy" ? await client.rpc("buy_mascot_item", { target_item: action.item })
          : await client.rpc("equip_mascot_item", { target_item: action.item, wear: action.wear });
        if (result.error) {
          setError(result.error.code === "23514" ? result.error.message : "Não foi possível salvar. Atualize e tente novamente.");
          return;
        }
        setMessage(action.kind === "species" ? "Mascote atualizado. Suas roupas e conquistas continuam com você."
          : action.kind === "review" ? result.data === false ? "Sua revisão desta semana já foi reconhecida." : "Cuidado reconhecido: +20 XP!"
          : action.kind === "buy" ? result.data === false ? "Essa peça já está no seu guarda-roupa." : "Peça comprada com moedas virtuais! Agora você pode vestir."
          : action.wear ? "Pronto! Seu mascote está de roupa nova." : "Peça guardada. Ela continua sua.");
        setConfirmItem(null);
        router.refresh();
      } catch { setError("A conexão falhou. Atualize para conferir se a ação foi salva antes de tentar novamente."); }
    });
  }

  return <>
    {message && <p role="status" className="prepared-note mb-4">{message}</p>}
    {error && <p role="alert" className="form-error mb-4">{error}</p>}
    <div className="mascot-cards">{people.map(person => <section className="panel mascot-profile" key={person.id}>
      <span className="small-tag">{person.id === userId ? "SEU COMPANHEIRO" : "NA MESMA JORNADA"}</span>
      <Mascot animal={person.mascot} name={person.display_name} items={person.items} />
      <h2>{person.display_name}</h2>
      {person.id === userId ? <div className="form-stack mt-4"><label htmlFor="mascot-species">Seu mascote</label><select id="mascot-species" disabled={pending} value={me?.mascot} onChange={event => mutate({ kind: "species", species: event.target.value as MascotSpecies })}>{mascotSpecies.map(species => <option key={species} value={species}>{mascotNames[species]}</option>)}</select><p className="footnote">A escolha é sua. Vocês podem usar a mesma espécie; roupas, moedas e XP são preservados.</p></div> : <p className="muted mt-3">Cada pessoa cuida do próprio mascote.</p>}
    </section>)}</div>
    <section className="panel mt-6" aria-labelledby="coins-title"><span className="small-tag">UM DEPÓSITO, UMA MOEDA</span><h2 id="coins-title" className="mt-3">Pequenos passos vestem seu mascote.</h2><div className="wardrobe-balance"><strong>{coins} moedas virtuais</strong><span>Nível {Math.floor(xp / 100) + 1} · {xp} XP</span></div><p className="muted">Cada novo aporte no Desafio rende 1 moeda, seja de R$ 1 ou de R$ 200. Acumule para escolher as peças que mais gostar.</p><p className="footnote mt-3">A moeda é individual. Cada número rende uma moeda por pessoa no desafio; reverter e reservar o mesmo número novamente não rende outra moeda. As moedas já recebidas continuam com você.</p><Link className="inline-block underline mt-4" href="/desafios">Abrir Desafio e fazer um aporte</Link></section>
    <section id="revisao" tabIndex={-1} className="panel mt-6" aria-labelledby="review-title">
      <span className="small-tag">UM CUIDADO POR SEMANA</span><h2 id="review-title" className="mt-3">Planejar também merece carinho.</h2>
      <p className="muted mt-3">Confira as estimativas, converse sobre o que mudou e reconheça esse cuidado. A revisão é uma confirmação sua, sem meta de gasto ou de economia.</p>
      <p className="footnote">Uma revisão por semana, de segunda a domingo no horário de Brasília: +20 XP. As moedas vêm dos aportes no Desafio. Sem perda de sequência ou punição por pausas.</p>
      <Link className="inline-block underline mt-4" href="/planejamento">Abrir planejamento</Link>
      {reviewed ? <p className="prepared-note mt-4">Sua revisão desta semana já foi reconhecida. Volte no seu ritmo na próxima semana.</p> : <div className="form-stack mt-4"><label className="review-check"><input type="checkbox" checked={reviewChecked} onChange={event => setReviewChecked(event.target.checked)} disabled={pending} />Revisei nosso planejamento nesta semana.</label><Button disabled={pending || !reviewChecked} onClick={() => mutate({ kind: "review" })}>Reconhecer revisão semanal</Button></div>}
    </section>
    <section className="panel mt-6" aria-labelledby="wardrobe-title"><span className="small-tag">PEQUENAS CONQUISTAS</span><h2 className="mt-3" id="wardrobe-title">Seu guarda-roupa</h2><p className="muted mt-3">Peças para os quatro tipos de mascote. Vista uma roupa e um chapéu por vez.</p>
      <div className="wardrobe-grid mt-6">{catalog.map(item => {
        const mine = owned.find(row => row.item_id === item.id);
        return <article className="wardrobe-item" key={item.id}><Mascot animal={me?.mascot ?? "cat"} items={[item.id]} /><h3>{item.name}</h3><p className="footnote">{item.slot === "hat" ? "Chapéu" : "Roupa"} · {mine ? "No seu guarda-roupa" : `${item.price} moedas virtuais`}</p>
          {mine ? <Button aria-label={`${mine.equipped ? "Guardar" : "Vestir"} ${item.name}`} variant="outline" disabled={pending} onClick={() => mutate({ kind: "equip", item: item.id, wear: !mine.equipped })}>{mine.equipped ? "Guardar" : "Vestir"}<span className="sr-only"> {item.name}</span></Button>
            : confirmItem === item.id ? <div className="form-stack"><p>Usar {item.price} moedas nesta peça?</p><Button aria-label={`Confirmar compra ${item.name}`} disabled={pending} onClick={() => mutate({ kind: "buy", item: item.id })}>Confirmar compra<span className="sr-only"> {item.name}</span></Button><Button variant="ghost" disabled={pending} onClick={() => setConfirmItem(null)}>Cancelar</Button></div>
            : <><p className="footnote" id={`price-help-${item.id}`}>{coins < item.price ? `${item.price - coins === 1 ? "Falta 1 moeda" : `Faltam ${item.price - coins} moedas`}. Cada novo aporte no Desafio rende 1 moeda.` : "Disponível com suas moedas virtuais."}</p><Button aria-label={`Comprar ${item.name}`} aria-describedby={`price-help-${item.id}`} variant="outline" disabled={pending || coins < item.price} onClick={() => setConfirmItem(item.id)}>Comprar<span className="sr-only"> {item.name}</span></Button></>}
        </article>;
      })}</div>
      <p className="footnote mt-6">Moedas são apenas virtuais: não usam seu saldo financeiro, não podem ser compradas com dinheiro, transferidas ou sacadas. As peças são cosméticas e não dão vantagens financeiras.</p>
    </section>
  </>;
}
