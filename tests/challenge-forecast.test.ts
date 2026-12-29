import { describe, expect, it } from "vitest";
import { challengeDay, forecastChallenge } from "@/domain/challenge-forecast";

describe("previsão do desafio", () => {
  const today = challengeDay(new Date("2026-12-30T01:00:00Z"));
  const first = { date: "2026-11-10", cents: 10000 };
  const last = { date: "2026-12-29", cents: 5000 };

  it("inclui dias sem depósito e dobra o peso dos últimos 30 dias", () => {
    const forecast = forecastChallenge([last, first], today);
    expect(forecast).toMatchObject({ status: "estimated", days: 50, weekly: 1750, daysLeft: 7980 });
  });

  it("usa o saldo antigo na meta e só os últimos 90 dias no ritmo", () => {
    const old = { date: "2026-08-01", cents: 10000 };
    expect(forecastChallenge([old, first, last], today)).toMatchObject({
      status: "estimated", days: 90, remaining: 1985000, weekly: 1167,
    });
    expect(forecastChallenge([old], today).status).toBe("inactive");
  });

  it("aguarda histórico suficiente e reconhece a conclusão", () => {
    expect(forecastChallenge([], today).status).toBe("early");
    expect(forecastChallenge([first, first], today).status).toBe("early");
    expect(forecastChallenge([last, { ...first, date: "2026-12-28" }], today).status).toBe("early");
    expect(forecastChallenge([{ ...last, cents: 2010000 }], today).status).toBe("complete");
  });
});
