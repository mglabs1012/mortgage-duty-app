// ============================================================
//  CONFIG — edit these if your SRO / document type differs.
//  VERIFIED against the Rajasthan e-GRAS Self Valuation Report
//  dated 18-06-2026, SRO AJMER-II, "Mortgage deed without
//  possession" (Urban): Applicable Value Rs.14,25,000 ->
//  SD 3,563 + Surcharge 1,175 + RF 7,125 + CSI 500 = Rs.12,363.
//
//  RATES: Finance Dept. Notification No. 2026-128 dated 11-02-2026
//  (IGRS Fees Master applicable 07-05-2026), Art. 37(b) mortgage
//  without possession — 0.25% max Rs.15 lakh; MSME 0.125% max
//  Rs.10 lakh; registration fee 0.5% max Rs.1 lakh.
//  SURCHARGE (Fees Master, common charges): 10+20 = 30% where the
//  value is up to Rs.10 lakh, otherwise 13+20 = 33%.
// ============================================================
export const RATES_NOTIFICATION = "No. 2026-128 dated 11-02-2026";
export const CSI_CHARGE = 500; // CSI portal charge for mortgage deeds (per e-GRAS receipt)
export const CSI_MIN_LOAN = 50000; // CSI applies only when loan amount exceeds this

/** Surcharge on stamp duty where the loan amount is above Rs. 10 lakh (13 + 20 = 33%). */
export const SURCHARGE_RATES = {
  infrastructure: 0.13, // Infrastructure Development Surcharge
  cowProtection: 0.1, // Cow Protection Surcharge
  naturalCalamity: 0.1, // Natural Calamity Surcharge
};
/** Surcharge where the loan amount is up to Rs. 10 lakh (10 + 20 = 30%). */
export const SURCHARGE_RATES_UPTO_10L = {
  infrastructure: 0.1,
  cowProtection: 0.1,
  naturalCalamity: 0.1,
};
export const SURCHARGE_SLAB_LIMIT = 1000000;

export type SurchargeRates = typeof SURCHARGE_RATES;
export const surchargeRatesFor = (amount: number): SurchargeRates =>
  amount <= SURCHARGE_SLAB_LIMIT ? SURCHARGE_RATES_UPTO_10L : SURCHARGE_RATES;
export const surchargeTotalRate = (r: SurchargeRates) => r.infrastructure + r.cowProtection + r.naturalCalamity;

export const STAMP_RATE = { standard: 0.0025, msme: 0.00125 };
export const STAMP_CAP = { standard: 1500000, msme: 1000000 };
export const REG_RATE = 0.005;
export const REG_CAP = 100000;

export type DutyCategory = "Standard" | "MSME";

export type DutyBreakdown = {
  stampDuty: number;
  stampCapped: boolean;
  infraSurcharge: number;
  cowSurcharge: number;
  calamitySurcharge: number;
  surchargeTotal: number;
  surchargeRates: SurchargeRates;
  regFee: number;
  regCapped: boolean;
  csi: number;
  grandTotal: number;
};

/** Statutory engine (Rajasthan 2026, e-GRAS aligned). Pure — safe to call for comparisons. */
export function computeDuty(loanAmount: number, category: DutyCategory): DutyBreakdown {
  const isMsme = category === "MSME";
  const stampRate = isMsme ? STAMP_RATE.msme : STAMP_RATE.standard;
  const stampCap = isMsme ? STAMP_CAP.msme : STAMP_CAP.standard;
  const rawStamp = loanAmount * stampRate;
  const stampCapped = rawStamp > stampCap;
  const stampDuty = Math.round(Math.min(rawStamp, stampCap));

  const surchargeRates = surchargeRatesFor(loanAmount);
  const infraSurcharge = Math.round(stampDuty * surchargeRates.infrastructure);
  const cowSurcharge = Math.round(stampDuty * surchargeRates.cowProtection);
  const calamitySurcharge = Math.round(stampDuty * surchargeRates.naturalCalamity);
  const surchargeTotal = infraSurcharge + cowSurcharge + calamitySurcharge;

  const rawReg = loanAmount * REG_RATE;
  const regCapped = rawReg > REG_CAP;
  const regFee = Math.round(Math.min(rawReg, REG_CAP));

  const csi = loanAmount > CSI_MIN_LOAN ? CSI_CHARGE : 0;

  return {
    stampDuty,
    stampCapped,
    infraSurcharge,
    cowSurcharge,
    calamitySurcharge,
    surchargeTotal,
    surchargeRates,
    regFee,
    regCapped,
    csi,
    grandTotal: stampDuty + surchargeTotal + regFee + csi,
  };
}

/** "25 Lakh", "1.25 Crore", "50 Thousand" — Indian-system words for an amount. */
export function amountInWords(n: number): string {
  if (!n) return "";
  const fmt = (v: number) => Number(v.toFixed(2)).toString();
  if (n >= 1e7) return `${fmt(n / 1e7)} Crore`;
  if (n >= 1e5) return `${fmt(n / 1e5)} Lakh`;
  if (n >= 1e3) return `${fmt(n / 1e3)} Thousand`;
  return `${n}`;
}

export const inr = (n: number): string =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(isFinite(n) ? n : 0);

export const grouped = (digits: string): string =>
  digits ? new Intl.NumberFormat("en-IN").format(Number(digits)) : "";

export const pct = (rate: number): string => (rate * 100).toFixed(3).replace(/\.?0+$/, "");

export const FAQ_ITEMS = [
  {
    q: "What is the stamp duty rate for a mortgage or loan deed in Rajasthan?",
    a: `Stamp duty is ${pct(STAMP_RATE.standard)}% of the loan amount for standard borrowers (capped at ${inr(
      STAMP_CAP.standard
    )}), and ${pct(STAMP_RATE.msme)}% for MSME-registered borrowers (capped at ${inr(STAMP_CAP.msme)}), as per Finance Department Notification ${RATES_NOTIFICATION}.`,
  },
  {
    q: "What surcharges apply on top of stamp duty?",
    a: `Three surcharges are levied on the stamp duty: Infrastructure Development, Cow Protection (${pct(
      SURCHARGE_RATES.cowProtection
    )}%) and Natural Calamity (${pct(SURCHARGE_RATES.naturalCalamity)}%). The Infrastructure surcharge is ${pct(
      SURCHARGE_RATES_UPTO_10L.infrastructure
    )}% when the loan amount is up to ${inr(SURCHARGE_SLAB_LIMIT)} and ${pct(
      SURCHARGE_RATES.infrastructure
    )}% above it — so the surcharges add ${pct(surchargeTotalRate(SURCHARGE_RATES_UPTO_10L))}% or ${pct(
      surchargeTotalRate(SURCHARGE_RATES)
    )}% to the stamp duty.`,
  },
  {
    q: "How is the registration fee calculated?",
    a: `Registration fee is ${pct(REG_RATE)}% of the loan amount, capped at ${inr(REG_CAP)}.`,
  },
  {
    q: "What is the CSI portal charge?",
    a: `A flat ${inr(CSI_CHARGE)} CSI (Common Software for Integrated services) portal charge applies when the loan amount exceeds ${inr(
      CSI_MIN_LOAN
    )}.`,
  },
  {
    q: "Is the MSME concession applied automatically?",
    a: "No — select the MSME category only if the borrower holds a valid Udyam/MSME registration. The concessional stamp duty rate applies only to eligible MSME loans.",
  },
  {
    q: "Are these figures final and legally binding?",
    a: "No. All figures are approximate estimates for guidance only, aligned to the Rajasthan e-GRAS calculation logic. Always verify the final applicable value and dues with your Sub-Registrar office or the official e-GRAS portal before payment.",
  },
  {
    q: "Is this a government-authorized platform?",
    a: "No, it is not. This app/website is for informational purposes only.",
  },
];

export const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ_ITEMS.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: { "@type": "Answer", text: item.a },
  })),
};
