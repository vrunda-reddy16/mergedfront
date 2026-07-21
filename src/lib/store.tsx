import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";

export type Priority = "low" | "medium" | "high";
export type Status = "todo" | "in_progress" | "review" | "completed";

export type Presence = "active" | "away" | "offline";

export interface Employee {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  presence?: Presence;
  title?: string;
  location?: string;
  role: "employee" | "admin";
  password?: string;
  empId?: string;
  phone?: string;
  dept?: string;
  status?: "Active" | "Away" | "Suspended";
  project?: string;
  workingOnToday?: string;
}

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface TaskFile {
  id: string;
  name: string;
  size: number;
  addedAt: string;
}

export interface Comment {
  id: string;
  authorId: string;
  text: string;
  createdAt: string;
}

export interface ActivityItem {
  id: string;
  taskId?: string;
  actorId: string;
  type: string;
  message: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  taskId?: string;
  read: boolean;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  assigneeId: string;
  assignerId: string;
  priority: Priority;
  status: Status;
  startDate: string;
  dueDate: string;
  progress: number;
  checklist: ChecklistItem[];
  files: TaskFile[];
  comments: Comment[];
  createdAt: string;
  labels?: string[];
  linkedTaskIds?: string[];
  code?: string;
  project?: string;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  authorId: string;
  text: string;
  createdAt: string;
  pinned?: boolean;
  readBy?: string[];
  attachment?: { name: string; kind: string };
  reactions?: Record<string, string[]>; // emoji -> userIds
}

export interface Conversation {
  id: string;
  kind: "org" | "channel" | "dm";
  name: string;
  memberIds: string[];
  archived?: boolean;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  kind: "meeting" | "attendance";
}

export interface State {
  currentUserId: string | null;
  clockedInAt: string | null;
  lastSessionSeconds: number | null;
  theme: "light" | "dark" | "system";
  notifPrefs: { taskAssigned: boolean; mentions: boolean; deadlines: boolean; chat: boolean };
  employees: Employee[];
  tasks: Task[];
  notifications: Notification[];
  activity: ActivityItem[];
  conversations: Conversation[];
  messages: ChatMessage[];
  events: CalendarEvent[];
}

const CURRENT_USER: Employee = {
  id: "u1",
  name: "Alex Johnson",
  email: "alex.johnson@taskhub.io",
  presence: "active",
  title: "Product Designer",
  location: "Ashokanagar, Bengaluru",
  role: "employee",
};

const TEAM: Employee[] = [
  CURRENT_USER,
  {
    id: "u2",
    name: "Marcus Lee",
    email: "marcus.lee@taskhub.io",
    presence: "active",
    title: "Engineering Lead",
    location: "Indiranagar, Bengaluru",
    role: "employee",
  },
  {
    id: "u3",
    name: "Sara Novak",
    email: "sara.novak@taskhub.io",
    presence: "away",
    title: "Project Manager",
    location: "HSR Layout, Bengaluru",
    role: "employee",
  },
  {
    id: "u4",
    name: "Priya Menon",
    email: "priya.menon@taskhub.io",
    presence: "active",
    title: "QA Engineer",
    location: "Whitefield, Bengaluru",
    role: "employee",
  },
  {
    id: "u5",
    name: "Daniel Kim",
    email: "daniel.kim@taskhub.io",
    presence: "offline",
    title: "Backend Engineer",
    location: "Koramangala, Bengaluru",
    role: "employee",
  },
  {
    id: "u6",
    name: "Sofia Chen",
    email: "sofia.chen@taskhub.io",
    presence: "away",
    title: "Marketing",
    location: "JP Nagar, Bengaluru",
    role: "employee",
  },
  {
    id: "u7",
    name: "Morgan Reyes",
    email: "morgan.reyes@taskhub.io",
    presence: "active",
    title: "Head of Operations",
    location: "Koramangala, Bengaluru",
    role: "admin",
    password: "admin123",
    empId: "EMP-00001",
    phone: "+91 90000 00001",
    dept: "Operations",
    status: "Active",
    project: "—",
    workingOnToday: "Reviewing org-wide access and onboarding this week's new hires.",
  },
];

function daysFromNow(d: number) {
  const dt = new Date();
  dt.setDate(dt.getDate() + d);
  return dt.toISOString();
}

function seedTasks(): Task[] {
  const now = new Date().toISOString();
  const base = (over: Partial<Task>): Task => ({
    id: "",
    title: "",
    description: "",
    assigneeId: "u1",
    assignerId: "u2",
    priority: "medium",
    status: "todo",
    startDate: daysFromNow(-2),
    dueDate: daysFromNow(3),
    progress: 0,
    checklist: [],
    files: [],
    comments: [],
    createdAt: now,
    labels: [],
    linkedTaskIds: [],
    ...over,
  });
  return [
    base({
      id: "t1",
      code: "T-1046",
      project: "Vertex",
      title: "Quarterly performance report",
      description: "Compile Q2 metrics across pipelines and publish executive summary.",
      assignerId: "u2",
      priority: "high",
      status: "completed",
      progress: 100,
      dueDate: new Date(new Date().getFullYear(), 6, 4).toISOString(),
      labels: ["Docs"],
      linkedTaskIds: ["t5", "t3"],
    }),
    base({
      id: "t2",
      code: "T-1044",
      project: "Orion",
      title: "Investigate flaky checkout E2E",
      description: "Trace intermittent Playwright failures in the checkout flow and stabilize.",
      assignerId: "u3",
      priority: "high",
      status: "in_progress",
      progress: 20,
      dueDate: new Date(new Date().getFullYear(), 6, 7).toISOString(),
      labels: ["Bug", "QA"],
    }),
    base({
      id: "t3",
      code: "T-1043",
      project: "Nimbus",
      title: "Design onboarding empty states",
      description: "Design empty states for first-run onboarding across mobile and web.",
      assignerId: "u2",
      priority: "medium",
      status: "in_progress",
      progress: 80,
      dueDate: new Date(new Date().getFullYear(), 6, 9).toISOString(),
      labels: ["Design"],
    }),
    base({
      id: "t4",
      code: "T-1042",
      project: "Atlas",
      title: "Refactor auth middleware for edge runtime",
      description: "Port the auth middleware to be edge-compatible and add tests.",
      assignerId: "u4",
      priority: "high",
      status: "in_progress",
      progress: 55,
      dueDate: new Date(new Date().getFullYear(), 6, 11).toISOString(),
      labels: ["Backend"],
    }),
    base({
      id: "t5",
      code: "T-1047",
      project: "Atlas",
      title: "Kanban drag-and-drop UX polish",
      description: "Improve drop targets, hover states, and keyboard reordering.",
      assignerId: "u3",
      priority: "medium",
      status: "in_progress",
      progress: 40,
      dueDate: new Date(new Date().getFullYear(), 6, 13).toISOString(),
      labels: ["Frontend"],
    }),
    base({
      id: "t6",
      code: "T-1048",
      project: "Nimbus",
      title: "Migrate analytics to new pipeline",
      description: "Move analytics events to the new pipeline and validate parity.",
      assignerId: "u4",
      priority: "high",
      status: "todo",
      progress: 10,
      dueDate: new Date(new Date().getFullYear(), 6, 15).toISOString(),
      labels: ["Data"],
    }),
    base({
      id: "t7",
      code: "T-1045",
      project: "Helix",
      title: "Write API docs for public webhooks",
      description: "Author reference docs and examples for the public webhook endpoints.",
      assignerId: "u4",
      priority: "low",
      status: "todo",
      progress: 0,
      dueDate: new Date(new Date().getFullYear(), 6, 17).toISOString(),
      labels: ["Docs"],
    }),
  ];
}

function seedNotifications(): Notification[] {
  return [
    {
      id: "n1",
      title: "New task assigned",
      message: "Sara Novak assigned 'Investigate flaky checkout E2E'.",
      taskId: "t2",
      read: false,
      createdAt: daysFromNow(-2),
    },
    {
      id: "n2",
      title: "Deadline approaching",
      message: "'Refactor auth middleware for edge runtime' is due soon.",
      taskId: "t4",
      read: false,
      createdAt: daysFromNow(-1),
    },
    {
      id: "n3",
      title: "Comment on your task",
      message: "Marcus Lee commented on 'Quarterly performance report'.",
      taskId: "t1",
      read: true,
      createdAt: daysFromNow(-1),
    },
    {
      id: "n4",
      title: "Task completed",
      message: "You completed 'Quarterly performance report'.",
      taskId: "t1",
      read: true,
      createdAt: daysFromNow(-1),
    },
  ];
}

function seedActivity(): ActivityItem[] {
  return [
    {
      id: "a1",
      taskId: "t1",
      actorId: "u2",
      type: "assigned",
      message: "Marcus Lee assigned 'Quarterly performance report' to you.",
      createdAt: daysFromNow(-2),
    },
    {
      id: "a2",
      taskId: "t1",
      actorId: "u1",
      type: "completed",
      message: "You completed 'Quarterly performance report'.",
      createdAt: daysFromNow(-1),
    },
    {
      id: "a3",
      taskId: "t2",
      actorId: "u3",
      type: "assigned",
      message: "Sara Novak assigned 'Investigate flaky checkout E2E' to you.",
      createdAt: daysFromNow(-1),
    },
    {
      id: "a4",
      taskId: "t4",
      actorId: "u4",
      type: "assigned",
      message: "Priya Menon assigned 'Refactor auth middleware for edge runtime' to you.",
      createdAt: daysFromNow(-3),
    },
    {
      id: "a5",
      taskId: "t3",
      actorId: "u2",
      type: "review",
      message: "Marcus Lee moved 'Design onboarding empty states' to Review.",
      createdAt: daysFromNow(-1),
    },
  ];
}

function seedConversations(): Conversation[] {
  return [
    { id: "cv1", kind: "org", name: "TaskHub Org", memberIds: TEAM.map((e) => e.id) },
    { id: "cv2", kind: "channel", name: "#product", memberIds: ["u1", "u2", "u3", "u6"] },
    { id: "cv3", kind: "channel", name: "#engineering", memberIds: ["u1", "u3", "u5"] },
    { id: "cv4", kind: "dm", name: "Marcus Lee", memberIds: ["u1", "u2"] },
    { id: "cv5", kind: "dm", name: "Sara Novak", memberIds: ["u1", "u3"] },
  ];
}

function seedMessages(): ChatMessage[] {
  const now = Date.now();
  return [
    {
      id: "m1",
      conversationId: "cv1",
      authorId: "u2",
      text: "Morning team — reminder to log your clock-ins.",
      createdAt: new Date(now - 3600_000 * 5).toISOString(),
    },
    {
      id: "m2",
      conversationId: "cv1",
      authorId: "u4",
      text: "On it 👍",
      createdAt: new Date(now - 3600_000 * 4).toISOString(),
    },
    {
      id: "m3",
      conversationId: "cv2",
      authorId: "u6",
      text: "Launch brief draft is up for review.",
      createdAt: new Date(now - 3600_000 * 3).toISOString(),
      pinned: true,
    },
    {
      id: "m4",
      conversationId: "cv4",
      authorId: "u2",
      text: "Can you push the exec summary today?",
      createdAt: new Date(now - 3600_000 * 2).toISOString(),
    },
    {
      id: "m5",
      conversationId: "cv4",
      authorId: "u1",
      text: "Yes — sending in an hour.",
      createdAt: new Date(now - 3600_000).toISOString(),
    },
  ];
}

function seedEvents(): CalendarEvent[] {
  return [
    { id: "e1", title: "Team standup", date: daysFromNow(0), kind: "meeting" },
    { id: "e2", title: "Design review", date: daysFromNow(2), kind: "meeting" },
    { id: "e3", title: "Clocked in", date: daysFromNow(-1), kind: "attendance" },
    { id: "e4", title: "Clocked in", date: daysFromNow(-2), kind: "attendance" },
  ];
}

const INITIAL: State = {
  currentUserId: null,
  clockedInAt: null,
  lastSessionSeconds: null,
  theme: "light",
  notifPrefs: { taskAssigned: true, mentions: true, deadlines: true, chat: false },
  employees: TEAM,
  tasks: seedTasks(),
  notifications: seedNotifications(),
  activity: seedActivity(),
  conversations: seedConversations(),
  messages: seedMessages(),
  events: seedEvents(),
};

const KEY = "taskhub_state_v4";

function loadState(): State {
  if (typeof window === "undefined") return INITIAL;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return INITIAL;
    const parsed = JSON.parse(raw) as Partial<State>;
    return { ...INITIAL, ...parsed };
  } catch {
    return INITIAL;
  }
}

interface StoreValue {
  state: State;
  ready: boolean;
  login: (
    email: string,
    password: string,
  ) => { ok: true; employee: Employee } | { ok: false; reason: "not-found" | "wrong-password" };
  logout: () => void;
  createEmployee: (
    data: Omit<Employee, "id" | "presence"> & { presence?: Presence },
  ) => { ok: true; employee: Employee } | { ok: false; reason: "email-taken" };
  updateEmployee: (id: string, patch: Partial<Employee>) => void;
  clockIn: () => void;
  clockOut: () => void;
  setTheme: (t: State["theme"]) => void;
  setNotifPrefs: (p: State["notifPrefs"]) => void;
  createTask: (
    t: Omit<Task, "id" | "createdAt" | "progress" | "checklist" | "files" | "comments" | "status">,
  ) => Task;
  updateTask: (id: string, patch: Partial<Task>) => void;
  moveTask: (id: string, status: Status) => void;
  toggleChecklist: (taskId: string, itemId: string) => void;
  addChecklistItem: (taskId: string, text: string) => void;
  addFile: (taskId: string, file: TaskFile) => void;
  addComment: (taskId: string, text: string) => void;
  markNotifRead: (id: string) => void;
  markAllNotifsRead: () => void;
  deleteNotification: (id: string) => void;
  sendMessage: (
    conversationId: string,
    text: string,
    attachment?: { name: string; kind: string },
  ) => void;
  createConversation: (
    name: string,
    memberIds: string[],
    kind?: Conversation["kind"],
  ) => Conversation;
  editMessage: (messageId: string, text: string) => void;
  deleteMessage: (messageId: string) => void;
  toggleReaction: (messageId: string, emoji: string) => void;
  updateConversation: (
    conversationId: string,
    patch: Partial<Pick<Conversation, "name" | "memberIds">>,
  ) => void;
  archiveConversation: (conversationId: string, archived: boolean) => void;
  currentUser: () => Employee | null;
  employeeById: (id: string) => Employee | undefined;
}

const StoreCtx = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(INITIAL);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setState(loadState());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* ignore */
    }
  }, [state, ready]);

  useEffect(() => {
    const root = document.documentElement;
    const apply = (t: State["theme"]) => {
      const dark =
        t === "dark" ||
        (t === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
      root.classList.toggle("dark", dark);
    };
    apply(state.theme);
  }, [state.theme]);

  const patch = useCallback((p: Partial<State> | ((s: State) => Partial<State>)) => {
    setState((s) => ({ ...s, ...(typeof p === "function" ? p(s) : p) }));
  }, []);

  const value: StoreValue = {
    state,
    ready,
    login: (email, password) => {
      const emp = state.employees.find((e) => e.email.toLowerCase() === email.toLowerCase());
      if (!emp) return { ok: false, reason: "not-found" };
      // Admin accounts require the correct password. Employee accounts accept any
      // password for this demo (no real backend), matching prior behavior.
      if (emp.role === "admin" && emp.password && emp.password !== password) {
        return { ok: false, reason: "wrong-password" };
      }
      patch({ currentUserId: emp.id });
      return { ok: true, employee: emp };
    },
    logout: () => patch({ currentUserId: null, clockedInAt: null, lastSessionSeconds: null }),
    createEmployee: (data) => {
      const exists = state.employees.some(
        (e) => e.email.toLowerCase() === data.email.toLowerCase(),
      );
      if (exists) return { ok: false, reason: "email-taken" };
      const employee: Employee = {
        id: `u${Date.now()}`,
        presence: "active",
        ...data,
      };
      setState((s) => ({ ...s, employees: [...s.employees, employee] }));
      return { ok: true, employee };
    },
    updateEmployee: (id, patch) =>
      setState((s) => ({
        ...s,
        employees: s.employees.map((e) => (e.id === id ? { ...e, ...patch } : e)),
      })),
    clockIn: () => patch({ clockedInAt: new Date().toISOString(), lastSessionSeconds: null }),
    clockOut: () =>
      setState((s) => ({
        ...s,
        clockedInAt: null,
        lastSessionSeconds: s.clockedInAt
          ? Math.max(0, Math.floor((Date.now() - new Date(s.clockedInAt).getTime()) / 1000))
          : s.lastSessionSeconds,
      })),
    setTheme: (theme) => patch({ theme }),
    setNotifPrefs: (notifPrefs) => patch({ notifPrefs }),
    createTask: (data) => {
      const task: Task = {
        ...data,
        id: `t${Date.now()}`,
        status: "todo",
        progress: 0,
        checklist: [],
        files: [],
        comments: [],
        createdAt: new Date().toISOString(),
      };
      setState((s) => ({
        ...s,
        tasks: [task, ...s.tasks],
        activity: [
          {
            id: `a${Date.now()}`,
            taskId: task.id,
            actorId: task.assignerId,
            type: "created",
            message: `${s.employees.find((e) => e.id === task.assignerId)?.name ?? "Someone"} created '${task.title}'.`,
            createdAt: new Date().toISOString(),
          },
          ...s.activity,
        ],
        notifications: [
          {
            id: `n${Date.now()}`,
            title: "New task assigned",
            message: `You were assigned '${task.title}'.`,
            taskId: task.id,
            read: false,
            createdAt: new Date().toISOString(),
          },
          ...s.notifications,
        ],
      }));
      return task;
    },
    updateTask: (id, p) =>
      setState((s) => ({ ...s, tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...p } : t)) })),
    moveTask: (id, status) =>
      setState((s) => {
        const task = s.tasks.find((t) => t.id === id);
        if (!task) return s;
        return {
          ...s,
          tasks: s.tasks.map((t) =>
            t.id === id ? { ...t, status, progress: status === "completed" ? 100 : t.progress } : t,
          ),
          activity: [
            {
              id: `a${Date.now()}`,
              taskId: id,
              actorId: s.currentUserId ?? "u1",
              type: "status",
              message: `Status changed to ${status.replace("_", " ")} on '${task.title}'.`,
              createdAt: new Date().toISOString(),
            },
            ...s.activity,
          ],
        };
      }),
    toggleChecklist: (taskId, itemId) =>
      setState((s) => ({
        ...s,
        tasks: s.tasks.map((t) => {
          if (t.id !== taskId) return t;
          const checklist = t.checklist.map((i) => (i.id === itemId ? { ...i, done: !i.done } : i));
          const done = checklist.filter((i) => i.done).length;
          const progress = checklist.length
            ? Math.round((done / checklist.length) * 100)
            : t.progress;
          return { ...t, checklist, progress };
        }),
      })),
    addChecklistItem: (taskId, text) =>
      setState((s) => ({
        ...s,
        tasks: s.tasks.map((t) =>
          t.id === taskId
            ? { ...t, checklist: [...t.checklist, { id: `c${Date.now()}`, text, done: false }] }
            : t,
        ),
      })),
    addFile: (taskId, file) =>
      setState((s) => ({
        ...s,
        tasks: s.tasks.map((t) => (t.id === taskId ? { ...t, files: [...t.files, file] } : t)),
      })),
    addComment: (taskId, text) =>
      setState((s) => ({
        ...s,
        tasks: s.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                comments: [
                  ...t.comments,
                  {
                    id: `cm${Date.now()}`,
                    authorId: s.currentUserId ?? "u1",
                    text,
                    createdAt: new Date().toISOString(),
                  },
                ],
              }
            : t,
        ),
      })),
    markNotifRead: (id) =>
      setState((s) => ({
        ...s,
        notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
      })),
    markAllNotifsRead: () =>
      setState((s) => ({
        ...s,
        notifications: s.notifications.map((n) => ({ ...n, read: true })),
      })),
    deleteNotification: (id) =>
      setState((s) => ({ ...s, notifications: s.notifications.filter((n) => n.id !== id) })),
    sendMessage: (conversationId, text, attachment) =>
      setState((s) => ({
        ...s,
        messages: [
          ...s.messages,
          {
            id: `m${Date.now()}`,
            conversationId,
            authorId: s.currentUserId ?? "u1",
            text,
            attachment,
            createdAt: new Date().toISOString(),
          },
        ],
      })),
    createConversation: (name, memberIds, kind = "dm") => {
      const conv: Conversation = { id: `cv${Date.now()}`, kind, name, memberIds };
      setState((s) => ({ ...s, conversations: [...s.conversations, conv] }));
      return conv;
    },
    editMessage: (messageId, text) =>
      setState((s) => ({
        ...s,
        messages: s.messages.map((m) => (m.id === messageId ? { ...m, text } : m)),
      })),
    deleteMessage: (messageId) =>
      setState((s) => ({ ...s, messages: s.messages.filter((m) => m.id !== messageId) })),
    toggleReaction: (messageId, emoji) =>
      setState((s) => ({
        ...s,
        messages: s.messages.map((m) => {
          if (m.id !== messageId) return m;
          const uid = s.currentUserId ?? "u1";
          const reactions = { ...(m.reactions ?? {}) };
          const users = reactions[emoji] ?? [];
          if (users.includes(uid)) {
            const next = users.filter((u) => u !== uid);
            if (next.length === 0) delete reactions[emoji];
            else reactions[emoji] = next;
          } else {
            reactions[emoji] = [...users, uid];
          }
          return { ...m, reactions };
        }),
      })),
    updateConversation: (conversationId, patch) =>
      setState((s) => ({
        ...s,
        conversations: s.conversations.map((c) =>
          c.id === conversationId ? { ...c, ...patch } : c,
        ),
      })),
    archiveConversation: (conversationId, archived) =>
      setState((s) => ({
        ...s,
        conversations: s.conversations.map((c) =>
          c.id === conversationId ? { ...c, archived } : c,
        ),
      })),
    currentUser: () => state.employees.find((e) => e.id === state.currentUserId) ?? null,
    employeeById: (id) => state.employees.find((e) => e.id === id),
  };

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreCtx);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}

export function useClockTimer(): string {
  const { state } = useStore();
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!state.clockedInAt) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [state.clockedInAt]);
  if (!state.clockedInAt) return "00:00:00";
  const diff = Math.max(0, Math.floor((now - new Date(state.clockedInAt).getTime()) / 1000));
  const h = String(Math.floor(diff / 3600)).padStart(2, "0");
  const m = String(Math.floor((diff % 3600) / 60)).padStart(2, "0");
  const s = String(diff % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

export function initialsOf(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}
