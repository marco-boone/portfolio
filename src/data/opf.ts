// Shared content for the OnlyPropFirms homepage concepts (/onlypropfirms_v1..v3).
// Deals and show times come from onlypropfirms.com; the compare table and payout feed are the
// sample data from the client's internal mock. Not live data.

export const SITE = "https://onlypropfirms.com";
export const CODE = "PW";
export const YT = "https://www.youtube.com/@PatrickWieland";

export type Deal = {
  firm: string;
  tick: string; // ticker-style short name
  off: number; // percent
  note: string;
  slug: string;
  tag?: string;
};

export const deals: Deal[] = [
  { firm: "Apex Trader Funding", tick: "APEX", off: 90, note: "New & improved accounts", slug: "apex-trader-funding", tag: "Biggest" },
  { firm: "IQ Capital", tick: "IQC", off: 80, note: "Refund after your 1st payout", slug: "iq-capital", tag: "Today only" },
  { firm: "Ghost Prop", tick: "GHST", off: 50, note: "Every account size", slug: "ghost-prop" },
  { firm: "Top One Futures", tick: "TOF", off: 50, note: "Ignite instant-funded", slug: "top-one-futures" },
  { firm: "Take Profit Trader", tick: "TPT", off: 40, note: "No activation fee · pass in 3 days", slug: "take-profit-trader" },
  { firm: "Tradeify Perps", tick: "TFYP", off: 35, note: "Perps accounts", slug: "tradeify-perps", tag: "New" },
  { firm: "Lucid Trading", tick: "LUCD", off: 30, note: "On-demand payouts · DLL included", slug: "lucid-trading" },
  { firm: "Tradeify", tick: "TFY", off: 30, note: "All accounts", slug: "tradeify" },
  { firm: "BluSky Trading", tick: "BLSK", off: 30, note: "Propel & Orbit plans", slug: "blusky" },
  { firm: "WarBux", tick: "WBX", off: 20, note: "Crypto funded accounts", slug: "warbux" },
];

export type Plan = {
  firm: string;
  plan: string;
  cost: number;
  dd: number;
  ddType: string;
  eod: boolean;
  target: number;
  payoutDays: number;
  off: number;
};

// $50K futures plans: lowest entry fee + activation (from the internal mock)
export const plans: Plan[] = [
  { firm: "Ghost Prop", plan: "One Day", cost: 49, dd: 1500, ddType: "Intraday trailing", eod: false, target: 3000, payoutDays: 1, off: 50 },
  { firm: "TradeDay", plan: "Intraday Quick Pay", cost: 53, dd: 2000, ddType: "Intraday", eod: false, target: 3000, payoutDays: 1, off: 60 },
  { firm: "FundedNext Futures", plan: "Flex", cost: 69.99, dd: 1500, ddType: "End of day", eod: true, target: 2500, payoutDays: 5, off: 50 },
  { firm: "MyFundedFutures", plan: "Builder", cost: 75, dd: 1500, ddType: "End of day", eod: true, target: 3000, payoutDays: 2, off: 40 },
  { firm: "Apex Trader Funding", plan: "Intraday No Activation", cost: 79, dd: 2000, ddType: "Intraday", eod: false, target: 3000, payoutDays: 5, off: 90 },
];

export type Show = {
  id: string;
  name: string;
  host: string;
  days: number[]; // 0 = Sun
  start: number; // minutes after midnight ET
  end: number;
  dayLabel: string;
};

export const shows: Show[] = [
  { id: "pw", name: "Day Trading LIVE", host: "Patrick Wieland", days: [1, 2, 3, 4, 5], start: 9 * 60, end: 11 * 60 + 30, dayLabel: "Mon–Fri" },
  { id: "dm", name: "The D-Money Show", host: "D-Money", days: [1, 2, 3, 4, 5], start: 12 * 60, end: 14 * 60, dayLabel: "Mon–Fri" },
  { id: "dd", name: "The Denny Dollas Show", host: "Denny Dollas", days: [0, 1, 2, 3, 4], start: 18 * 60, end: 20 * 60, dayLabel: "Sun–Thu" },
];

export const payouts = [
  { firm: "FundedNext", amt: 521.1 },
  { firm: "MyFundedFutures", amt: 705.92 },
  { firm: "Tradeify", amt: 1125 },
  { firm: "Top One Futures", amt: 1800 },
  { firm: "FundedNext", amt: 1375.12 },
  { firm: "MyFundedFutures", amt: 580.5 },
  { firm: "Top One Futures", amt: 3200 },
  { firm: "FundedNext", amt: 868.5 },
  { firm: "MyFundedFutures", amt: 1600 },
];

export const articles = [
  { kind: "Firm review", title: "GhostProp: A New Era of Funded Trading?", mins: 6 },
  { kind: "Firm review", title: "Vest Markets Review", mins: 5 },
  { kind: "Firm review", title: "IQ Capital Breakdown", mins: 7 },
];

export const stats = { firms: 17, plans: 176, deals: 17 };

export const dealUrl = (slug: string) => `${SITE}/prop-firms/${slug}`;
export const money = (n: number) =>
  "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
export const clock = (mins: number) => {
  const h = Math.floor(mins / 60), m = mins % 60;
  return `${((h + 11) % 12) + 1}${m ? ":" + String(m).padStart(2, "0") : ""}${h < 12 ? "am" : "pm"}`;
};
