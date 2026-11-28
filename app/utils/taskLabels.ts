import type { Task, TaskStatus } from "~/types/store/task.type";

export const taskStatusMeta: Record<
  TaskStatus,
  { label: string; color: "info" | "warning" | "success"; icon: string }
> = {
  in_progress: { label: "Bajarilmoqda", color: "info", icon: "i-lucide-loader" },
  review: { label: "Tekshiruvda", color: "warning", icon: "i-lucide-eye" },
  approved: { label: "Tasdiqlangan", color: "success", icon: "i-lucide-check-circle-2" },
};

// Deadline holati: muddati o'tgan, bugun yoki ertaga tugaydi, oddiy
export const deadlineState = (task: Task) => {
  if (task.status === "approved") return "done";
  if (task.isOverdue) return "overdue";
  const hours = (new Date(task.deadline).getTime() - Date.now()) / 3_600_000;
  if (hours <= 24) return "soon";
  return "normal";
};

// "2 kun qoldi", "3 soat qoldi", "1 kun kechikdi"
export const deadlineText = (task: Task) => {
  if (task.status === "approved") return "Yopilgan";
  const diffH = (new Date(task.deadline).getTime() - Date.now()) / 3_600_000;
  const abs = Math.abs(diffH);
  const value = abs >= 24 ? `${Math.floor(abs / 24)} kun` : `${Math.max(1, Math.floor(abs))} soat`;
  return diffH >= 0 ? `${value} qoldi` : `${value} kechikdi`;
};

// Oxirgi qaror rad etish bo'lsa va vazifa hali yopilmagan bo'lsa, o'sha qarorni qaytaradi
export const lastRejection = (task: Task) => {
  if (task.status === "approved") return null;
  const last = task.reviews[task.reviews.length - 1];
  return last?.action === "rejected" ? last : null;
};