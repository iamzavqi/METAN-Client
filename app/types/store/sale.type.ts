export type SalePayload = {
  date: string; // "2026-11-19"
  volume: number;
  pricePerCube: number;
  cash: number;
  terminal: number;
  transferItems: SaleTransferItemPayload[];
  comment?: string;
};

export type Sale = {
  _id: string;
  companyId: Company;
  userId: User;
  approvedBy: User;
  date: string; // "2026-11-19"
  volume: number;
  pricePerCube: number;
  cash: number;
  terminal: number;
  transfer: number;
  comment?: string;
  totalAmount: number;
  difference: number;
  status: string;
  transferItems: Firm[]
};

export type SaleStatus = "pending" | "approved" | "rejected";
// Perechisleniya: bitta firma qancha gaz olgan
export type SaleTransferItemPayload = {
  firmId: string;
  volume: number; // kub
};

export type FirmPayload = {
  firmName: string;
  inn: string;
  phone: string;
};

export type Firm = {
  _id: string;
  companyId: Company;
  userId: User;
  firmName: string;
  inn: string;
  phone: string;
  balance: number;
  createdAt: string;
};
