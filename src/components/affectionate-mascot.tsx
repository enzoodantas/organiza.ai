"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";
import { mascotNames } from "@/domain/mascots";
import { Mascot } from "./mascot";

export function AffectionateMascot({ className, ...mascot }: ComponentProps<typeof Mascot>) {
  const [burst, setBurst] = useState(0);
  const reset = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(reset.current), []);

  function showHearts() {
    clearTimeout(reset.current);
    setBurst(previous => previous + 1);
    reset.current = setTimeout(() => setBurst(0), 1150);
  }

  const label = mascot.name
    ? `Fazer carinho no mascote de ${mascot.name}`
    : `Fazer carinho no mascote ${mascotNames[mascot.animal].toLocaleLowerCase("pt-BR")}`;

  return (
    <button
      type="button"
      className={className ? `mascot-affection ${className}` : "mascot-affection"}
      aria-label={label}
      onClick={showHearts}
    >
      <Mascot {...mascot} />
      {burst > 0 && (
        <span key={burst} className="mascot-hearts" aria-hidden="true">
          <span>♥</span>
          <span>♥</span>
          <span>♥</span>
        </span>
      )}
    </button>
  );
}
