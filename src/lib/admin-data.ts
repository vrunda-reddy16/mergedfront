import {
  AlertTriangle,
  UserPlus,
  Layers,
  Settings,
  ShieldCheck,
  CheckCircle2,
  MessageSquare,
  FileText,
  Upload,
  type LucideIcon,
} from "lucide-react";

export type NotificationKind = "task" | "meeting" | "system";

export type Notification = {
  id: string;
  icon: LucideIcon;
  text: string;
  time: string;
  tone: "warn" | "info" | "danger";
  kind: NotificationKind;
  refId: string;
};

export const notifications: Notification[] = [
  {
    id: "n1",
    icon: AlertTriangle,
    text: "Task 'Finalize API v3 schema' is overdue",
    time: "just now",
    tone: "warn",
    kind: "task",
    refId: "t1",
  },
  {
    id: "n2",
    icon: UserPlus,
    text: "Meeting 'Sprint planning' starts in 30 minutes",
    time: "30 min ago",
    tone: "info",
    kind: "meeting",
    refId: "m1",
  },
  {
    id: "n3",
    icon: Layers,
    text: "Task 'Ship analytics dashboard beta' updated",
    time: "1 h ago",
    tone: "info",
    kind: "task",
    refId: "t2",
  },
  {
    id: "n4",
    icon: Settings,
    text: "System update v4.12 is available",
    time: "Yesterday",
    tone: "info",
    kind: "system",
    refId: "system",
  },
  {
    id: "n5",
    icon: ShieldCheck,
    text: "Security alert: 3 failed admin logins",
    time: "Yesterday",
    tone: "danger",
    kind: "system",
    refId: "system",
  },
];

export type Deadline = {
  id: string;
  kind: "task" | "meeting";
  refId: string;
  task: string;
  project: string;
  due: string;
  priority: "Critical" | "High" | "Medium" | "Low";
  owner: string;
};

export const deadlines: Deadline[] = [
  {
    id: "d1",
    kind: "task",
    refId: "t1",
    task: "Finalize API v3 schema",
    project: "Atlas Platform Rewrite",
    due: "Jul 9, 2026",
    priority: "High",
    owner: "Sarah Chen",
  },
  {
    id: "d2",
    kind: "task",
    refId: "t2",
    task: "Ship analytics dashboard beta",
    project: "Orion Analytics",
    due: "Jul 11, 2026",
    priority: "Critical",
    owner: "David Park",
  },
  {
    id: "d3",
    kind: "meeting",
    refId: "m1",
    task: "Design review — checkout flow",
    project: "Helix Design System",
    due: "Jul 13, 2026",
    priority: "Medium",
    owner: "Lena Ortiz",
  },
  {
    id: "d4",
    kind: "task",
    refId: "t3",
    task: "Load-test new EKS cluster",
    project: "Nimbus Cloud Migration",
    due: "Jul 15, 2026",
    priority: "High",
    owner: "Priya Patel",
  },
];

export type TaskStatus = "Todo" | "In Progress" | "In Review" | "Completed";
export type TaskPriority = "Critical" | "High" | "Medium" | "Low";

export type Task = {
  id: string;
  title: string;
  project: string;
  owner: string;
  priority: TaskPriority;
  due: string;
  createdAt: string;
  status: TaskStatus;
  description: string;
  role?: string;
  assignedBy?: string;
  attachments?: string[];
};

export const tasks: Task[] = [
  {
    id: "t1",
    title: "Finalize API v3 schema",
    project: "Atlas Platform Rewrite",
    owner: "Sarah Chen",
    priority: "High",
    due: "Jul 9, 2026",
    createdAt: "Jul 1, 2026",
    status: "In Progress",
    description:
      "Lock down the v3 REST schema, publish OpenAPI spec, and notify @david.park downstream consumers.",
    role: "Backend Engineer",
    assignedBy: "Super Admin",
  },
  {
    id: "t2",
    title: "Ship analytics dashboard beta",
    project: "Orion Analytics",
    owner: "David Park",
    priority: "Critical",
    due: "Jul 11, 2026",
    createdAt: "Jul 5, 2026",
    status: "In Progress",
    description: "Cut a beta build of the analytics dashboard and enable it for pilot customers.",
    role: "Team Lead",
    assignedBy: "Super Admin",
  },
  {
    id: "t3",
    title: "Load-test new EKS cluster",
    project: "Nimbus Cloud Migration",
    owner: "Priya Patel",
    priority: "High",
    due: "Jul 15, 2026",
    createdAt: "Jul 6, 2026",
    status: "Todo",
    description: "Run k6 load tests against the new EKS cluster and record p95/p99 latency.",
    role: "Architect",
    assignedBy: "Super Admin",
  },
  {
    id: "t4",
    title: "Refresh onboarding illustrations",
    project: "Helix Design System",
    owner: "Lena Ortiz",
    priority: "Medium",
    due: "Jul 22, 2026",
    createdAt: "Jun 25, 2026",
    status: "In Review",
    description: "Ship the new illustration set for onboarding across web and mobile.",
    role: "Design Lead",
    assignedBy: "Super Admin",
  },
  {
    id: "t5",
    title: "Migrate legacy auth to OIDC",
    project: "Atlas Platform Rewrite",
    owner: "Sarah Chen",
    priority: "Critical",
    due: "Jun 30, 2026",
    createdAt: "Jun 15, 2026",
    status: "Completed",
    description: "Retire the legacy JWT stack, cut over to OIDC.",
    role: "Backend Engineer",
    assignedBy: "Super Admin",
  },
  {
    id: "t6",
    title: "Q2 KPI report",
    project: "Orion Analytics",
    owner: "David Park",
    priority: "Medium",
    due: "Jun 24, 2026",
    createdAt: "Jun 10, 2026",
    status: "Completed",
    description: "Deliver Q2 KPI report to the exec team.",
    role: "Team Lead",
    assignedBy: "Super Admin",
  },
];

export const tasksById: Record<string, Task> = Object.fromEntries(tasks.map((t) => [t.id, t]));

export const meetingsById: Record<
  string,
  { title: string; project: string; host: string; when: string; agenda: string }
> = {
  m1: {
    title: "Design review — checkout flow",
    project: "Helix Design System",
    host: "Lena Ortiz",
    when: "Fri, 10:00 AM",
    agenda: "Walk through the new checkout flow, gather feedback, and align on next steps.",
  },
};

export type Employee = {
  id: string;
  name: string;
  email: string;
  phone: string;
  empId: string;
  dept: string;
  role: string;
  status: "Active" | "Away" | "Suspended";
  project: string;
  workingOnToday: string;
};

export const employees: Employee[] = [
  {
    id: "u1",
    name: "Sarah Chen",
    email: "sarah.chen@enterprise.io",
    phone: "+1 555 010 2201",
    empId: "EMP-00121",
    dept: "Engineering",
    role: "Project Manager",
    status: "Active",
    project: "Atlas Platform Rewrite",
    workingOnToday: "Reviewing API v3 schema PRs and prepping tomorrow's release.",
  },
  {
    id: "u2",
    name: "David Park",
    email: "david.park@enterprise.io",
    phone: "+1 555 010 2202",
    empId: "EMP-00122",
    dept: "Analytics",
    role: "Team Lead",
    status: "Active",
    project: "Orion Analytics",
    workingOnToday: "Cutting the analytics dashboard beta build for pilot customers.",
  },
  {
    id: "u3",
    name: "Priya Patel",
    email: "priya.patel@enterprise.io",
    phone: "+1 555 010 2203",
    empId: "EMP-00123",
    dept: "Cloud Ops",
    role: "Architect",
    status: "Active",
    project: "Nimbus Cloud Migration",
    workingOnToday: "Load-testing the new EKS cluster and tuning autoscaling.",
  },
  {
    id: "u4",
    name: "Lena Ortiz",
    email: "lena.ortiz@enterprise.io",
    phone: "+1 555 010 2204",
    empId: "EMP-00124",
    dept: "Design",
    role: "Design Lead",
    status: "Away",
    project: "Helix Design System",
    workingOnToday: "Out of office — back Monday.",
  },
  {
    id: "u5",
    name: "James Wu",
    email: "james.wu@enterprise.io",
    phone: "+1 555 010 2205",
    empId: "EMP-00125",
    dept: "Mobile",
    role: "Engineer",
    status: "Suspended",
    project: "Mobile App v5",
    workingOnToday: "Account suspended pending review.",
  },
  {
    id: "u6",
    name: "Nora Grant",
    email: "nora.grant@enterprise.io",
    phone: "+1 555 010 2206",
    empId: "EMP-00126",
    dept: "Marketing",
    role: "Manager",
    status: "Active",
    project: "Q3 Launch Campaign",
    workingOnToday: "Finalizing Q3 launch messaging with product marketing.",
  },
];

export const employeesById: Record<string, Employee> = Object.fromEntries(
  employees.map((e) => [e.id, e]),
);

export type EmployeeTasks = { inProgress: string[]; past: string[] };

export const employeeTasks: Record<string, EmployeeTasks> = {
  u1: { inProgress: ["t1"], past: ["t5"] },
  u2: { inProgress: ["t2"], past: ["t6"] },
  u3: { inProgress: ["t3"], past: [] },
  u4: { inProgress: ["t4"], past: [] },
  u5: { inProgress: [], past: [] },
  u6: { inProgress: [], past: [] },
};

export type ActivityItem = { id: string; icon: LucideIcon; text: string; time: string };

export const employeeActivity: Record<string, ActivityItem[]> = {
  u1: [
    {
      id: "a1",
      icon: CheckCircle2,
      text: "Marked 'Migrate legacy auth to OIDC' as completed",
      time: "Jul 1, 2026",
    },
    {
      id: "a2",
      icon: MessageSquare,
      text: "Commented on 'Finalize API v3 schema'",
      time: "5 h ago",
    },
    { id: "a3", icon: Upload, text: "Uploaded api-v3-draft.pdf", time: "Yesterday" },
    { id: "a4", icon: FileText, text: "Created spec 'Auth cutover plan'", time: "2 days ago" },
  ],
  u2: [
    { id: "a1", icon: CheckCircle2, text: "Delivered Q2 KPI report", time: "1 d ago" },
    { id: "a2", icon: MessageSquare, text: "Updated status on 'Analytics beta'", time: "3 h ago" },
  ],
  u3: [{ id: "a1", icon: FileText, text: "Drafted 'Cluster load-test plan'", time: "4 h ago" }],
  u4: [
    { id: "a1", icon: Upload, text: "Uploaded onboarding-illustrations-v2.fig", time: "3 d ago" },
  ],
  u5: [],
  u6: [{ id: "a1", icon: MessageSquare, text: "Kicked off Q3 launch sync", time: "1 h ago" }],
};

export type ProductivityRange = "week" | "month" | "year";

export const productivity: Record<
  string,
  Record<ProductivityRange, { label: string; value: number }[]>
> = {
  u1: {
    week: [
      { label: "Mon", value: 6 },
      { label: "Tue", value: 8 },
      { label: "Wed", value: 5 },
      { label: "Thu", value: 9 },
      { label: "Fri", value: 7 },
      { label: "Sat", value: 2 },
      { label: "Sun", value: 1 },
    ],
    month: [
      { label: "W1", value: 22 },
      { label: "W2", value: 28 },
      { label: "W3", value: 31 },
      { label: "W4", value: 26 },
    ],
    year: [
      { label: "Q1", value: 92 },
      { label: "Q2", value: 108 },
      { label: "Q3", value: 121 },
      { label: "Q4", value: 97 },
    ],
  },
  u2: {
    week: [
      { label: "Mon", value: 5 },
      { label: "Tue", value: 7 },
      { label: "Wed", value: 8 },
      { label: "Thu", value: 6 },
      { label: "Fri", value: 9 },
      { label: "Sat", value: 3 },
      { label: "Sun", value: 0 },
    ],
    month: [
      { label: "W1", value: 18 },
      { label: "W2", value: 24 },
      { label: "W3", value: 27 },
      { label: "W4", value: 23 },
    ],
    year: [
      { label: "Q1", value: 80 },
      { label: "Q2", value: 95 },
      { label: "Q3", value: 110 },
      { label: "Q4", value: 88 },
    ],
  },
  u3: {
    week: [
      { label: "Mon", value: 4 },
      { label: "Tue", value: 6 },
      { label: "Wed", value: 7 },
      { label: "Thu", value: 5 },
      { label: "Fri", value: 8 },
      { label: "Sat", value: 1 },
      { label: "Sun", value: 1 },
    ],
    month: [
      { label: "W1", value: 16 },
      { label: "W2", value: 21 },
      { label: "W3", value: 25 },
      { label: "W4", value: 20 },
    ],
    year: [
      { label: "Q1", value: 70 },
      { label: "Q2", value: 84 },
      { label: "Q3", value: 98 },
      { label: "Q4", value: 82 },
    ],
  },
  u4: {
    week: [
      { label: "Mon", value: 3 },
      { label: "Tue", value: 5 },
      { label: "Wed", value: 4 },
      { label: "Thu", value: 0 },
      { label: "Fri", value: 0 },
      { label: "Sat", value: 0 },
      { label: "Sun", value: 0 },
    ],
    month: [
      { label: "W1", value: 14 },
      { label: "W2", value: 18 },
      { label: "W3", value: 12 },
      { label: "W4", value: 8 },
    ],
    year: [
      { label: "Q1", value: 60 },
      { label: "Q2", value: 72 },
      { label: "Q3", value: 55 },
      { label: "Q4", value: 40 },
    ],
  },
  u5: {
    week: [
      { label: "Mon", value: 0 },
      { label: "Tue", value: 0 },
      { label: "Wed", value: 0 },
      { label: "Thu", value: 0 },
      { label: "Fri", value: 0 },
      { label: "Sat", value: 0 },
      { label: "Sun", value: 0 },
    ],
    month: [
      { label: "W1", value: 0 },
      { label: "W2", value: 0 },
      { label: "W3", value: 0 },
      { label: "W4", value: 0 },
    ],
    year: [
      { label: "Q1", value: 10 },
      { label: "Q2", value: 5 },
      { label: "Q3", value: 0 },
      { label: "Q4", value: 0 },
    ],
  },
  u6: {
    week: [
      { label: "Mon", value: 4 },
      { label: "Tue", value: 5 },
      { label: "Wed", value: 6 },
      { label: "Thu", value: 7 },
      { label: "Fri", value: 5 },
      { label: "Sat", value: 1 },
      { label: "Sun", value: 0 },
    ],
    month: [
      { label: "W1", value: 15 },
      { label: "W2", value: 19 },
      { label: "W3", value: 22 },
      { label: "W4", value: 18 },
    ],
    year: [
      { label: "Q1", value: 65 },
      { label: "Q2", value: 78 },
      { label: "Q3", value: 90 },
      { label: "Q4", value: 74 },
    ],
  },
};
