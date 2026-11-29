import express, { Request, Response } from "express";
import { Task, CreateTaskInput, TaskPriority } from "./tasks";

const app = express();
const PORT = 3000;

app.use(express.json());

// Generic helper function for standardized API responses
interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

let tasks: Task[] = [
  { id: 1, title: "Finish Simplilearn TypeScript Course", completed: true, priority: "high" },
  { id: 2, title: "Build TypeScript Final Project", completed: false, priority: "high" }
];

// Root route
app.get("/", (_req: Request, res: Response) => {
  res.send("TypeScript Task API is running!");
});

// GET all tasks
app.get("/tasks", (_req: Request, res: Response) => {
  const response: ApiResponse<Task[]> = {
    success: true,
    data: tasks
  };
  res.json(response);
});

// BONUS FEATURE: Search tasks by keyword (?q=keyword)
app.get("/tasks/search", (req: Request, res: Response) => {
  const query = String(req.query.q || "").toLowerCase();
  const filtered = tasks.filter((task) =>
    task.title.toLowerCase().includes(query)
  );
  const response: ApiResponse<Task[]> = {
    success: true,
    data: filtered,
    message: `Found ${filtered.length} matching task(s)`
  };
  res.json(response);
});

// GET single task by ID
app.get("/tasks/:id", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const task = tasks.find((t) => t.id === id);

  if (!task) {
    res.status(404).json({ success: false, message: "Task not found" });
    return;
  }

  res.json({ success: true, data: task });
});

// POST create a new task
app.post("/tasks", (req: Request, res: Response) => {
  const body = req.body as CreateTaskInput;

  if (!body.title || body.title.trim() === "") {
    res.status(400).json({ success: false, message: "Title is required" });
    return;
  }

  const validPriorities: TaskPriority[] = ["low", "medium", "high"];
  const priority: TaskPriority = validPriorities.includes(body.priority as TaskPriority)
    ? (body.priority as TaskPriority)
    : "medium";

  const newTask: Task = {
    id: tasks.length > 0 ? tasks[tasks.length - 1].id + 1 : 1,
    title: body.title.trim(),
    completed: false,
    priority
  };

  tasks.push(newTask);
  res.status(201).json({ success: true, data: newTask });
});

// PUT update a task
app.put("/tasks/:id", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const task = tasks.find((t) => t.id === id);

  if (!task) {
    res.status(404).json({ success: false, message: "Task not found" });
    return;
  }

  if (typeof req.body.title === "string") {
    task.title = req.body.title.trim();
  }
  if (typeof req.body.completed === "boolean") {
    task.completed = req.body.completed;
  }

  res.json({ success: true, data: task });
});

// DELETE a task
app.delete("/tasks/:id", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const index = tasks.findIndex((t) => t.id === id);

  if (index === -1) {
    res.status(404).json({ success: false, message: "Task not found" });
    return;
  }

  const deleted = tasks.splice(index, 1)[0];
  res.json({ success: true, data: deleted });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});