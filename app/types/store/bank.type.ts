export type BankDirection = "in" | "out"; // in = kirim, out = chiqim

export type BankTransaction = {
  _id: string;
  companyId: string;
  statementID: string;
  account: string;
  date: string; // ISO sana: "2026-11-20T00:00:00.000Z"
  counterpartyAccount?: string;
  counterpartyInn?: string;
  counterpartyName?: string;
  docNumber?: string;
  mfo?: string;
  debit: number; // chiqim, tiyinda
  credit: number; // kirim, tiyinda
  direction?: BankDirection;
  purposeCode?: string;
  purpose?: string;
  dedupKey: string;
  createdAt: string;
  updatedAt: string;
};