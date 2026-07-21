import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useRef, useState, useEffect } from "react";
import {
  Plus,
  Pin,
  Paperclip,
  Send,
  Users,
  Check,
  CheckCheck,
  Smile,
  AtSign,
  Pencil,
  Trash2,
  MoreHorizontal,
  Settings2,
  FileText,
  Archive,
  ArchiveRestore,
  Search,
  SmilePlus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useStore, initialsOf, type Conversation, type Presence } from "@/lib/store";
import { format, formatDistanceToNowStrict } from "date-fns";
import { cn } from "@/lib/utils";

const EMOJIS = [
  "😀",
  "😄",
  "😁",
  "😊",
  "😍",
  "😘",
  "😎",
  "🤔",
  "😅",
  "😂",
  "🤣",
  "😇",
  "🙂",
  "🙃",
  "😉",
  "😌",
  "😴",
  "🤤",
  "🤗",
  "🤩",
  "🥳",
  "😢",
  "😭",
  "😤",
  "😡",
  "🤯",
  "😱",
  "🤝",
  "👍",
  "👎",
  "👏",
  "🙏",
  "💪",
  "🔥",
  "✨",
  "🎉",
  "💯",
  "✅",
  "❌",
  "⭐",
  "💡",
  "📌",
  "📎",
  "🚀",
  "❤️",
  "💙",
  "💚",
  "💛",
  "🧡",
  "💜",
];
const QUICK_REACTIONS = ["👍", "❤️", "😂", "😮", "😢", "🎉", "🙏", "🔥"];

const PRESENCE_META: Record<Presence, { label: string; dot: string; ring: string; text: string }> =
  {
    active: {
      label: "Available",
      dot: "bg-emerald-500",
      ring: "ring-emerald-500/20",
      text: "text-emerald-600 dark:text-emerald-400",
    },
    away: {
      label: "Away",
      dot: "bg-amber-500",
      ring: "ring-amber-500/20",
      text: "text-amber-600 dark:text-amber-400",
    },
    offline: {
      label: "Offline",
      dot: "bg-muted-foreground/60",
      ring: "ring-muted-foreground/10",
      text: "text-muted-foreground",
    },
  };
function PresenceDot({ presence, className }: { presence?: Presence; className?: string }) {
  const p = PRESENCE_META[presence ?? "offline"];
  return <span className={cn("h-2.5 w-2.5 rounded-full ring-2 ring-card", p.dot, className)} />;
}

export const Route = createFileRoute("/_app/chat")({
  head: () => ({
    meta: [
      { title: "Chat — TaskHub" },
      { name: "description", content: "Team chat, project channels, and direct messages." },
    ],
  }),
  component: ChatPage,
});

function ChatPage() {
  const {
    state,
    employeeById,
    sendMessage,
    createConversation,
    currentUser,
    editMessage,
    deleteMessage,
    toggleReaction,
    updateConversation,
    archiveConversation,
  } = useStore();
  const user = currentUser()!;
  const [selectedId, setSelectedId] = useState(state.conversations[0]?.id ?? "");
  const [memberQuery, setMemberQuery] = useState("");
  const [text, setText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [pendingFile, setPendingFile] = useState<{ name: string; kind: string } | null>(null);
  const [mentionQuery, setMentionQuery] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [editConvOpen, setEditConvOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const conversation = state.conversations.find((c) => c.id === selectedId);
  const otherId =
    conversation?.kind === "dm" ? conversation.memberIds.find((id) => id !== user.id) : undefined;
  const headerPresence = otherId ? employeeById(otherId)?.presence : undefined;

  const openOrCreateDm = (memberId: string) => {
    const emp = employeeById(memberId);
    if (!emp) return;
    const existing = state.conversations.find(
      (c) =>
        c.kind === "dm" &&
        c.memberIds.length === 2 &&
        c.memberIds.includes(user.id) &&
        c.memberIds.includes(memberId),
    );
    if (existing) {
      setSelectedId(existing.id);
      if (existing.archived) archiveConversation(existing.id, false);
    } else {
      setSelectedId(createConversation(emp.name, [user.id, memberId], "dm").id);
    }
    setMemberQuery("");
  };
  const memberMatches = memberQuery.trim()
    ? state.employees
        .filter((e) => e.id !== user.id)
        .filter(
          (e) =>
            e.name.toLowerCase().includes(memberQuery.toLowerCase()) ||
            e.email.toLowerCase().includes(memberQuery.toLowerCase()),
        )
        .slice(0, 8)
    : [];
  const messages = useMemo(
    () =>
      state.messages
        .filter((m) => m.conversationId === selectedId)
        .sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt)),
    [state.messages, selectedId],
  );

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages.length, selectedId]);

  useEffect(() => {
    if (!text) {
      setIsTyping(false);
      return;
    }
    setIsTyping(true);
    const t = setTimeout(() => setIsTyping(false), 1200);
    return () => clearTimeout(t);
  }, [text]);

  const send = () => {
    if ((!text.trim() && !pendingFile) || !conversation) return;
    sendMessage(conversation.id, text.trim(), pendingFile ?? undefined);
    setText("");
    setPendingFile(null);
    setMentionQuery(null);
  };

  const insertAtCursor = (chunk: string) => {
    const el = inputRef.current;
    if (!el) {
      setText((t) => t + chunk);
      return;
    }
    const start = el.selectionStart ?? text.length;
    const end = el.selectionEnd ?? text.length;
    const next = text.slice(0, start) + chunk + text.slice(end);
    setText(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + chunk.length, start + chunk.length);
    });
  };

  const onTextChange = (v: string) => {
    setText(v);
    const el = inputRef.current;
    const caret = el?.selectionStart ?? v.length;
    const upto = v.slice(0, caret);
    const m = /@(\w*)$/.exec(upto);
    setMentionQuery(m ? m[1].toLowerCase() : null);
  };

  const applyMention = (name: string) => {
    const el = inputRef.current;
    const caret = el?.selectionStart ?? text.length;
    const upto = text.slice(0, caret);
    const replaced = upto.replace(/@(\w*)$/, `@${name.replace(/\s+/g, "")} `);
    const next = replaced + text.slice(caret);
    setText(next);
    setMentionQuery(null);
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const mentionCandidates = useMemo(() => {
    if (mentionQuery === null || !conversation) return [];
    return conversation.memberIds
      .map((id) => employeeById(id))
      .filter((e): e is NonNullable<typeof e> => !!e && e.id !== user.id)
      .filter((e) => e.name.toLowerCase().includes(mentionQuery))
      .slice(0, 6);
  }, [mentionQuery, conversation, employeeById, user.id]);

  const startEdit = (id: string, current: string) => {
    setEditingId(id);
    setEditText(current);
  };
  const saveEdit = () => {
    if (editingId && editText.trim()) editMessage(editingId, editText.trim());
    setEditingId(null);
    setEditText("");
  };

  const groups = {
    org: state.conversations.filter((c) => c.kind === "org" && !c.archived),
    channel: state.conversations.filter((c) => c.kind === "channel" && !c.archived),
    dm: state.conversations.filter((c) => c.kind === "dm" && !c.archived),
    archived: state.conversations.filter((c) => c.archived),
  };

  const pinned = messages.filter((m) => m.pinned);

  return (
    <div className="h-[calc(100vh-3.5rem)] grid grid-cols-1 md:grid-cols-[280px_1fr_280px]">
      {/* Left: conversations */}
      <aside className="border-r bg-card flex flex-col min-h-0">
        <div className="p-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold">Chats</h2>
          <NewChatDialog
            onCreate={(name, ids, kind) => setSelectedId(createConversation(name, ids, kind).id)}
          />
        </div>
        <div className="px-3 pb-2 relative">
          <Search className="h-3.5 w-3.5 absolute left-6 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
          <Input
            value={memberQuery}
            onChange={(e) => setMemberQuery(e.target.value)}
            placeholder="Search people"
            className="pl-8 h-9 rounded-xl bg-background"
          />
          {memberMatches.length > 0 && (
            <div className="absolute left-3 right-3 mt-1 z-20 rounded-xl border bg-popover shadow-md p-1 max-h-72 overflow-auto">
              {memberMatches.map((e) => {
                const meta = PRESENCE_META[e.presence ?? "offline"];
                return (
                  <button
                    key={e.id}
                    onClick={() => openOrCreateDm(e.id)}
                    className="w-full flex items-center gap-2.5 rounded-lg px-2 py-1.5 hover:bg-muted text-left"
                  >
                    <div className="relative">
                      <Avatar className="h-8 w-8 border">
                        <AvatarFallback className="text-[10px]">
                          {initialsOf(e.name)}
                        </AvatarFallback>
                      </Avatar>
                      <span
                        className={cn(
                          "absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-popover",
                          meta.dot,
                        )}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm truncate">{e.name}</div>
                      <div className="text-[11px] text-muted-foreground truncate">
                        {e.title ?? e.email}
                      </div>
                    </div>
                    <span className={cn("text-[10px] font-medium", meta.text)}>{meta.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
        <ScrollArea className="flex-1">
          <ChatGroup
            label="Organization"
            items={groups.org}
            selectedId={selectedId}
            onSelect={setSelectedId}
          />
          <ChatGroup
            label="Project Channels"
            items={groups.channel}
            selectedId={selectedId}
            onSelect={setSelectedId}
          />
          <ChatGroup
            label="Direct Messages"
            items={groups.dm}
            selectedId={selectedId}
            onSelect={setSelectedId}
          />
          <ArchivedGroup
            items={groups.archived}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onUnarchive={(id) => archiveConversation(id, false)}
          />
        </ScrollArea>
      </aside>

      {/* Center: messages */}
      <section className="flex flex-col min-h-0 min-w-0 bg-background">
        <header className="h-14 border-b flex items-center justify-between px-5">
          <div className="flex items-center gap-2">
            <div>
              <div className="text-sm font-semibold flex items-center gap-2">
                {conversation?.name ?? "Select a chat"}
                {headerPresence && <PresenceDot presence={headerPresence} />}
              </div>
              <div className="text-xs text-muted-foreground">
                {conversation?.kind === "dm" && headerPresence
                  ? PRESENCE_META[headerPresence].label
                  : `${conversation?.memberIds.length ?? 0} members`}
              </div>
            </div>
          </div>
          {conversation && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-xl h-8 w-8">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="rounded-xl">
                <DropdownMenuItem onClick={() => setEditConvOpen(true)}>
                  <Settings2 className="h-4 w-4" /> {conversation.kind === "dm" ? "Chat" : "Group"}{" "}
                  settings
                </DropdownMenuItem>
                {conversation.archived ? (
                  <DropdownMenuItem onClick={() => archiveConversation(conversation.id, false)}>
                    <ArchiveRestore className="h-4 w-4" /> Unarchive
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem onClick={() => archiveConversation(conversation.id, true)}>
                    <Archive className="h-4 w-4" /> Archive
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </header>

        {pinned.length > 0 && (
          <div className="px-5 py-2 border-b bg-muted/40 flex items-center gap-2 text-xs text-muted-foreground">
            <Pin className="h-3 w-3" /> <span className="truncate">Pinned: {pinned[0].text}</span>
          </div>
        )}

        <div ref={scrollRef} className="flex-1 overflow-auto px-5 py-4 space-y-4">
          {messages.map((m) => {
            const author = employeeById(m.authorId);
            const isMe = m.authorId === user.id;
            const isEditing = editingId === m.id;
            return (
              <div
                key={m.id}
                className={cn("group flex items-start gap-3", isMe && "flex-row-reverse")}
              >
                <Avatar className="h-8 w-8 border shrink-0">
                  <AvatarFallback className="text-xs">
                    {initialsOf(author?.name ?? "?")}
                  </AvatarFallback>
                </Avatar>
                <div className={cn("max-w-[70%]", isMe && "text-right")}>
                  <div
                    className={cn(
                      "flex items-center gap-2 text-xs text-muted-foreground",
                      isMe && "justify-end",
                    )}
                  >
                    <span className="font-medium text-foreground">{author?.name}</span>
                    <span>{format(new Date(m.createdAt), "p")}</span>
                  </div>
                  <div
                    className={cn(
                      "mt-1 inline-flex flex-col gap-1 rounded-2xl px-3 py-2 text-sm border text-left",
                      isMe ? "bg-foreground text-background border-foreground" : "bg-card",
                    )}
                  >
                    {isEditing ? (
                      <div className="flex items-center gap-2">
                        <Input
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") saveEdit();
                            if (e.key === "Escape") setEditingId(null);
                          }}
                          className="h-8 rounded-lg text-foreground"
                          autoFocus
                        />
                        <Button size="sm" className="h-8 rounded-lg" onClick={saveEdit}>
                          Save
                        </Button>
                      </div>
                    ) : (
                      <>
                        {m.text && <MessageText text={m.text} />}
                        {m.attachment && (
                          <div
                            className={cn(
                              "flex items-center gap-2 rounded-lg border px-2 py-1.5 text-xs",
                              isMe ? "border-background/30 bg-background/10" : "bg-muted/50",
                            )}
                          >
                            <FileText className="h-3.5 w-3.5" />
                            <span className="truncate max-w-[180px]">{m.attachment.name}</span>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                  {m.reactions && Object.keys(m.reactions).length > 0 && (
                    <div className={cn("mt-1 flex flex-wrap gap-1", isMe && "justify-end")}>
                      {Object.entries(m.reactions).map(([emoji, users]) => {
                        const mine = users.includes(user.id);
                        return (
                          <button
                            key={emoji}
                            onClick={() => toggleReaction(m.id, emoji)}
                            className={cn(
                              "inline-flex items-center gap-1 rounded-full border px-2 h-6 text-xs bg-card hover:bg-muted transition",
                              mine && "border-foreground bg-muted",
                            )}
                            title={users
                              .map((u) => employeeById(u)?.name ?? "")
                              .filter(Boolean)
                              .join(", ")}
                          >
                            <span>{emoji}</span>
                            <span className="tabular-nums text-[10px] text-muted-foreground">
                              {users.length}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                  {!isEditing && (
                    <div
                      className={cn(
                        "mt-1 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition",
                        isMe && "justify-end",
                      )}
                    >
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 rounded-md"
                            title="React"
                          >
                            <SmilePlus className="h-3 w-3" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent
                          align={isMe ? "end" : "start"}
                          className="w-auto p-1 rounded-full"
                        >
                          <div className="flex items-center gap-0.5">
                            {QUICK_REACTIONS.map((emoji) => (
                              <button
                                key={emoji}
                                onClick={() => toggleReaction(m.id, emoji)}
                                className="h-8 w-8 rounded-full text-base hover:bg-muted grid place-items-center"
                              >
                                {emoji}
                              </button>
                            ))}
                          </div>
                        </PopoverContent>
                      </Popover>
                      {isMe && (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 rounded-md"
                            onClick={() => startEdit(m.id, m.text)}
                          >
                            <Pencil className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 rounded-md text-rose-500"
                            onClick={() => deleteMessage(m.id)}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </>
                      )}
                    </div>
                  )}
                  {isMe && (
                    <div className="mt-0.5 text-[10px] text-muted-foreground flex items-center justify-end gap-0.5">
                      <CheckCheck className="h-3 w-3" /> Read
                    </div>
                  )}
                </div>
              </div>
            );
          })}
          {isTyping && <div className="text-xs text-muted-foreground italic">You are typing…</div>}
        </div>

        <div className="border-t p-3 space-y-2">
          {pendingFile && (
            <div className="flex items-center gap-2 rounded-xl border bg-muted/40 px-3 py-1.5 text-xs">
              <Paperclip className="h-3.5 w-3.5" />
              <span className="truncate flex-1">{pendingFile.name}</span>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                onClick={() => setPendingFile(null)}
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          )}
          {mentionCandidates.length > 0 && (
            <div className="rounded-xl border bg-popover shadow-sm p-1">
              {mentionCandidates.map((e) => (
                <button
                  key={e.id}
                  onClick={() => applyMention(e.name)}
                  className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-muted text-left"
                >
                  <Avatar className="h-6 w-6 border">
                    <AvatarFallback className="text-[10px]">{initialsOf(e.name)}</AvatarFallback>
                  </Avatar>
                  <span className="text-sm">{e.name}</span>
                  <span className="ml-auto text-[10px] text-muted-foreground">{e.email}</span>
                </button>
              ))}
            </div>
          )}
          <div className="flex items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) setPendingFile({ name: f.name, kind: f.type || "file" });
                e.target.value = "";
              }}
            />
            <Button
              variant="ghost"
              size="icon"
              className="rounded-xl"
              onClick={() => fileRef.current?.click()}
              title="Attach file"
            >
              <Paperclip className="h-4 w-4" />
            </Button>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-xl" title="Emoji">
                  <Smile className="h-4 w-4" />
                </Button>
              </PopoverTrigger>
              <PopoverContent align="start" className="w-64 p-2 rounded-xl">
                <div className="grid grid-cols-8 gap-1 text-lg">
                  {EMOJIS.map((e) => (
                    <button
                      key={e}
                      onClick={() => insertAtCursor(e)}
                      className="h-8 w-8 rounded-md hover:bg-muted"
                    >
                      {e}
                    </button>
                  ))}
                </div>
              </PopoverContent>
            </Popover>
            <Button
              variant="ghost"
              size="icon"
              className="rounded-xl"
              title="Mention"
              onClick={() => {
                insertAtCursor("@");
                setMentionQuery("");
              }}
            >
              <AtSign className="h-4 w-4" />
            </Button>
            <Input
              ref={inputRef}
              value={text}
              onChange={(e) => onTextChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              placeholder="Write a message…  (@ to mention)"
              className="rounded-xl h-11"
            />
            <Button className="rounded-xl h-11" onClick={send}>
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* Right: details */}
      <aside className="border-l bg-card hidden md:flex flex-col p-5 min-h-0">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-xl bg-muted grid place-items-center">
            <Users className="h-5 w-5 text-muted-foreground" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold truncate">{conversation?.name}</div>
            <div className="text-xs text-muted-foreground capitalize">
              {conversation?.kind === "dm" ? "Direct message" : conversation?.kind}
            </div>
          </div>
        </div>
        <Separator className="my-4" />
        <div className="text-xs font-medium text-muted-foreground mb-2">Members</div>
        <div className="space-y-2">
          {conversation?.memberIds.map((id) => {
            const e = employeeById(id);
            if (!e) return null;
            const meta = PRESENCE_META[e.presence ?? "offline"];
            return (
              <div key={id} className="flex items-center gap-2">
                <div className="relative">
                  <Avatar className="h-7 w-7 border">
                    <AvatarFallback className="text-[10px]">{initialsOf(e.name)}</AvatarFallback>
                  </Avatar>
                  <span
                    className={cn(
                      "absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-card",
                      meta.dot,
                    )}
                  />
                </div>
                <div className="min-w-0">
                  <div className="text-sm truncate">{e.name}</div>
                  <div className={cn("text-[10px] truncate", meta.text)}>
                    {meta.label}
                    {e.title ? ` · ${e.title}` : ""}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        {pinned.length > 0 && (
          <>
            <Separator className="my-4" />
            <div className="text-xs font-medium text-muted-foreground mb-2">Pinned</div>
            <div className="space-y-2">
              {pinned.map((m) => (
                <div key={m.id} className="rounded-xl bg-muted/40 p-2 text-xs">
                  {m.text}
                </div>
              ))}
            </div>
          </>
        )}
      </aside>
      {conversation && (
        <EditConversationDialog
          key={conversation.id}
          open={editConvOpen}
          onOpenChange={setEditConvOpen}
          conversation={conversation}
          onSave={(name, memberIds) => updateConversation(conversation.id, { name, memberIds })}
        />
      )}
    </div>
  );
}

function MessageText({ text }: { text: string }) {
  const parts = text.split(/(@\w+)/g);
  return (
    <span className="whitespace-pre-wrap break-words">
      {parts.map((p, i) =>
        p.startsWith("@") ? (
          <span key={i} className="font-medium underline underline-offset-2">
            {p}
          </span>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </span>
  );
}

function EditConversationDialog({
  open,
  onOpenChange,
  conversation,
  onSave,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  conversation: Conversation;
  onSave: (name: string, memberIds: string[]) => void;
}) {
  const { state, currentUser } = useStore();
  const user = currentUser()!;
  const [name, setName] = useState(conversation.name);
  const [members, setMembers] = useState<string[]>(conversation.memberIds);
  useEffect(() => {
    setName(conversation.name);
    setMembers(conversation.memberIds);
  }, [conversation]);
  const toggle = (id: string) =>
    setMembers((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]));
  const isDm = conversation.kind === "dm";
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-[22px]">
        <DialogHeader>
          <DialogTitle>{isDm ? "Chat" : "Group"} settings</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">Name</label>
            <Input
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-xl h-11"
            />
          </div>
          {!isDm && (
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Members</label>
              <div className="space-y-1 max-h-64 overflow-auto rounded-xl border p-1">
                {state.employees
                  .filter((e) => e.id !== user.id)
                  .map((e) => (
                    <label
                      key={e.id}
                      className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-muted/60 cursor-pointer"
                    >
                      <Checkbox
                        checked={members.includes(e.id)}
                        onCheckedChange={() => toggle(e.id)}
                      />
                      <Avatar className="h-7 w-7 border">
                        <AvatarFallback className="text-[10px]">
                          {initialsOf(e.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="text-sm">{e.name}</div>
                        <div className="text-xs text-muted-foreground">{e.email}</div>
                      </div>
                    </label>
                  ))}
              </div>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" className="rounded-xl" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            className="rounded-xl"
            onClick={() => {
              if (!name.trim()) return;
              onSave(
                name.trim(),
                isDm ? conversation.memberIds : Array.from(new Set([user.id, ...members])),
              );
              onOpenChange(false);
            }}
          >
            <Check className="h-4 w-4" /> Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ChatGroup({
  label,
  items,
  selectedId,
  onSelect,
}: {
  label: string;
  items: Conversation[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const { state, employeeById } = useStore();
  if (items.length === 0) return null;
  return (
    <div className="p-2">
      <div className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground px-2 py-1">
        {label}
      </div>
      {items.map((c) => {
        const last = [...state.messages].reverse().find((m) => m.conversationId === c.id);
        const other =
          c.kind === "dm"
            ? employeeById(c.memberIds.find((id) => id !== state.currentUserId) ?? "")
            : null;
        const meta = other ? PRESENCE_META[other.presence ?? "offline"] : null;
        return (
          <button
            key={c.id}
            onClick={() => onSelect(c.id)}
            className={cn(
              "w-full flex items-center gap-2 rounded-xl px-2 py-2 text-left hover:bg-muted/60",
              selectedId === c.id && "bg-muted",
            )}
          >
            <div className="relative shrink-0">
              <Avatar className="h-8 w-8 border">
                <AvatarFallback className="text-[10px]">
                  {initialsOf(other?.name ?? c.name.replace(/^#/, ""))}
                </AvatarFallback>
              </Avatar>
              {meta && (
                <span
                  className={cn(
                    "absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-card",
                    meta.dot,
                  )}
                />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium truncate">{c.name}</div>
              <div className="text-xs text-muted-foreground truncate">
                {last?.text ?? "No messages yet"}
              </div>
            </div>
            {last && (
              <span className="text-[10px] text-muted-foreground">
                {formatDistanceToNowStrict(new Date(last.createdAt))}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

function NewChatDialog({
  onCreate,
}: {
  onCreate: (name: string, memberIds: string[], kind: "dm" | "channel") => void;
}) {
  const { state, currentUser } = useStore();
  const user = currentUser()!;
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"dm" | "group">("dm");
  const [name, setName] = useState("");
  const [members, setMembers] = useState<string[]>([]);
  const toggle = (id: string) =>
    setMembers((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]));
  const pickOne = (id: string) => setMembers([id]);
  const reset = () => {
    setMode("dm");
    setName("");
    setMembers([]);
  };
  const canCreate =
    mode === "dm" ? members.length === 1 : name.trim().length > 0 && members.length > 0;
  const submit = () => {
    if (!canCreate) return;
    if (mode === "dm") {
      const other = state.employees.find((e) => e.id === members[0]);
      if (!other) return;
      onCreate(other.name, [user.id, other.id], "dm");
    } else {
      onCreate(name.trim(), [user.id, ...members], "channel");
    }
    reset();
    setOpen(false);
  };
  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) reset();
      }}
    >
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="rounded-xl h-8 w-8">
          <Plus className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="rounded-[22px]">
        <DialogHeader>
          <DialogTitle>Create New Chat</DialogTitle>
        </DialogHeader>
        <Tabs
          value={mode}
          onValueChange={(v) => {
            setMode(v as "dm" | "group");
            setMembers([]);
          }}
        >
          <TabsList className="rounded-xl">
            <TabsTrigger value="dm" className="rounded-lg">
              Direct Message
            </TabsTrigger>
            <TabsTrigger value="group" className="rounded-lg">
              Group Message
            </TabsTrigger>
          </TabsList>
          <TabsContent value="dm" className="mt-3 space-y-2">
            <div className="text-xs text-muted-foreground">
              Pick a teammate to start a 1-to-1 chat.
            </div>
            <div className="space-y-1 max-h-64 overflow-auto rounded-xl border p-1">
              {state.employees
                .filter((e) => e.id !== user.id)
                .map((e) => {
                  const active = members[0] === e.id;
                  return (
                    <button
                      key={e.id}
                      type="button"
                      onClick={() => pickOne(e.id)}
                      className={cn(
                        "w-full flex items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-muted/60",
                        active && "bg-muted",
                      )}
                    >
                      <Avatar className="h-7 w-7 border">
                        <AvatarFallback className="text-[10px]">
                          {initialsOf(e.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="text-sm">{e.name}</div>
                        <div className="text-xs text-muted-foreground">{e.email}</div>
                      </div>
                      {active && <Check className="h-4 w-4" />}
                    </button>
                  );
                })}
            </div>
          </TabsContent>
          <TabsContent value="group" className="mt-3 space-y-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Group name</label>
              <Input
                placeholder="e.g. Marketing Team"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="rounded-xl h-11"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Members ({members.length})
              </label>
              <div className="space-y-1 max-h-56 overflow-auto rounded-xl border p-1">
                {state.employees
                  .filter((e) => e.id !== user.id)
                  .map((e) => (
                    <label
                      key={e.id}
                      className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-muted/60 cursor-pointer"
                    >
                      <Checkbox
                        checked={members.includes(e.id)}
                        onCheckedChange={() => toggle(e.id)}
                      />
                      <Avatar className="h-7 w-7 border">
                        <AvatarFallback className="text-[10px]">
                          {initialsOf(e.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="text-sm">{e.name}</div>
                        <div className="text-xs text-muted-foreground">{e.email}</div>
                      </div>
                    </label>
                  ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>
        <DialogFooter>
          <Button
            variant="outline"
            className="rounded-xl"
            onClick={() => {
              setOpen(false);
              reset();
            }}
          >
            Cancel
          </Button>
          <Button className="rounded-xl" disabled={!canCreate} onClick={submit}>
            <Check className="h-4 w-4" /> Create
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ArchivedGroup({
  items,
  selectedId,
  onSelect,
  onUnarchive,
}: {
  items: Conversation[];
  selectedId: string;
  onSelect: (id: string) => void;
  onUnarchive: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  if (items.length === 0) return null;
  return (
    <div className="p-2 border-t mt-2">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center gap-2 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground hover:text-foreground"
      >
        <Archive className="h-3 w-3" /> Archived{" "}
        <span className="ml-auto normal-case text-[10px]">{items.length}</span>
      </button>
      {open &&
        items.map((c) => (
          <div
            key={c.id}
            className={cn(
              "group w-full flex items-center gap-2 rounded-xl px-2 py-2 hover:bg-muted/60",
              selectedId === c.id && "bg-muted",
            )}
          >
            <button
              onClick={() => onSelect(c.id)}
              className="flex-1 flex items-center gap-2 min-w-0 text-left"
            >
              <Avatar className="h-8 w-8 border shrink-0">
                <AvatarFallback className="text-[10px]">
                  {initialsOf(c.name.replace(/^#/, ""))}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium truncate">{c.name}</div>
                <div className="text-[10px] text-muted-foreground">Archived</div>
              </div>
            </button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 rounded-lg opacity-0 group-hover:opacity-100"
              title="Unarchive"
              onClick={() => onUnarchive(c.id)}
            >
              <ArchiveRestore className="h-3.5 w-3.5" />
            </Button>
          </div>
        ))}
    </div>
  );
}
