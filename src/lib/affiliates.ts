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

/**
 * Renders a compact CTA banner pointing at exchange referral links. Safe to
 * call even before real referral codes are set above — it just links to the
 * exchanges' plain homepages until Jonas signs up for their affiliate
 * programs and swaps the URLs in AFFILIATES.
 */
export function renderAffiliateCta(message: string): string {
  const links = (Object.values(AFFILIATES) as Array<(typeof AFFILIATES)[AffiliateKey]>)
    .map((a) => `<a class="pill" href="${a.url}" rel="nofollow sponsored" target="_blank">Bei ${a.name} öffnen</a>`)
    .join("");

  return `
<div class="affiliate-cta">
  <div class="txt"><strong>${message}</strong></div>
  <div class="links">${links}</div>
</div>`;
}
