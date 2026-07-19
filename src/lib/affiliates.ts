/**
 * Central place for affiliate/referral links. Bitget-only by design — Jonas
 * trades on Bitget himself and wants the recommendation to be genuine, not a
 * generic "pick an exchange" list. Replace the placeholder URL once Jonas
 * has his referral link (either the plain "Refer a friend" link already in
 * his existing Bitget account, or the better-rate Affiliate Program at
 * bitget.com/affiliates once he qualifies with 100+ social followers) —
 * everything else in the site reads from here.
 */
export const AFFILIATES = {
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
