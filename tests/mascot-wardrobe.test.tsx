import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MascotWardrobe } from "@/components/mascot-wardrobe";
import { Mascot } from "@/components/mascot";
import { WardrobeShop } from "@/components/wardrobe-shop";
import { mascotNames, mascotSpecies } from "@/domain/mascots";

const { rpc, refresh } = vi.hoisted(() => ({ rpc: vi.fn(), refresh: vi.fn() }));
vi.mock("@/lib/supabase/client", () => ({ browserClient: () => ({ rpc }) }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));
const props = {
  userId: "synthetic-a", people: [{ id: "synthetic-a", display_name: "Pessoa fictícia", mascot: "rabbit" as const, items: [] }],
  catalog: [{ id: "hoodie_lavender", name: "Moletom nuvem", slot: "outfit", price: 3 }],
  owned: [], coins: 3, xp: 20, reviewed: false,
};

beforeEach(() => { vi.clearAllMocks(); rpc.mockResolvedValue({ data: true, error: null }); });

describe("mascotes e economia virtual", () => {
  it("desenha só o chapéu equipado e mantém vestido e trança em camadas independentes", () => {
    const { container, rerender } = render(<Mascot animal="rabbit" items={["sun_hat"]} />);
    expect(container.querySelector('[data-headwear="sun_hat"]')).toBeInTheDocument();
    expect(container.querySelector('path[d="m50 107 30 11 30-11-10 19H60Z"]')).not.toBeInTheDocument();
    rerender(<Mascot animal="fox" items={["dress_rapunzel", "braid_rapunzel"]} />);
    expect(container.querySelector('[data-outfit="dress_rapunzel"]')).toBeInTheDocument();
    expect(container.querySelector('[data-headwear="braid_rapunzel"]')).toBeInTheDocument();
    rerender(<Mascot animal="fox" items={["dress_rapunzel", "sun_hat"]} />);
    expect(container.querySelector('[data-outfit="dress_rapunzel"]')).toBeInTheDocument();
    expect(container.querySelector('[data-headwear="braid_rapunzel"]')).not.toBeInTheDocument();
    rerender(<Mascot animal="fox" items={["mickey_ears"]} />);
    expect(container.querySelector('[data-headwear="mickey_ears"]')).toBeInTheDocument();
    expect(container.querySelector('path[d^="M48 102Q80 93 112 102"]')).not.toBeInTheDocument();
  });

  it.each(mascotSpecies)("identifica %s e seu dono sem confundir espécies", animal => {
    render(<Mascot animal={animal} name="Pessoa fictícia" items={["pajamas_stars", "beanie_rose"]} />);
    expect(screen.getByRole("img", { name: `Mascote ${mascotNames[animal].toLocaleLowerCase("pt-BR")} de Pessoa fictícia` })).toBeVisible();
  });

  it("oferece seis espécies e salva a raposinha preservando o fluxo de atualização", async () => {
    render(<MascotWardrobe {...props} />);
    expect(screen.getAllByRole("option")).toHaveLength(6);
    fireEvent.change(screen.getByLabelText("Seu mascote"), { target: { value: "fox" } });
    expect(await screen.findByRole("status")).toHaveTextContent("Mascote atualizado");
    expect(rpc).toHaveBeenCalledWith("select_mascot", { target_species: "fox" });
    expect(refresh).toHaveBeenCalled();
  });

  it("experimenta sem gravar e exige confirmação antes de gastar lelecoins", async () => {
    render(<WardrobeShop person={props.people[0]!} catalog={props.catalog} owned={props.owned} coins={props.coins} />);
    fireEvent.click(screen.getByRole("button", { name: "Experimentar Moletom nuvem" }));
    expect(rpc).not.toHaveBeenCalled();
    expect(screen.getByText(/Prévia gratuita/)).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Comprar Moletom nuvem" }));
    expect(rpc).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Confirmar compra Moletom nuvem" }));
    expect(await screen.findByRole("status")).toHaveTextContent("agora é sua");
    expect(rpc).toHaveBeenCalledWith("buy_mascot_item", { target_item: "hoodie_lavender" });
  });

  it("bloqueia compra com saldo insuficiente e orienta como ganhar moedas", () => {
    render(<WardrobeShop person={props.people[0]!} catalog={props.catalog} owned={[]} coins={2} />);
    fireEvent.click(screen.getByRole("button", { name: "Experimentar Moletom nuvem" }));
    expect(screen.getByRole("button", { name: "Comprar Moletom nuvem" })).toBeDisabled();
    expect(screen.getByText(/Falta 1 lelecoin. Cada novo número/)).toBeVisible();
  });


  it("abre o guarda-roupa pelo próprio mascote, sem misturar a loja com o perfil", () => {
    render(<MascotWardrobe {...props} />);
    expect(screen.getByRole("link", { name: "Abrir guarda-roupa" })).toHaveAttribute("href", "/mascotes/guarda-roupa");
    expect(screen.getByText("lelecoins")).toBeVisible();
    expect(screen.queryByRole("button", { name: /Experimentar/ })).not.toBeInTheDocument();
  });

  it("coloca o mascote da conta ativa primeiro para as duas pessoas", () => {
    const partner = { id: "synthetic-b", display_name: "Segunda pessoa", mascot: "cat" as const, items: [] };
    const people = [props.people[0]!, partner];
    const { rerender } = render(<MascotWardrobe {...props} userId={partner.id} people={people} />);
    const cards = screen.getAllByRole("button", { name: /Fazer carinho no mascote de/ });
    expect(cards[0]).toHaveAccessibleName("Fazer carinho no mascote de Segunda pessoa");
    expect(within(cards[0]!.closest("section")!).getByRole("link", { name: "Abrir guarda-roupa" })).toBeVisible();
    expect(within(cards[1]!.closest("section")!).queryByRole("link", { name: "Abrir guarda-roupa" })).toBeNull();

    rerender(<MascotWardrobe {...props} people={people} />);
    expect(screen.getAllByRole("button", { name: /Fazer carinho no mascote de/ })[0]).toHaveAccessibleName("Fazer carinho no mascote de Pessoa fictícia");
  });

  it("organiza categorias e mostra somente as peças do usuário quando solicitado", () => {
    render(<WardrobeShop person={props.people[0]!} catalog={[...props.catalog, { id: "sun_hat", name: "Chapéu de passeio", slot: "hat", price: 5 }]} owned={[]} coins={3} />);
    expect(screen.getByRole("radio", { name: "Roupinhas" })).toBeChecked();
    fireEvent.click(screen.getByRole("radio", { name: "Chapéus e cabelos" }));
    expect(screen.queryByRole("button", { name: "Experimentar Moletom nuvem" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Experimentar Chapéu de passeio" })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Só minhas peças" }));
    expect(screen.getByText(/Você ainda não tem peças nesta categoria/)).toBeVisible();
  });

  it("mantém a revisão semanal com XP e sem prometer moedas", async () => {
    render(<MascotWardrobe {...props} />);
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByRole("button", { name: "Reconhecer revisão semanal" }));
    expect(await screen.findByRole("status")).toHaveTextContent("Cuidado reconhecido: +20 XP!");
    expect(screen.getByRole("status")).not.toHaveTextContent("moedas");
    expect(rpc).toHaveBeenCalledWith("complete_mascot_review");
  });
});

it.each(["sailor_set", "christmas_set", "starlight_set"])("combina %s com a arara e respeita o acessório escolhido", item => {
  const { container, rerender } = render(<Mascot animal="macaw" items={[item]} />);
  expect(container.querySelector("[data-headwear]")).toHaveAttribute("data-headwear", item);
  rerender(<Mascot animal="macaw" items={[item, "sun_hat"]} />);
  expect(container.querySelectorAll("[data-headwear]")).toHaveLength(1);
  expect(container.querySelector("[data-headwear]")).toHaveAttribute("data-headwear", "sun_hat");
  expect(container.querySelector("[data-outfit]")).toHaveAttribute("data-outfit", item);
});
