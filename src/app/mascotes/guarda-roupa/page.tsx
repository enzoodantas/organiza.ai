import Link from "next/link";
import { redirect } from "next/navigation";
import { serverClient } from "@/lib/supabase/server";
import { loadMascotPeople } from "@/lib/mascots";
import { WardrobeShop } from "@/components/wardrobe-shop";
import { PageHeading } from "@/components/primitives";

export const metadata = { title: "Meu guarda-roupa" };
export const dynamic = "force-dynamic";
export default async function Page() {
  const client = await serverClient();
  if (!client) redirect("/entrar");
  const { data: auth } = await client.auth.getUser();
  if (!auth.user) redirect("/entrar");
  const member = await client.from("relationship_members").select("relationship_id").eq("user_id", auth.user.id).is("revoked_at", null).maybeSingle();
  if (member.error) return <p role="alert" className="form-error">Não foi possível carregar seu espaço.</p>;
  if (!member.data) return <section className="panel"><h1>Meu guarda-roupa</h1><p className="muted mt-3">Conclua seu vínculo em <Link className="underline" href="/conta">Minha conta</Link> para vestir seu mascote.</p></section>;
  const [people, catalog, inventory, wallet] = await Promise.all([
    loadMascotPeople(client),
    client.from("mascot_items").select("id,name,slot,price").order("price").order("name"),
    client.from("mascot_inventory").select("item_id,equipped").eq("user_id", auth.user.id),
    client.from("mascot_wallets").select("coins").eq("user_id", auth.user.id).maybeSingle(),
  ]);
  const person = people.people.find(person => person.id === auth.user.id);
  if (people.error || catalog.error || inventory.error || wallet.error || !person)
    return <p role="alert" className="form-error">Não foi possível carregar seu guarda-roupa. Atualize a página.</p>;
  return <><PageHeading eyebrow="SEU CANTINHO DE ESTILO" title="Meu guarda-roupa" description="Experimente, escolha e vista. Um jeitinho novo para cada conquista." /><WardrobeShop person={person} catalog={catalog.data ?? []} owned={inventory.data ?? []} coins={wallet.data?.coins ?? 0} /></>;
}
