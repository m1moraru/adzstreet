export const PROVIDER_PRICES = Object.freeze({
  essential: Object.freeze({
    "12m": 0,
  }),

  professional: Object.freeze({
    "7d": 500,
    "14d": 800,
    "1m": 1500,
  }),

  signature: Object.freeze({
    "7d": 1000,
    "14d": 1600,
    "1m": 3000,
  }),
});

export function getProviderPrice(planId, duration) {
  if (!Object.hasOwn(PROVIDER_PRICES, planId)) {
    throw new Error("Invalid provider plan");
  }

  const durations = PROVIDER_PRICES[planId];

  if (!Object.hasOwn(durations, duration)) {
    throw new Error("Invalid plan duration");
  }

  return durations[duration];
}
