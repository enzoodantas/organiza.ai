import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DemoProvider } from "@/components/demo-provider";
import { FinanceView } from "@/components/finance-view";
import { ChallengeView } from "@/components/challenge-view";
import { RealChallengeView } from "@/components/real-challenge-view";
describe("fluxos críticos da demonstração", () => {
  it("apresenta erro para dinheiro inválido e registra centavos válidos", () => {
    render(<DemoProvider><FinanceView /></DemoProvider>);
    fireEvent.change(screen.getByLabelText("Descrição"), { target: { value: "Café de teste" } });
    fireEvent.change(screen.getByLabelText("Valor (R$)"), { target: { value: "1,234" } });
    fireEvent.click(screen.getByRole("button", { name: /Adicionar à demonstração/ }));
    expect(screen.getByRole("alert")).toHaveTextContent("Use um valor");
    fireEvent.change(screen.getByLabelText("Valor (R$)"), { target: { value: "12,50" } });
    fireEvent.click(screen.getByRole("button", { name: /Adicionar à demonstração/ }));
    expect(screen.getByText("Café de teste")).toBeVisible();
    expect(screen.getByRole("status")).toHaveTextContent("somente à demonstração");
    fireEvent.click(screen.getByRole("button", { name: "Reverter Café de teste" }));
    expect(screen.getByText("Revertido")).toBeVisible();
  });
  it("bloqueia aporte duplicado e atualiza progresso sem alterar receitas", () => {
    render(<DemoProvider><ChallengeView /></DemoProvider>);
    fireEvent.click(screen.getByRole("button", { name: "1 reais: selecionar" }));
    expect(screen.getByLabelText("Número de 1 a 200")).toHaveValue(1);
    fireEvent.change(screen.getByLabelText("Número de 1 a 200"), { target: { value: "20" } });
    fireEvent.click(screen.getByRole("button", { name: "Registrar aporte fictício" }));
    expect(screen.getByRole("alert")).toHaveTextContent("já recebeu");
    fireEvent.change(screen.getByLabelText("Número de 1 a 200"), { target: { value: "1" } });
    fireEvent.click(screen.getByRole("button", { name: "Registrar aporte fictício" }));
    expect(screen.getByRole("status")).toHaveTextContent("registrado");
    expect(screen.getByText("9/200 números")).toBeVisible();
    expect(screen.getByRole("button", { name: "1 reais: preenchido" })).toBeDisabled();
  });
});

it("exibe a data original de cada número no horário de Brasília, inclusive após reversão", () => {
  const createdAt = "2026-12-14T01:15:00+00:00";
  render(<RealChallengeView relationshipId="r" names={{ a: "Pessoa A", b: "Pessoa B" }} initialCampaignId="c"
    initialContributions={[
      { id: "1", participant_id: "a", slot: 10, amount_cents: 1000, source_account_id: null, created_at: createdAt, reversed_at: null },
      { id: "2", participant_id: "b", slot: 20, amount_cents: 2000, source_account_id: "legacy", created_at: "2026-12-10T15:00:00Z", reversed_at: "2026-12-14T15:00:00Z" },
    ]} />);
  const rows = screen.getAllByRole("listitem");
  expect(rows).toHaveLength(2);
  expect(within(rows[0]!).getByText("13/12/2026")).toHaveAttribute("datetime", createdAt);
  expect(within(rows[1]!).getByText("10/12/2026")).toBeVisible();
  expect(within(rows[1]!).getByText("Revertido")).toBeVisible();
});

it("calcula a participação sobre o acumulado ativo e trata o desafio vazio", () => {
  const props = { relationshipId: "r", names: { a: "A", b: "B" }, initialCampaignId: "c" };
  const { rerender } = render(<RealChallengeView {...props} initialContributions={[]} />);
  expect(screen.getAllByText("0%")).toHaveLength(2);
  const entry = { source_account_id: null, created_at: "2026-12-29T15:00:00Z", reversed_at: null };
  rerender(<RealChallengeView key="filled" {...props} initialContributions={[
    { ...entry, id: "1", participant_id: "a", slot: 10, amount_cents: 1000 },
    { ...entry, id: "2", participant_id: "b", slot: 20, amount_cents: 2000 },
    { ...entry, id: "3", participant_id: "a", slot: 30, amount_cents: 3000, reversed_at: entry.created_at },
  ]} />);
  expect(screen.getByText("33,33%")).toBeVisible();
  expect(screen.getByText("66,67%")).toBeVisible();
});
