export function LelecoinIcon({ className = "" }: { className?: string }) {
  return <svg viewBox="0 0 32 32" className={`lelecoin-icon ${className}`} aria-hidden="true" focusable="false">
    <circle cx="16" cy="17" r="14" fill="#b28a39" />
    <circle cx="16" cy="15" r="14" fill="#edcb75" stroke="#b28a39" strokeWidth="1.5" />
    <circle cx="16" cy="15" r="10.5" fill="#f7df9b" stroke="#d2ac53" strokeWidth="1.5" />
    <path d="M12 9V21H21" fill="none" stroke="#89682e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M20 9q2-3 4 0q0 2-4 4q-4-2-4-4q2-3 4 0" fill="#b68b42" />
    <path d="M8 6L5 9" stroke="#fff0be" strokeWidth="2" strokeLinecap="round" />
  </svg>;
}

export function LelecoinBalance({ coins }: { coins: number }) {
  return <span className="lelecoin-balance"><LelecoinIcon /><strong>{new Intl.NumberFormat("pt-BR").format(coins)}</strong><span>{coins === 1 ? "lelecoin" : "lelecoins"}</span></span>;
}
