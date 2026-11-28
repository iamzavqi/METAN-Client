import type { SkladTransactionType } from "~/types/store/sklad.type";

export const skladTypeMeta: Record<
  SkladTransactionType,
  { label: string; icon: string; color: "success" | "error" | "info" | "warning" | "neutral" }
> = {
  in: { label: "Kirim", icon: "i-lucide-arrow-down-to-line", color: "success" },
  out: { label: "Chiqim", icon: "i-lucide-arrow-up-from-line", color: "error" },
  issue: { label: "Berildi", icon: "i-lucide-user-plus", color: "info" },
  return: { label: "Qaytarildi", icon: "i-lucide-undo-2", color: "warning" },
  writeoff: { label: "Hisobdan chiqarildi", icon: "i-lucide-trash-2", color: "neutral" },
  reversal: { label: "Storno", icon: "i-lucide-rotate-ccw", color: "neutral" },
};