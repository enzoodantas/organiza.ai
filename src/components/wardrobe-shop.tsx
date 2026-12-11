"use client";

import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { browserClient } from "@/lib/supabase/client";
import type { MascotPerson, OwnedItem, WardrobeItem } from "@/lib/mascots";
import { Mascot } from "./mascot";
import { AffectionateMascot } from "./affectionate-mascot";
import { LelecoinBalance, LelecoinIcon } from "./lelecoin";
import { Button } from "./ui/button";

export function WardrobeShop({ person, catalog, owned, coins }: {
  person: MascotPerson; catalog: WardrobeItem[]; owned: OwnedItem[]; coins: number;
}) {
  const router = useRouter();
  const [category, setCategory] = useState("outfit");
  const [onlyOwned, setOnlyOwned] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const stage = useRef<HTMLElement>(null);
  const item = catalog.find(item => item.id === selected);
  const mine = owned.find(row => row.item_id === selected);
  const preview = item ? [...person.items.filter(id => catalog.find(row => row.id === id)?.slot !== item.slot), item.id] : person.items;
  const visible = catalog.filter(row => row.slot === category && (!onlyOwned || owned.some(item => item.item_id === row.id)));
  const missing = item ? Math.max(0, item.price - coins) : 0;

  function select(id: string | null) {
    setSelected(id); setConfirm(false); setMessage(""); setError("");
  }
  function save(action: "buy" | "wear" | "store") {
    if (!item || pending) return;
    const selectedItem = item;
    setMessage(""); setError("");
    startTransition(async () => {
      try {
        const client = browserClient();
        const result = action === "buy"
          ? await client.rpc("buy_mascot_item", { target_item: selectedItem.id })
          : await client.rpc("equip_mascot_item", { target_item: selectedItem.id, wear: action === "wear" });
        if (result.error) {
          setError(result.error.code === "23514" ? "Lelecoins insuficientes ou peça indisponível. Atualize a página e confira seu saldo." : "Não foi possível salvar. Tente novamente.");
          return;
        }
        setConfirm(false);
        setMessage(action === "buy" ? `${selectedItem.name} agora é sua! Toque em Vestir para usar.`
          : action === "wear" ? `${selectedItem.name}: seu mascote está de roupa nova!` : "Peça guardada. Ela continua sua.");
        if (action === "store") setSelected(null);
        router.refresh();
      } catch { setError("A conexão falhou. Atualize a página para conferir sua compra ou seu visual."); }
    });
  }

  return <div className="wardrobe-shop">
    <div className="shop-topline"><Link className="text-link" href="/mascotes">← Meus mascotes</Link><LelecoinBalance coins={coins} /></div>
    <div className="shop-layout">
      <section ref={stage} className="panel shop-stage" aria-labelledby="shop-preview-title">
        <span className="small-tag">{item ? "EXPERIMENTE NO SEU MASCOTE" : "SEU VISUAL ATUAL"}</span>
        <div className="shop-mascot-scene"><AffectionateMascot animal={person.mascot} name={person.display_name} items={preview} /><span className="shop-stage-ground" /></div>
        <h2 id="shop-preview-title">{item?.name ?? "Vamos escolher uma roupinha?"}</h2>
        {item ? <div className="shop-item-actions">
          <p className="footnote">{mine?.equipped ? "Você está usando esta peça." : mine ? "Essa peça já é sua. Pode vestir!" : "Prévia gratuita. Sua aparência só muda quando você vestir."}</p>
          {mine ? <Button disabled={pending} aria-label={`${mine.equipped ? "Guardar" : "Vestir"} ${item.name}`} onClick={() => save(mine.equipped ? "store" : "wear")}>{mine.equipped ? "Guardar" : "Vestir"}</Button>
            : confirm ? <div className="shop-confirm"><p>Usar {item.price} lelecoins nesta peça?</p><Button disabled={pending} aria-label={`Confirmar compra ${item.name}`} onClick={() => save("buy")}>Confirmar compra</Button><Button variant="ghost" disabled={pending} onClick={() => setConfirm(false)}>Cancelar</Button></div>
            : <><Button disabled={pending || missing > 0} aria-label={`Comprar ${item.name}`} onClick={() => setConfirm(true)}><LelecoinIcon />Comprar por {item.price}</Button>{missing > 0 && <p className="footnote">{missing === 1 ? "Falta 1 lelecoin" : `Faltam ${missing} lelecoins`}. Cada novo número no desafio rende 1 lelecoin.</p>}</>}
          <button type="button" className="text-link" disabled={pending} onClick={() => select(null)}>Voltar ao meu visual</button>
        </div> : <p className="muted mt-3">Toque em uma peça para experimentar. Você pode ver tudo antes de escolher.</p>}
        {message && <p role="status" className="form-success mt-4">{message}</p>}
        {error && <p role="alert" className="form-error mt-4">{error}</p>}
      </section>
      <section className="panel shop-collection" aria-labelledby="shop-collection-title">
        <div className="shop-collection-heading"><div><span className="small-tag">UM VISUAL DO SEU JEITO</span><h2 id="shop-collection-title">Escolha suas peças</h2></div><span className="footnote">{owned.length} peças suas</span></div>
        <fieldset className="shop-categories"><legend className="sr-only">Categoria de peças</legend>{([["outfit", "Roupinhas"], ["hat", "Chapéus e cabelos"]] as const).map(([value, label]) => <label key={value} className={category === value ? "active" : ""}><input className="sr-only" type="radio" name="wardrobe-category" value={value} checked={category === value} disabled={pending} onChange={() => { setCategory(value); select(null); }} /><span>{label}</span></label>)}</fieldset>
        <div className="shop-ownership"><button type="button" className={onlyOwned ? "text-link active" : "text-link"} aria-pressed={onlyOwned} disabled={pending} onClick={() => { setOnlyOwned(!onlyOwned); select(null); }}>Só minhas peças</button><span className="footnote">{visible.length} {visible.length === 1 ? "opção" : "opções"}</span></div>
        <div className="shop-item-grid">{visible.map(row => {
          const possession = owned.find(item => item.item_id === row.id);
          return <button key={row.id} type="button" className={`shop-piece ${selected === row.id ? "selected" : ""}`} aria-label={`Experimentar ${row.name}`} aria-pressed={selected === row.id} aria-describedby={`shop-piece-${row.id}`} disabled={pending} onClick={event => { select(row.id); if (event.detail > 0 && window.innerWidth <= 700) requestAnimationFrame(() => stage.current?.scrollIntoView({ block: "start" })); }}>
            <Mascot animal={person.mascot} items={[row.id]} />
            <strong>{row.name}</strong>
            <span id={`shop-piece-${row.id}`} className={possession ? "shop-owned" : "shop-price"}>{possession ? possession.equipped ? "✓ Vestindo" : "Sua peça" : <><LelecoinIcon />{row.price} lelecoins</>}</span>
          </button>;
        })}</div>
        {!visible.length && <p className="muted mt-6">Você ainda não tem peças nesta categoria. Desative “Só minhas peças” para explorar.</p>}
        <p className="footnote mt-5">Lelecoins são moedas virtuais. Elas não usam seu Saldo livre e não têm valor em dinheiro.</p>
      </section>
    </div>
  </div>;
}
