/**
 * Central place for affiliate/referral links. Replace the placeholder URLs once
 * Jonas has signed up for each exchange's affiliate program — everything else
 * in the site reads from here, so this is the only file that needs editing.
 */
export const AFFILIATES = {
  bybit: {
    name: "Bybit",
    url: "https://www.bybit.com/",
    note: "Referral-Link noch nicht eingerichtet",
  },
  bitget: {
    name: "Bitget",
    url: "https://www.bitget.com/",
    note: "Referral-Link noch nicht eingerichtet",
  },
} as const;

export type AffiliateKey = keyof typeof AFFILIATES;
