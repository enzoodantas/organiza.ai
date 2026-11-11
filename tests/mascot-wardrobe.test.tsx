import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MascotWardrobe } from "@/components/mascot-wardrobe";
import { Mascot } from "@/components/mascot";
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
  it.each(mascotSpecies)("identifica %s e seu dono sem confundir espécies", animal => {
    render(<Mascot animal={animal} name="Pessoa fictícia" items={["pajamas_stars", "beanie_rose"]} />);
    expect(screen.getByRole("img", { name: `Mascote ${mascotNames[animal].toLocaleLowerCase("pt-BR")} de Pessoa fictícia` })).toBeVisible();
  });

  it("oferece quatro espécies e salva o jacaré preservando o fluxo de atualização", async () => {
    render(<MascotWardrobe {...props} />);
    expect(screen.getAllByRole("option")).toHaveLength(4);
    fireEvent.change(screen.getByLabelText("Seu mascote"), { target: { value: "alligator" } });
    expect(await screen.findByRole("status")).toHaveTextContent("Mascote atualizado");
    expect(rpc).toHaveBeenCalledWith("select_mascot", { target_species: "alligator" });
    expect(refresh).toHaveBeenCalled();
  });

  it("explica o ganho por aporte e exige confirmação antes de gastar moedas", async () => {
    render(<MascotWardrobe {...props} />);
    expect(screen.getByText(/Cada novo aporte no Desafio rende 1 moeda, seja/)).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Comprar Moletom nuvem" }));
    expect(rpc).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Confirmar compra Moletom nuvem" }));
    expect(await screen.findByRole("status")).toHaveTextContent("Peça comprada");
    expect(rpc).toHaveBeenCalledWith("buy_mascot_item", { target_item: "hoodie_lavender" });
  });

  it("bloqueia compra com saldo insuficiente e orienta como ganhar moedas", () => {
    render(<MascotWardrobe {...props} coins={2} />);
    expect(screen.getByRole("button", { name: "Comprar Moletom nuvem" })).toBeDisabled();
    expect(screen.getByText(/Falta 1 moeda. Cada novo aporte/)).toBeVisible();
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
