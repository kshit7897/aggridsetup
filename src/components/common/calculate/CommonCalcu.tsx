// utils/pricingCalc.ts

export type CalcMode = "DISCOUNT" | "NET_RATE";

export const CommonCalcu = (
  rate: number,
  wgt: number,
  value: number,
  mode: CalcMode
) => {
  if (!rate || !wgt) {
    return {
      disc_per: 0,
      net_rate: 0,
      net_value: 0,
    };
  }

  let disc = 0;
  let netRate = 0;

  if (mode === "DISCOUNT") {
    disc = value;
    netRate = (rate * (100 + disc)) / 100;
  }

  if (mode === "NET_RATE") {
    netRate = value;
    disc = -1 * (1 - netRate / rate) * 100;
  }

  // safety guards (optional)
  disc = Math.max(disc, -100);

  return {
    disc_per: +disc.toFixed(3),
    net_rate: +netRate.toFixed(2),
    net_value: +(netRate * wgt).toFixed(2),
  };
};
