import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  Paperclip,
  Smile,
  AtSign,
  Send,
  MoreVertical,
  Archive,
  Settings2,
  UserPlus,
  Trash2,
  Pencil,
  Users,
  MessageSquarePlus,
  X,
  File as FileIcon,
  Check,
  SmilePlus,
  CalendarPlus,
  Bell,
  BellOff,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";

import { usePageDescription } from "@/components/admin/PageMeta";
import { employees } from "@/lib/admin-data";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/chats")({
  component: ChatsPage,
});

const ME_ID = "me";
const ME_NAME = "Super Admin";

type Attachment = { id: string; name: string; size: number };
type Reaction = { emoji: string; users: string[] };
type Message = {
  id: string;
  chatId: string;
  authorId: string;
  authorName: string;
  text: string;
  time: string;
  attachments?: Attachment[];
  mentions?: string[];
  reactions?: Reaction[];
};

type Chat = {
  id: string;
  type: "dm" | "group";
  name: string;
  memberIds: string[]; // excludes "me"
  archived: boolean;
  lastActivity: number;
};

const EMOJIS = ["👍", "❤️", "😂", "🎉", "🔥", "👀", "🙏", "😮", "😢", "🚀", "✅", "💡"];

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function formatTime(ts: number) {
  const d = new Date(ts);
  const now = new Date();
  const sameDay =
    d.getDate() === now.getDate() &&
    d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear();
  if (sameDay) return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  return d.toLocaleDateString([], { month: "short", day: "numeric" });
}

function chatDisplayName(c: Chat) {
  if (c.type === "dm") {
    if (c.memberIds[0] === ME_ID) return ME_NAME;
    const other = employees.find((e) => e.id === c.memberIds[0]);
    return other?.name ?? c.name;
  }
  return c.name;
}

const now = Date.now();
const SELF_CHAT_ID = "c-self";
const seedChats: Chat[] = [
  {
    id: SELF_CHAT_ID,
    type: "dm",
    name: ME_NAME,
    memberIds: [ME_ID],
    archived: false,
    lastActivity: now - 1000 * 60,
  },
  {
    id: "c1",
    type: "group",
    name: "Interns - Autonomics",
    memberIds: ["u1", "u2", "u3", "u4"],
    archived: false,
    lastActivity: now - 1000 * 60 * 5,
  },
  {
    id: "c2",
    type: "dm",
    name: "Sarah Chen",
    memberIds: ["u1"],
    archived: false,
    lastActivity: now - 1000 * 60 * 60,
  },
  {
    id: "c3",
    type: "dm",
    name: "David Park",
    memberIds: ["u2"],
    archived: false,
    lastActivity: now - 1000 * 60 * 60 * 3,
  },
  {
    id: "c4",
    type: "group",
    name: "TaskHub - Review",
    memberIds: ["u1", "u3", "u6"],
    archived: false,
    lastActivity: now - 1000 * 60 * 60 * 24,
  },
];

const seedMessages: Message[] = [
  {
    id: "m1",
    chatId: "c1",
    authorId: "u2",
    authorName: "David Park",
    text: "Shared the PRD in the group. Please review by EOD.",
    time: new Date(now - 1000 * 60 * 30).toISOString(),
    attachments: [{ id: "a1", name: "TaskHub_PRD_1.pdf", size: 240_000 }],
    reactions: [{ emoji: "👍", users: ["u1", "u3"] }],
  },
  {
    id: "m2",
    chatId: "c1",
    authorId: "u1",
    authorName: "Sarah Chen",
    text: "Thanks @Super — will circle back after standup.",
    time: new Date(now - 1000 * 60 * 20).toISOString(),
    mentions: [ME_ID],
  },
  {
    id: "m3",
    chatId: "c1",
    authorId: ME_ID,
    authorName: ME_NAME,
    text: "Sounds good 🚀",
    time: new Date(now - 1000 * 60 * 5).toISOString(),
  },
  {
    id: "m4",
    chatId: "c2",
    authorId: "u1",
    authorName: "Sarah Chen",
    text: "Hey, do you have a minute for a quick sync?",
    time: new Date(now - 1000 * 60 * 60).toISOString(),
  },
];

function ChatsPage() {
  usePageDescription("Direct messages and group chats across your organization.");
  const [chats, setChats] = useState<Chat[]>(seedChats);
  const [messages, setMessages] = useState<Message[]>(seedMessages);
  const [activeId, setActiveId] = useState<string>(seedChats[0].id);
  const [query, setQuery] = useState("");
  const [mutedIds, setMutedIds] = useState<string[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const activeChat = chats.find((c) => c.id === activeId);

  const filteredChats = useMemo(() => {
    return chats
      .filter((c) => chatDisplayName(c).toLowerCase().includes(query.toLowerCase()))
      .sort((a, b) => {
        if (a.archived !== b.archived) return a.archived ? 1 : -1;
        return b.lastActivity - a.lastActivity;
      });
  }, [chats, query]);

  const activeMessages = useMemo(
    () =>
      messages
        .filter((m) => m.chatId === activeId)
        .sort((a, b) => +new Date(a.time) - +new Date(b.time)),
    [messages, activeId],
  );

  function upsertChat(c: Chat, andActivate = true) {
    setChats((prev) => [c, ...prev.filter((x) => x.id !== c.id)]);
    if (andActivate) setActiveId(c.id);
  }

  function unarchiveOnActivity(id: string) {
    setChats((prev) =>
      prev.map((c) => (c.id === id && c.archived ? { ...c, archived: false } : c)),
    );
  }

  function sendMessage(text: string, attachments: Attachment[], mentions: string[]) {
    if (!activeChat) return;
    if (!text.trim() && attachments.length === 0) return;
    const msg: Message = {
      id: `m${Date.now()}`,
      chatId: activeChat.id,
      authorId: ME_ID,
      authorName: ME_NAME,
      text: text.trim(),
      time: new Date().toISOString(),
      attachments: attachments.length ? attachments : undefined,
      mentions: mentions.length ? mentions : undefined,
    };
    setMessages((prev) => [...prev, msg]);
    setChats((prev) =>
      prev.map((c) =>
        c.id === activeChat.id ? { ...c, lastActivity: Date.now(), archived: false } : c,
      ),
    );
  }

  function reactTo(msgId: string, emoji: string) {
    setMessages((prev) =>
      prev.map((m) => {
        if (m.id !== msgId) return m;
        const rx = m.reactions ? [...m.reactions] : [];
        const idx = rx.findIndex((r) => r.emoji === emoji);
        if (idx === -1) {
          rx.push({ emoji, users: [ME_ID] });
        } else {
          const has = rx[idx].users.includes(ME_ID);
          const users = has ? rx[idx].users.filter((u) => u !== ME_ID) : [...rx[idx].users, ME_ID];
          if (users.length === 0) rx.splice(idx, 1);
          else rx[idx] = { ...rx[idx], users };
        }
        return { ...m, reactions: rx };
      }),
    );
  }

  function toggleMute(id: string) {
    setMutedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    toast.success(mutedIds.includes(id) ? "Chat unmuted" : "Chat muted");
  }

  function leaveChat(id: string) {
    setChats((prev) => prev.filter((c) => c.id !== id));
    setMessages((prev) => prev.filter((m) => m.chatId !== id));
    const next = chats.find((c) => c.id !== id);
    if (next) setActiveId(next.id);
    toast.success("Left chat");
  }

  function openDmWithEmployee(empId: string) {
    if (empId === ME_ID) return;
    const existing = chats.find((c) => c.type === "dm" && c.memberIds[0] === empId);
    if (existing) {
      setChats((prev) => prev.map((c) => (c.id === existing.id ? { ...c, archived: false } : c)));
      setActiveId(existing.id);
      return;
    }
    const emp = employees.find((e) => e.id === empId);
    if (!emp) return;
    upsertChat({
      id: `c${Date.now()}`,
      type: "dm",
      name: emp.name,
      memberIds: [empId],
      archived: false,
      lastActivity: Date.now(),
    });
  }

  function handleMentionClick(tag: string) {
    const first = tag.replace(/^@/, "").toLowerCase();
    if (!first) return;
    if (first === ME_NAME.split(" ")[0].toLowerCase() || first === "super" || first === "you")
      return;
    const inChat = activeChat ? employees.filter((e) => activeChat.memberIds.includes(e.id)) : [];
    const match =
      inChat.find((e) => e.name.split(" ")[0].toLowerCase() === first) ??
      employees.find((e) => e.name.split(" ")[0].toLowerCase() === first);
    if (!match) {
      toast.info(`No user found for ${tag}`);
      return;
    }
    openDmWithEmployee(match.id);
  }

  return (
    <div className="animate-in fade-in duration-500 h-full min-h-0">
      <div
        className={cn(
          "grid grid-cols-1 h-full min-h-0 overflow-hidden transition-[grid-template-columns] duration-300",
          sidebarOpen ? "md:grid-cols-[300px_1fr]" : "md:grid-cols-[0px_1fr]",
        )}
      >
        {/* Left: chat list */}
        <div
          className={cn(
            "flex flex-col min-h-0 border-r border-border bg-card overflow-hidden transition-all",
            !sidebarOpen && "md:opacity-0 md:pointer-events-none md:w-0",
          )}
        >
          <div className="p-3 space-y-3 border-b border-border">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search chats"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="pl-8 h-9 rounded-[10px]"
                />
              </div>
              <NewChatDialog onCreate={upsertChat} />
            </div>
          </div>
          <ScrollArea className="flex-1 min-h-0">
            <ul className="p-2 space-y-1">
              {filteredChats.length === 0 && (
                <li className="p-6 text-center text-xs text-muted-foreground">
                  No chats yet. Start one.
                </li>
              )}
              {filteredChats.map((c) => {
                const last = messages
                  .filter((m) => m.chatId === c.id)
                  .sort((a, b) => +new Date(b.time) - +new Date(a.time))[0];
                const isActive = c.id === activeId;
                return (
                  <li key={c.id}>
                    <button
                      onClick={() => setActiveId(c.id)}
                      className={cn(
                        "w-full flex items-start gap-3 rounded-[12px] px-2.5 py-2 text-left transition",
                        isActive ? "bg-accent" : "hover:bg-accent/60",
                        c.archived && "opacity-60",
                      )}
                    >
                      <ChatAvatar chat={c} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-sm font-medium">{chatDisplayName(c)}</span>
                          <span className="text-[10px] text-muted-foreground shrink-0">
                            {formatTime(c.lastActivity)}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {c.type === "group" && (
                            <Badge variant="secondary" className="h-4 px-1.5 text-[9px]">
                              <Users className="h-2.5 w-2.5 mr-0.5" />
                              {c.memberIds.length + 1}
                            </Badge>
                          )}
                          {c.archived && (
                            <Badge variant="outline" className="h-4 px-1.5 text-[9px]">
                              <Archive className="h-2.5 w-2.5 mr-0.5" />
                              Archived
                            </Badge>
                          )}
                          <p className="truncate text-xs text-muted-foreground">
                            {last
                              ? `${last.authorId === ME_ID ? ME_NAME : last.authorName.split(" ")[0]}: ${last.text || (last.attachments?.length ? "📎 Attachment" : "")}`
                              : "No messages yet"}
                          </p>
                        </div>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </ScrollArea>
        </div>

        {/* Right: active chat */}
        {activeChat ? (
          <ChatPane
            chat={activeChat}
            messages={activeMessages}
            muted={mutedIds.includes(activeChat.id)}
            sidebarOpen={sidebarOpen}
            onToggleSidebar={() => setSidebarOpen((v) => !v)}
            onSend={(t, a, m) => {
              sendMessage(t, a, m);
              unarchiveOnActivity(activeChat.id);
            }}
            onReact={reactTo}
            onMute={() => toggleMute(activeChat.id)}
            onLeave={() => leaveChat(activeChat.id)}
            onUpdateChat={(updated) =>
              setChats((prev) => prev.map((c) => (c.id === updated.id ? updated : c)))
            }
            onMentionClick={handleMentionClick}
          />
        ) : (
          <div className="flex items-center justify-center bg-card text-sm text-muted-foreground">
            Select a chat to start messaging.
          </div>
        )}
      </div>
    </div>
  );
}

function ChatAvatar({ chat }: { chat: Chat }) {
  const name = chatDisplayName(chat);
  return (
    <Avatar className="h-9 w-9 shrink-0">
      <AvatarFallback
        className={cn(
          "text-[11px] font-semibold",
          chat.type === "group" ? "bg-primary/15 text-primary" : "bg-secondary text-foreground",
        )}
      >
        {chat.type === "group" ? <Users className="h-4 w-4" /> : initials(name)}
      </AvatarFallback>
    </Avatar>
  );
}

function ChatPane({
  chat,
  messages,
  muted,
  sidebarOpen,
  onToggleSidebar,
  onSend,
  onReact,
  onMute,
  onLeave,
  onUpdateChat,
  onMentionClick,
}: {
  chat: Chat;
  messages: Message[];
  muted: boolean;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  onSend: (text: string, attachments: Attachment[], mentions: string[]) => void;
  onReact: (msgId: string, emoji: string) => void;
  onMute: () => void;
  onLeave: () => void;
  onUpdateChat: (c: Chat) => void;
  onMentionClick: (tag: string) => void;
}) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages.length, chat.id]);

  return (
    <div className="flex flex-col min-h-0 bg-card overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-border p-3">
        <div className="flex items-center gap-3 min-w-0">
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full hidden md:inline-flex"
            onClick={onToggleSidebar}
            aria-label={sidebarOpen ? "Hide chat list" : "Show chat list"}
            title={sidebarOpen ? "Hide chat list" : "Show chat list"}
          >
            {sidebarOpen ? (
              <PanelLeftClose className="h-4 w-4" />
            ) : (
              <PanelLeftOpen className="h-4 w-4" />
            )}
          </Button>
          <ChatAvatar chat={chat} />
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold">{chatDisplayName(chat)}</div>
            <div className="truncate text-xs text-muted-foreground">
              {chat.type === "group"
                ? `${chat.memberIds.length + 1} members`
                : (employees.find((e) => e.id === chat.memberIds[0])?.role ?? "Direct message")}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {chat.type === "group" && <GroupSettingsDialog chat={chat} onUpdate={onUpdateChat} />}
          <ScheduleMeetingDialog
            chat={chat}
            open={scheduleOpen}
            onOpenChange={setScheduleOpen}
            onScheduled={(summary) => onSend(summary, [], [])}
          />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full" aria-label="More">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuItem
                onSelect={(e) => {
                  e.preventDefault();
                  setScheduleOpen(true);
                }}
              >
                <CalendarPlus className="h-4 w-4 mr-2" /> Schedule meeting
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onMute}>
                {muted ? (
                  <>
                    <Bell className="h-4 w-4 mr-2" /> Unmute
                  </>
                ) : (
                  <>
                    <BellOff className="h-4 w-4 mr-2" /> Mute
                  </>
                )}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={onLeave}
                className="text-destructive focus:text-destructive"
              >
                <LogOut className="h-4 w-4 mr-2" /> Leave
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1">
        <div ref={scrollRef} className="flex flex-col gap-3 p-4">
          {messages.length === 0 && (
            <div className="text-center text-xs text-muted-foreground py-10">
              No messages yet. Say hello 👋
            </div>
          )}
          {messages.map((m) => (
            <MessageBubble
              key={m.id}
              message={m}
              onReact={onReact}
              onMentionClick={onMentionClick}
            />
          ))}
        </div>
      </ScrollArea>

      {/* Composer */}
      <Composer chat={chat} onSend={onSend} />
    </div>
  );
}

function MessageBubble({
  message,
  onReact,
  onMentionClick,
}: {
  message: Message;
  onReact: (id: string, emoji: string) => void;
  onMentionClick: (tag: string) => void;
}) {
  const mine = message.authorId === ME_ID;
  return (
    <div className={cn("group flex gap-2.5", mine ? "flex-row-reverse" : "flex-row")}>
      <Avatar className="h-8 w-8 shrink-0">
        <AvatarFallback
          className={cn(
            "text-[10px] font-semibold",
            mine ? "bg-primary text-primary-foreground" : "bg-secondary",
          )}
        >
          {initials(message.authorName)}
        </AvatarFallback>
      </Avatar>
      <div className={cn("max-w-[75%] flex flex-col gap-1", mine ? "items-end" : "items-start")}>
        <div className={cn("flex items-center gap-2", mine && "flex-row-reverse")}>
          <span className="text-xs font-medium">{message.authorName}</span>
          <span className="text-[10px] text-muted-foreground">
            {formatTime(+new Date(message.time))}
          </span>
        </div>
        <div
          className={cn(
            "relative rounded-[14px] px-3 py-2 text-sm",
            mine
              ? "bg-primary text-primary-foreground rounded-tr-sm"
              : "bg-muted text-foreground rounded-tl-sm",
          )}
        >
          {message.text && <MessageText text={message.text} onMentionClick={onMentionClick} />}
          {message.attachments?.map((a) => (
            <div
              key={a.id}
              className={cn(
                "mt-2 flex items-center gap-2 rounded-[10px] border px-2.5 py-1.5 text-xs",
                mine
                  ? "bg-primary-foreground/10 border-primary-foreground/20"
                  : "bg-background border-border",
              )}
            >
              <FileIcon className="h-4 w-4 shrink-0" />
              <span className="truncate">{a.name}</span>
              <span className="text-[10px] opacity-70">{Math.round(a.size / 1024)} KB</span>
            </div>
          ))}
          <div
            className={cn(
              "absolute -bottom-3 opacity-0 group-hover:opacity-100 transition",
              mine ? "left-0" : "right-0",
            )}
          >
            <Popover>
              <PopoverTrigger asChild>
                <Button size="icon" variant="secondary" className="h-6 w-6 rounded-full shadow">
                  <SmilePlus className="h-3 w-3" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-1.5" align={mine ? "start" : "end"}>
                <div className="flex gap-0.5">
                  {EMOJIS.slice(0, 8).map((e) => (
                    <button
                      key={e}
                      onClick={() => onReact(message.id, e)}
                      className="text-lg hover:bg-accent rounded-md h-8 w-8"
                    >
                      {e}
                    </button>
                  ))}
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </div>
        {message.reactions && message.reactions.length > 0 && (
          <div className={cn("flex flex-wrap gap-1", mine && "justify-end")}>
            {message.reactions.map((r) => {
              const mineReact = r.users.includes(ME_ID);
              return (
                <button
                  key={r.emoji}
                  onClick={() => onReact(message.id, r.emoji)}
                  className={cn(
                    "flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs transition",
                    mineReact
                      ? "bg-primary/15 border-primary/40"
                      : "bg-background border-border hover:bg-accent",
                  )}
                >
                  <span>{r.emoji}</span>
                  <span className="text-[10px] text-muted-foreground">{r.users.length}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function MessageText({
  text,
  onMentionClick,
}: {
  text: string;
  onMentionClick: (tag: string) => void;
}) {
  // Highlight @mentions like @Name or @You and make them clickable
  const parts = text.split(/(@[\w]+)/g);
  return (
    <p className="whitespace-pre-wrap break-words leading-relaxed">
      {parts.map((p, i) =>
        p.startsWith("@") ? (
          <button
            key={i}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onMentionClick(p);
            }}
            className="font-semibold underline underline-offset-2 hover:opacity-80 cursor-pointer"
          >
            {p}
          </button>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </p>
  );
}

function Composer({
  chat,
  onSend,
}: {
  chat: Chat;
  onSend: (text: string, attachments: Attachment[], mentions: string[]) => void;
}) {
  const [text, setText] = useState("");
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [mentions, setMentions] = useState<string[]>([]);
  const [mentionOpen, setMentionOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);

  const mentionCandidates = employees.filter((e) => chat.memberIds.includes(e.id));

  function handleFiles(list: FileList | null) {
    if (!list) return;
    const next: Attachment[] = Array.from(list).map((f) => ({
      id: `${Date.now()}-${f.name}`,
      name: f.name,
      size: f.size,
    }));
    setAttachments((prev) => [...prev, ...next]);
  }

  function insertMention(name: string, id: string) {
    const tag = `@${name.split(" ")[0]}`;
    setText((prev) =>
      prev.endsWith("@") ? prev.slice(0, -1) + tag + " " : prev + " " + tag + " ",
    );
    setMentions((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setMentionOpen(false);
    textRef.current?.focus();
  }

  function submit() {
    onSend(text, attachments, mentions);
    setText("");
    setAttachments([]);
    setMentions([]);
  }

  return (
    <div className="border-t border-border p-3 space-y-2">
      {attachments.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {attachments.map((a) => (
            <div
              key={a.id}
              className="flex items-center gap-2 rounded-[10px] border border-border bg-muted/50 px-2 py-1 text-xs"
            >
              <FileIcon className="h-3.5 w-3.5" />
              <span className="max-w-[160px] truncate">{a.name}</span>
              <button
                onClick={() => setAttachments((prev) => prev.filter((x) => x.id !== a.id))}
                className="text-muted-foreground hover:text-foreground"
                aria-label="Remove attachment"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
      <div className="flex items-end gap-2">
        <Textarea
          ref={textRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              submit();
            }
            if (e.key === "@") setMentionOpen(true);
          }}
          placeholder="Type a message… (Shift+Enter for newline)"
          className="min-h-[44px] max-h-32 resize-none rounded-[12px]"
        />
        <div className="flex items-center gap-1">
          <input
            ref={fileRef}
            type="file"
            multiple
            hidden
            onChange={(e) => {
              handleFiles(e.target.files);
              e.target.value = "";
            }}
          />
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full"
            onClick={() => fileRef.current?.click()}
            aria-label="Attach files"
          >
            <Paperclip className="h-4 w-4" />
          </Button>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full" aria-label="Emoji">
                <Smile className="h-4 w-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-2" align="end">
              <div className="grid grid-cols-6 gap-1">
                {EMOJIS.map((e) => (
                  <button
                    key={e}
                    onClick={() => setText((prev) => prev + e)}
                    className="text-xl h-9 w-9 rounded-md hover:bg-accent"
                  >
                    {e}
                  </button>
                ))}
              </div>
            </PopoverContent>
          </Popover>
          <Popover open={mentionOpen} onOpenChange={setMentionOpen}>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full" aria-label="Mention">
                <AtSign className="h-4 w-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-56 p-1" align="end">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground px-2 py-1">
                Mention in this chat
              </div>
              {mentionCandidates.length === 0 && (
                <div className="px-2 py-1.5 text-xs text-muted-foreground">No one to mention.</div>
              )}
              {mentionCandidates.map((e) => (
                <button
                  key={e.id}
                  onClick={() => insertMention(e.name, e.id)}
                  className="w-full flex items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-accent"
                >
                  <Avatar className="h-6 w-6">
                    <AvatarFallback className="text-[9px] bg-secondary">
                      {initials(e.name)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="truncate">{e.name}</span>
                </button>
              ))}
            </PopoverContent>
          </Popover>
          <Button
            size="icon"
            className="rounded-full"
            onClick={submit}
            disabled={!text.trim() && attachments.length === 0}
            aria-label="Send"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

function NewChatDialog({ onCreate }: { onCreate: (c: Chat) => void }) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"dm" | "group">("dm");
  const [selected, setSelected] = useState<string[]>([]);
  const [groupName, setGroupName] = useState("");

  function reset() {
    setSelected([]);
    setGroupName("");
    setMode("dm");
  }

  function toggle(id: string) {
    if (mode === "dm") {
      setSelected([id]);
    } else {
      setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    }
  }

  function create() {
    if (mode === "dm") {
      if (selected.length !== 1) return toast.error("Pick one person");
      const emp = employees.find((e) => e.id === selected[0])!;
      const chat: Chat = {
        id: `c${Date.now()}`,
        type: "dm",
        name: emp.name,
        memberIds: [emp.id],
        archived: false,
        lastActivity: Date.now(),
      };
      onCreate(chat);
    } else {
      if (selected.length < 2) return toast.error("Group needs at least 2 members");
      if (!groupName.trim()) return toast.error("Give the group a name");
      const chat: Chat = {
        id: `c${Date.now()}`,
        type: "group",
        name: groupName.trim(),
        memberIds: selected,
        archived: false,
        lastActivity: Date.now(),
      };
      onCreate(chat);
    }
    setOpen(false);
    reset();
    toast.success("Chat created");
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) reset();
      }}
    >
      <DialogTrigger asChild>
        <Button size="icon" variant="ghost" className="rounded-full h-8 w-8" aria-label="New chat">
          <MessageSquarePlus className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>New chat</DialogTitle>
          <DialogDescription>Start a 1:1 conversation or a group chat.</DialogDescription>
        </DialogHeader>
        <Tabs
          value={mode}
          onValueChange={(v) => {
            setMode(v as "dm" | "group");
            setSelected([]);
          }}
        >
          <TabsList className="grid grid-cols-2 w-full">
            <TabsTrigger value="dm">1 : 1</TabsTrigger>
            <TabsTrigger value="group">Group</TabsTrigger>
          </TabsList>
          <TabsContent value="group" className="pt-3">
            <Label htmlFor="group-name" className="text-xs">
              Group name
            </Label>
            <Input
              id="group-name"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="e.g. Design Reviewers"
              className="mt-1"
            />
          </TabsContent>
        </Tabs>
        <Separator />
        <div>
          <Label className="text-xs">
            {mode === "dm" ? "Choose someone" : "Add members"} ({selected.length} selected)
          </Label>
          <ScrollArea className="h-56 mt-2 rounded-[10px] border border-border">
            <ul className="p-1">
              {employees.map((e) => {
                const checked = selected.includes(e.id);
                return (
                  <li key={e.id}>
                    <button
                      onClick={() => toggle(e.id)}
                      className="w-full flex items-center gap-3 rounded-md px-2 py-2 text-sm hover:bg-accent"
                    >
                      {mode === "group" ? (
                        <Checkbox checked={checked} tabIndex={-1} />
                      ) : (
                        <div
                          className={cn(
                            "h-4 w-4 rounded-full border flex items-center justify-center",
                            checked ? "bg-primary border-primary" : "border-border",
                          )}
                        >
                          {checked && <Check className="h-2.5 w-2.5 text-primary-foreground" />}
                        </div>
                      )}
                      <Avatar className="h-7 w-7">
                        <AvatarFallback className="text-[10px] bg-secondary">
                          {initials(e.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 text-left flex-1">
                        <div className="truncate text-sm">{e.name}</div>
                        <div className="truncate text-[10px] text-muted-foreground">
                          {e.role} · {e.dept}
                        </div>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </ScrollArea>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={create}>Create</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function GroupSettingsDialog({ chat, onUpdate }: { chat: Chat; onUpdate: (c: Chat) => void }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(chat.name);
  const [editing, setEditing] = useState(false);
  const [addOpen, setAddOpen] = useState(false);

  useEffect(() => {
    setName(chat.name);
  }, [chat.name, open]);

  const members = employees.filter((e) => chat.memberIds.includes(e.id));
  const nonMembers = employees.filter((e) => !chat.memberIds.includes(e.id));

  function saveName() {
    if (!name.trim()) return toast.error("Name can't be empty");
    onUpdate({ ...chat, name: name.trim() });
    setEditing(false);
    toast.success("Group renamed");
  }

  function removeMember(id: string) {
    onUpdate({ ...chat, memberIds: chat.memberIds.filter((m) => m !== id) });
    toast.success("Member removed");
  }

  function addMember(id: string) {
    if (chat.memberIds.includes(id)) return;
    onUpdate({ ...chat, memberIds: [...chat.memberIds, id] });
    toast.success("Member added");
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="rounded-full" aria-label="Group settings">
          <Settings2 className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Group settings</DialogTitle>
          <DialogDescription>Manage members, name and calls for this group.</DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <Label className="text-xs">Group name</Label>
          {editing ? (
            <div className="flex gap-2">
              <Input value={name} onChange={(e) => setName(e.target.value)} />
              <Button size="sm" onClick={saveName}>
                Save
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setName(chat.name);
                  setEditing(false);
                }}
              >
                Cancel
              </Button>
            </div>
          ) : (
            <div className="flex items-center justify-between rounded-[10px] border border-border px-3 py-2">
              <span className="text-sm font-medium">{chat.name}</span>
              <Button size="sm" variant="ghost" onClick={() => setEditing(true)}>
                <Pencil className="h-3.5 w-3.5 mr-1" /> Edit
              </Button>
            </div>
          )}
        </div>

        <Separator />

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-xs">Members ({members.length + 1})</Label>
            <Popover open={addOpen} onOpenChange={setAddOpen}>
              <PopoverTrigger asChild>
                <Button size="sm" variant="outline">
                  <UserPlus className="h-3.5 w-3.5 mr-1" /> Add
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-64 p-1" align="end">
                {nonMembers.length === 0 && (
                  <div className="px-2 py-2 text-xs text-muted-foreground">
                    Everyone's already here.
                  </div>
                )}
                <ScrollArea className="max-h-56">
                  {nonMembers.map((e) => (
                    <button
                      key={e.id}
                      onClick={() => {
                        addMember(e.id);
                        setAddOpen(false);
                      }}
                      className="w-full flex items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-accent"
                    >
                      <Avatar className="h-6 w-6">
                        <AvatarFallback className="text-[9px] bg-secondary">
                          {initials(e.name)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="truncate">{e.name}</span>
                    </button>
                  ))}
                </ScrollArea>
              </PopoverContent>
            </Popover>
          </div>
          <ScrollArea className="h-56 rounded-[10px] border border-border">
            <ul className="p-1">
              <li className="flex items-center gap-3 px-2 py-2 text-sm">
                <Avatar className="h-7 w-7">
                  <AvatarFallback className="text-[10px] bg-primary text-primary-foreground">
                    SA
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="text-sm">{ME_NAME}</div>
                  <div className="text-[10px] text-muted-foreground">Owner</div>
                </div>
              </li>
              {members.map((e) => (
                <li
                  key={e.id}
                  className="flex items-center gap-3 px-2 py-2 text-sm hover:bg-accent/60 rounded-md"
                >
                  <Avatar className="h-7 w-7">
                    <AvatarFallback className="text-[10px] bg-secondary">
                      {initials(e.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="truncate text-sm">{e.name}</div>
                    <div className="truncate text-[10px] text-muted-foreground">{e.role}</div>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7 text-muted-foreground hover:text-destructive"
                    onClick={() => removeMember(e.id)}
                    aria-label="Remove"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </li>
              ))}
            </ul>
          </ScrollArea>
        </div>

        <DialogFooter>
          <Button onClick={() => setOpen(false)}>Done</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

type ScheduledMeeting = {
  id: string;
  chatId: string;
  chatName: string;
  title: string;
  attendees: string[];
  optional: string[];
  startISO: string;
  endISO: string;
  details: string;
  createdAt: string;
};

function pad(n: number) {
  return n.toString().padStart(2, "0");
}
function toDateInput(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function toTimeInput(d: Date) {
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function ScheduleMeetingDialog({
  chat,
  open,
  onOpenChange,
  onScheduled,
}: {
  chat: Chat;
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onScheduled: (summary: string) => void;
}) {
  const memberEmployees = employees.filter((e) => chat.memberIds.includes(e.id));
  const defaultAttendees = memberEmployees.map((e) => e.id);

  const start = new Date();
  start.setMinutes(0, 0, 0);
  start.setHours(start.getHours() + 1);
  const end = new Date(start.getTime() + 30 * 60 * 1000);

  const [title, setTitle] = useState("");
  const [attendees, setAttendees] = useState<string[]>(defaultAttendees);
  const [optional, setOptional] = useState<string[]>([]);
  const [startDate, setStartDate] = useState(toDateInput(start));
  const [startTime, setStartTime] = useState(toTimeInput(start));
  const [endDate, setEndDate] = useState(toDateInput(end));
  const [endTime, setEndTime] = useState(toTimeInput(end));
  const [details, setDetails] = useState("");

  useEffect(() => {
    if (open) {
      setTitle("");
      setAttendees(defaultAttendees);
      setOptional([]);
      setDetails("");
      setStartDate(toDateInput(start));
      setStartTime(toTimeInput(start));
      setEndDate(toDateInput(end));
      setEndTime(toTimeInput(end));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, chat.id]);

  function toggleFromList(id: string, list: string[], setList: (v: string[]) => void) {
    setList(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  }

  function submit() {
    if (!title.trim()) return toast.error("Add a title");
    const startISO = new Date(`${startDate}T${startTime}`).toISOString();
    const endISO = new Date(`${endDate}T${endTime}`).toISOString();
    if (new Date(endISO) <= new Date(startISO)) return toast.error("End must be after start");

    const meeting: ScheduledMeeting = {
      id: `meet-${Date.now()}`,
      chatId: chat.id,
      chatName: chatDisplayName(chat),
      title: title.trim(),
      attendees,
      optional,
      startISO,
      endISO,
      details: details.trim(),
      createdAt: new Date().toISOString(),
    };

    try {
      const raw = localStorage.getItem("scheduled_meetings");
      const arr: ScheduledMeeting[] = raw ? JSON.parse(raw) : [];
      arr.push(meeting);
      localStorage.setItem("scheduled_meetings", JSON.stringify(arr));
    } catch {
      /* ignore */
    }

    const when = `${startDate} ${startTime} → ${endDate} ${endTime}`;
    const attendeeNames = [...attendees, ...optional]
      .map((id) => employees.find((e) => e.id === id)?.name)
      .filter(Boolean)
      .join(", ");

    const summary =
      `📅 Meeting scheduled: ${meeting.title}\n` +
      `When: ${when}\n` +
      (attendeeNames ? `Attendees: ${attendeeNames}\n` : "") +
      (meeting.details ? `\n${meeting.details}` : "");

    onScheduled(summary);
    toast.success("Meeting sent");
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>New meeting</DialogTitle>
          <DialogDescription>Schedule a meeting with {chatDisplayName(chat)}.</DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div>
            <Label className="text-xs">Title</Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Add title"
              className="mt-1"
            />
          </div>

          <div>
            <Label className="text-xs">Attendees</Label>
            <ScrollArea className="h-24 mt-1 rounded-[10px] border border-border">
              <ul className="p-1">
                {employees.map((e) => {
                  const checked = attendees.includes(e.id);
                  return (
                    <li key={e.id}>
                      <button
                        type="button"
                        onClick={() => toggleFromList(e.id, attendees, setAttendees)}
                        className="w-full flex items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-accent"
                      >
                        <Checkbox checked={checked} tabIndex={-1} />
                        <Avatar className="h-6 w-6">
                          <AvatarFallback className="text-[9px] bg-secondary">
                            {initials(e.name)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="truncate flex-1 text-left">{e.name}</span>
                        <span className="text-[10px] text-muted-foreground">{e.role}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </ScrollArea>
          </div>

          <div>
            <Label className="text-xs">+ Optional attendees</Label>
            <div className="flex flex-wrap gap-1.5 mt-1">
              {employees
                .filter((e) => !attendees.includes(e.id))
                .map((e) => {
                  const checked = optional.includes(e.id);
                  return (
                    <button
                      key={e.id}
                      type="button"
                      onClick={() => toggleFromList(e.id, optional, setOptional)}
                      className={cn(
                        "text-xs rounded-full px-2.5 py-1 border transition",
                        checked
                          ? "bg-primary/15 border-primary/40"
                          : "bg-background border-border hover:bg-accent",
                      )}
                    >
                      {e.name.split(" ")[0]}
                    </button>
                  );
                })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-end gap-2">
            <div>
              <Label className="text-xs">Start</Label>
              <div className="flex gap-2 mt-1">
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
                <Input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-28"
                />
              </div>
            </div>
            <div className="hidden md:block text-muted-foreground pb-2">→</div>
            <div>
              <Label className="text-xs">End</Label>
              <div className="flex gap-2 mt-1">
                <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                <Input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-28"
                />
              </div>
            </div>
          </div>

          <div>
            <Label className="text-xs">Details</Label>
            <Textarea
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Type details for this new meeting"
              className="mt-1 min-h-[80px]"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={submit}>Send</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
