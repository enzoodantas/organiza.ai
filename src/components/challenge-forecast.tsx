import { CalendarDays, ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";
import { challengeDay, forecastChallenge, type Deposit } from "@/domain/challenge-forecast";
import { money } from "@/domain/finance";

const monthYear = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric", timeZone: "UTC" });

function duration(days: number) {
  if (days < 60) return days === 1 ? "1 dia" : `${days} dias`;
  const months = Math.round(days * 12 / 365.25);
  const years = Math.floor(months / 12);
  const rest = months % 12;
  return [
    years && (years === 1 ? "1 ano" : `${years} anos`),
    rest && (rest === 1 ? "1 mês" : `${rest} meses`),
  ].filter(Boolean).join(" e ");
}

export function ChallengeForecast({ active }: { active: Deposit[] }) {
  const [today, setToday] = useState(() => challengeDay(new Date()));
  useEffect(() => {
    const update = () => setToday(challengeDay(new Date()));
    const timer = setInterval(update, 60_000);
    window.addEventListener("focus", update);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", update);
    };
  }, []);

  const result = forecastChallenge(active, today);
  return (
    <details className="challenge-forecast">
      <summary>
        <CalendarDays size={18} aria-hidden="true" />
        Previsão de conclusão
        <ChevronDown size={18} aria-hidden="true" />
      </summary>
      {result.status === "complete" && <p>Vocês chegaram à meta de R$ 20.100! 🎉</p>}
      {result.status === "early" && <p>A previsão precisa de uma semana de histórico e aportes em pelo menos dois dias diferentes nos últimos 90 dias.</p>}
      {result.status === "inactive" && <p>O desafio ficou 90 dias sem aportes. A previsão volta quando vocês riscarem números em dois dias diferentes.</p>}
      {result.status === "estimated" && <>
        <p className="forecast-date">{monthYear.format(result.finish)}</p>
        <p>Mantendo esse ritmo, vocês chegam lá em cerca de <strong>{duration(result.daysLeft)}</strong>.</p>
        <div className="forecast-stats">
          <div>Por semana<strong>{money(result.weekly)}</strong></div>
          <div>Falta juntar<strong>{money(result.remaining)}</strong></div>
        </div>
        <details>
          <summary>Como calculamos?</summary>
          <p>Usamos os aportes válidos dos últimos {result.days} dias, incluindo os dias sem depósito na média. {result.days > 30 && "Os últimos 30 dias têm peso dobrado. "}Dividimos o valor que falta pela média diária. A previsão muda com o ritmo de vocês.</p>
        </details>
      </>}
    </details>
  );
}
