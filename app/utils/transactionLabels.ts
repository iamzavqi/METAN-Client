import type { CashFlow } from "~/types/store/transaction.type";

export const cashFlowMeta: Record<CashFlow, { label: string; hint: string }> = {
  operating: { label: "Operatsion", hint: "Kundalik faoliyat: xarid, ish haqi, kommunal" },
  investing: { label: "Investitsion", hint: "Uskuna, transport, bino sotib olish yoki sotish" },
  financing: { label: "Moliyaviy", hint: "Kredit, qarz olish yoki qaytarish, ta'sischi puli" },
};