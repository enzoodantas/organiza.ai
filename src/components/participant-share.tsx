import { money } from "@/domain/finance";

const percent = new Intl.NumberFormat("pt-BR", { style: "percent", maximumFractionDigits: 2 });

export function ParticipantShare({ name, amount, total }: { name: string; amount: number; total: number }) {
  return (
    <span className="participant-share">
      {name}: <strong>{money(amount)}</strong>
      <span className="share-percent">
        {percent.format(total ? amount / total : 0)}
        <span className="sr-only"> do total acumulado</span>
      </span>
    </span>
  );
}
