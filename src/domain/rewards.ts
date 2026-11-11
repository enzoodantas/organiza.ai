// Projeção pura; a emissão persistente e a origem canônica são validadas no banco.
export interface RewardRule { event: "weekly_review" | "challenge_deposit"; xp: number; coins: number }
export const rewardRules: readonly RewardRule[] = [
  { event: "weekly_review", xp: 20, coins: 0 },
  { event: "challenge_deposit", xp: 0, coins: 1 },
];
export function evaluateReward(event: RewardRule["event"], sourceId: string, rewardedKeys: readonly string[], rules = rewardRules) {
  const key = `${event}:${sourceId}`;
  if (rewardedKeys.includes(key)) return null;
  const rule = rules.find(r => r.event === event);
  return rule ? { key, xp: rule.xp, coins: rule.coins } : null;
}
