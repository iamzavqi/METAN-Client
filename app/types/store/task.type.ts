type UserShort = { _id: string; fName: string; lName: string; role?: string };

export type TaskStatus = "in_progress" | "review" | "approved";

export type TaskAssignee = {
  userId: UserShort | null;
  status: "pending" | "done";
  doneAt: string | null;
  comment: string;
};

export type TaskReview = {
  action: "approved" | "rejected";
  comment: string;
  userId: UserShort | null;
  at: string;
};

export type Task = {
  _id: string;
  title: string;
  description: string;
  deadline: string;
  assignees: TaskAssignee[];
  status: TaskStatus;
  reviews: TaskReview[];
  approvedAt: string | null;
  createdBy: UserShort | null;
  companyId: string;
  createdAt: string;

  // Server hisoblaydi
  progress: number; // 0–100
  doneCount: number;
  isOverdue: boolean;
};

export type TaskPayload = {
  title: string;
  description?: string;
  deadline: string; // ISO
  assignees: string[]; // user ID lari
};