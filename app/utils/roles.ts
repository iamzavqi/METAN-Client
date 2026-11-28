export const roleMeta: Record<
  string,
  { label: string; color: "primary" | "success" | "info" | "warning" | "error" | "neutral" }
> = {
  admin: { label: "Admin", color: "error" },
  director: { label: "Direktor", color: "primary" },
  ceo: { label: "CEO", color: "primary" },
  moliyachi: { label: "Moliyachi", color: "success" },
  bugalter: { label: "Bugalter", color: "success" },
  kassir: { label: "Kassir", color: "info" },
  texnik: { label: "Texnik", color: "warning" },
};

export const roleLabel = (role?: string) => (role && roleMeta[role]?.label) || role || "—";
export const roleColor = (role?: string) => (role && roleMeta[role]?.color) || "neutral";