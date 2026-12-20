export type TaskStatus = "todo" | "in_progress" | "done" | "cancelled";
export interface Task {
  id: string; userId: string; planId: string | null; traditionId: string | null;
  occasionId: string | null; title: string; description: string;
  dueAt: string | null; status: TaskStatus; createdAt: string; updatedAt: string;
}
