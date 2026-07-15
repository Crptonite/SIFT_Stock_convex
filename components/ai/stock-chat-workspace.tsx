"use client";

import { Archive, ChevronDown, Folder, MessageSquarePlus, Pin, PinOff, Search, Send, Trash2, X } from "lucide-react";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type Project = {
  _id: string;
  name: string;
  color?: string;
  description?: string;
};

type Conversation = {
  _id: string;
  title: string;
  status: "active" | "archived" | "deleted";
  pinned: boolean;
  lastMessagePreview?: string;
  updatedAt: number;
  projectId?: string;
};

type Message = {
  _id?: string;
  role: "user" | "assistant" | "system";
  content: string;
  sources: Array<{ label: string; url?: string; detail?: string }>;
  followUps: string[];
};

type Memory = {
  riskTolerance?: "low" | "medium" | "high";
  preferredSectors: string[];
  investmentHorizon?: string;
  style?: string;
  notes?: string;
};

const PROJECT_COLORS = [
  "#34d399", // emerald
  "#60a5fa", // blue
  "#f472b6", // pink
  "#fbbf24", // amber
  "#a78bfa", // violet
  "#fb923c", // orange
  "#2dd4bf", // teal
];

const starterPrompts = [
  "Compare NVDA and AMD valuation, growth, and AI infrastructure exposure.",
  "What are the key risks before buying a semiconductor ETF?",
  "Summarize the bull and bear case for AAPL over a 3 year horizon.",
  "Build a dividend watchlist for a medium risk investor."
];

export function StockChatWorkspace() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [prompt, setPrompt] = useState("");
  const [search, setSearch] = useState("");
  const [showArchived, setShowArchived] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [memory, setMemory] = useState<Memory>({ preferredSectors: [] });
  const [memoryDraft, setMemoryDraft] = useState({
    riskTolerance: "medium",
    preferredSectors: "",
    investmentHorizon: "",
    style: "",
    notes: ""
  });
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [showNewProject, setShowNewProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");
  const [openProjectMenu, setOpenProjectMenu] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  const activeConversation = useMemo(
    () => conversations.find((conversation) => conversation._id === activeId) ?? null,
    [activeId, conversations]
  );

  async function loadConversations(nextSearch = search, archived = showArchived) {
    const params = new URLSearchParams({
      status: archived ? "archived" : "active"
    });
    if (nextSearch.trim()) params.set("q", nextSearch.trim());

    const response = await fetch(`/api/ai/conversations?${params.toString()}`);
    const json = await response.json();

    if (!response.ok) throw new Error(json.error ?? "Unable to load conversations.");
    setConversations(json.conversations);
    if (!activeId && json.conversations[0]) setActiveId(json.conversations[0]._id);
  }

  async function loadConversation(id: string) {
    const response = await fetch(`/api/ai/conversations/${id}`);
    const json = await response.json();

    if (!response.ok) throw new Error(json.error ?? "Unable to load conversation.");
    setMessages(json.messages);
  }

  async function loadMemory() {
    const response = await fetch("/api/ai/memory");
    const json = await response.json();

    if (!response.ok) return;
    const nextMemory = json.memory ?? { preferredSectors: [] };
    setMemory(nextMemory);
    setMemoryDraft({
      riskTolerance: nextMemory.riskTolerance ?? "medium",
      preferredSectors: nextMemory.preferredSectors?.join(", ") ?? "",
      investmentHorizon: nextMemory.investmentHorizon ?? "",
      style: nextMemory.style ?? "",
      notes: nextMemory.notes ?? ""
    });
  }

  useEffect(() => {
    void loadConversations().catch((err) => setError(err instanceof Error ? err.message : "Unable to load chats."));
    void loadMemory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showArchived]);

  useEffect(() => {
    if (!activeId) {
      setMessages([]);
      return;
    }

    void loadConversation(activeId).catch((err) => setError(err instanceof Error ? err.message : "Unable to load chat."));
  }, [activeId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isStreaming]);

  // Load projects and conversation-project assignments from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem("sift_projects");
      if (stored) setProjects(JSON.parse(stored) as Project[]);
    } catch {
      // ignore parse errors
    }
  }, []);

  // Persist projects to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem("sift_projects", JSON.stringify(projects));
  }, [projects]);

  // Merge stored projectId assignments into conversations whenever conversations load
  useEffect(() => {
    if (conversations.length === 0) return;
    try {
      const stored = localStorage.getItem("sift_conv_projects");
      if (!stored) return;
      const map = JSON.parse(stored) as Record<string, string>;
      setConversations((current) =>
        current.map((c) => (map[c._id] !== undefined ? { ...c, projectId: map[c._id] } : c))
      );
    } catch {
      // ignore parse errors
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversations.length]);

  async function submitChat(nextPrompt?: string) {
    const text = (nextPrompt ?? prompt).trim();
    if (!text || isStreaming) return;

    setError(null);
    setPrompt("");
    setIsStreaming(true);
    setMessages((current) => [
      ...current,
      { role: "user", content: text, sources: [], followUps: [] },
      { role: "assistant", content: "", sources: [], followUps: [] }
    ]);

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId: activeId, prompt: text })
      });

      if (!response.ok || !response.body) {
        const json = await response.json().catch(() => null);
        throw new Error(json?.error ?? "Unable to stream response.");
      }

      const conversationId = response.headers.get("X-Conversation-Id");
      if (conversationId && conversationId !== activeId) setActiveId(conversationId);

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        setMessages((current) => {
          const copy = [...current];
          const last = copy[copy.length - 1];
          copy[copy.length - 1] = { ...last, content: `${last.content}${chunk}` };
          return copy;
        });
      }

      await loadConversations();
      if (conversationId ?? activeId) await loadConversation(conversationId ?? activeId!);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to complete chat.");
    } finally {
      setIsStreaming(false);
    }
  }

  async function updateConversation(id: string, body: Record<string, unknown>) {
    await fetch(`/api/ai/conversations/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    await loadConversations();
  }

  async function deleteConversation(id: string) {
    await fetch(`/api/ai/conversations/${id}`, { method: "DELETE" });
    if (activeId === id) {
      setActiveId(null);
      setMessages([]);
    }
    await loadConversations();
  }

  async function saveMemory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload = {
      riskTolerance: memoryDraft.riskTolerance,
      preferredSectors: memoryDraft.preferredSectors
        .split(",")
        .map((sector) => sector.trim())
        .filter(Boolean),
      investmentHorizon: memoryDraft.investmentHorizon,
      style: memoryDraft.style,
      notes: memoryDraft.notes
    };

    await fetch("/api/ai/memory", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    await loadMemory();
  }

  function createProject() {
    const name = newProjectName.trim();
    if (!name) return;
    const project: Project = {
      _id: `proj_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      name,
      color: PROJECT_COLORS[projects.length % PROJECT_COLORS.length]
    };
    setProjects((current) => [...current, project]);
    setNewProjectName("");
    setShowNewProject(false);
  }

  function deleteProject(id: string) {
    setProjects((current) => current.filter((p) => p._id !== id));
    if (activeProjectId === id) setActiveProjectId(null);
    // remove assignments for this project
    setConversations((current) =>
      current.map((c) => (c.projectId === id ? { ...c, projectId: undefined } : c))
    );
    updateConvProjectsStorage(
      conversations.reduce<Record<string, string>>((acc, c) => {
        if (c.projectId && c.projectId !== id) acc[c._id] = c.projectId;
        return acc;
      }, {})
    );
  }

  function assignConversationToProject(convId: string, projectId: string | undefined) {
    setConversations((current) =>
      current.map((c) => (c._id === convId ? { ...c, projectId } : c))
    );
    // update localStorage map
    const stored = (() => {
      try {
        return JSON.parse(localStorage.getItem("sift_conv_projects") ?? "{}") as Record<string, string>;
      } catch {
        return {} as Record<string, string>;
      }
    })();
    if (projectId) {
      stored[convId] = projectId;
    } else {
      delete stored[convId];
    }
    updateConvProjectsStorage(stored);
    setOpenProjectMenu(null);
  }

  function updateConvProjectsStorage(map: Record<string, string>) {
    localStorage.setItem("sift_conv_projects", JSON.stringify(map));
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[300px_minmax(0,1fr)_320px]">
      <Card className="p-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-white">Chat history</h2>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            title="New chat"
            onClick={() => {
              setActiveId(null);
              setMessages([]);
            }}
          >
            <MessageSquarePlus className="h-4 w-4" />
          </Button>
        </div>

        {/* Projects section */}
        <div className="mt-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Projects</span>
            <button
              type="button"
              title="New project"
              onClick={() => setShowNewProject((v) => !v)}
              className="rounded p-0.5 text-zinc-500 transition hover:text-white"
            >
              <span className="text-base leading-none">+</span>
            </button>
          </div>
          {showNewProject ? (
            <div className="mt-2 flex gap-1">
              <input
                autoFocus
                value={newProjectName}
                onChange={(e) => setNewProjectName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") createProject();
                  if (e.key === "Escape") { setShowNewProject(false); setNewProjectName(""); }
                }}
                placeholder="Project name"
                className="flex-1 rounded-xl border border-white/10 bg-black/30 px-2 py-1 text-xs text-white outline-none placeholder:text-zinc-600"
              />
              <button
                type="button"
                onClick={createProject}
                className="rounded-xl border border-white/10 bg-emerald-500/20 px-2 py-1 text-xs text-emerald-300 hover:bg-emerald-500/30"
              >
                Save
              </button>
            </div>
          ) : null}
          <div className="mt-2 flex flex-wrap gap-1.5">
            {/* All Chats pill */}
            <button
              type="button"
              onClick={() => setActiveProjectId(null)}
              className={cn(
                "flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs transition",
                activeProjectId === null
                  ? "border-emerald-300/40 bg-emerald-400/10 text-emerald-200"
                  : "border-white/10 bg-white/[0.03] text-zinc-400 hover:bg-white/[0.07]"
              )}
            >
              All Chats
            </button>
            {projects.map((project) => (
              <span
                key={project._id}
                className={cn(
                  "group flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs transition",
                  activeProjectId === project._id
                    ? "border-white/20 bg-white/10 text-white"
                    : "border-white/10 bg-white/[0.03] text-zinc-400 hover:bg-white/[0.07]"
                )}
              >
                <button
                  type="button"
                  onClick={() => setActiveProjectId(project._id === activeProjectId ? null : project._id)}
                  className="flex items-center gap-1"
                >
                  <span
                    className="inline-block h-2 w-2 rounded-full"
                    style={{ backgroundColor: project.color ?? "#34d399" }}
                  />
                  {project.name}
                </button>
                <button
                  type="button"
                  title="Delete project"
                  onClick={() => deleteProject(project._id)}
                  className="ml-0.5 opacity-0 transition group-hover:opacity-100"
                >
                  <X className="h-3 w-3 text-zinc-500 hover:text-red-400" />
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-full border border-white/10 bg-black/20 px-3 py-2">
          <Search className="h-4 w-4 text-zinc-500" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") void loadConversations(event.currentTarget.value);
            }}
            placeholder="Search chats"
            className="w-full bg-transparent text-sm text-white outline-none placeholder:text-zinc-600"
          />
        </div>
        <div className="mt-3 grid grid-cols-2 rounded-full border border-white/10 p-1 text-xs">
          <button
            type="button"
            onClick={() => setShowArchived(false)}
            className={cn("rounded-full px-3 py-2", !showArchived ? "bg-white/10 text-white" : "text-zinc-500")}
          >
            Active
          </button>
          <button
            type="button"
            onClick={() => setShowArchived(true)}
            className={cn("rounded-full px-3 py-2", showArchived ? "bg-white/10 text-white" : "text-zinc-500")}
          >
            Archived
          </button>
        </div>
        <div className="mt-4 max-h-[560px] space-y-2 overflow-y-auto pr-1">
          {conversations
            .filter((c) => activeProjectId === null || c.projectId === activeProjectId)
            .map((conversation) => {
              const assignedProject = projects.find((p) => p._id === conversation.projectId);
              return (
                <div key={conversation._id} className="group relative">
                  <button
                    type="button"
                    onClick={() => setActiveId(conversation._id)}
                    className={cn(
                      "w-full rounded-2xl border p-3 text-left transition",
                      conversation._id === activeId
                        ? "border-emerald-300/40 bg-emerald-400/10"
                        : "border-white/8 bg-white/[0.03] hover:bg-white/[0.06]"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-medium text-white">{conversation.title}</p>
                      <div className="flex shrink-0 items-center gap-1">
                        {assignedProject ? (
                          <span
                            className="inline-block h-2 w-2 rounded-full"
                            style={{ backgroundColor: assignedProject.color ?? "#34d399" }}
                            title={assignedProject.name}
                          />
                        ) : null}
                        {conversation.pinned ? <Pin className="h-3.5 w-3.5 text-emerald-200" /> : null}
                      </div>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-zinc-500">{conversation.lastMessagePreview ?? "No messages yet"}</p>
                  </button>
                  {/* Move to project button */}
                  <div className="absolute right-2 top-2 opacity-0 transition group-hover:opacity-100">
                    <div className="relative">
                      <button
                        type="button"
                        title="Move to project"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenProjectMenu((prev) => (prev === conversation._id ? null : conversation._id));
                        }}
                        className="flex items-center gap-0.5 rounded-lg border border-white/10 bg-black/60 px-1.5 py-1 text-zinc-400 hover:text-white"
                      >
                        <Folder className="h-3 w-3" />
                        <ChevronDown className="h-2.5 w-2.5" />
                      </button>
                      {openProjectMenu === conversation._id ? (
                        <div className="absolute right-0 top-full z-50 mt-1 min-w-[140px] rounded-xl border border-white/10 bg-zinc-900 p-1 shadow-xl">
                          <button
                            type="button"
                            onClick={() => assignConversationToProject(conversation._id, undefined)}
                            className="w-full rounded-lg px-3 py-1.5 text-left text-xs text-zinc-400 hover:bg-white/10 hover:text-white"
                          >
                            No project
                          </button>
                          {projects.map((project) => (
                            <button
                              key={project._id}
                              type="button"
                              onClick={() => assignConversationToProject(conversation._id, project._id)}
                              className="flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-left text-xs text-zinc-300 hover:bg-white/10 hover:text-white"
                            >
                              <span
                                className="inline-block h-2 w-2 shrink-0 rounded-full"
                                style={{ backgroundColor: project.color ?? "#34d399" }}
                              />
                              {project.name}
                            </button>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>
              );
            })}
        </div>
      </Card>

      <Card className="flex min-h-[760px] flex-col p-0">
        <div className="border-b border-white/10 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-emerald-200/80">AI stock chat</p>
              <input
                value={activeConversation?.title ?? "New research chat"}
                disabled={!activeConversation}
                onChange={(event) =>
                  setConversations((current) =>
                    current.map((item) => (item._id === activeId ? { ...item, title: event.target.value } : item))
                  )
                }
                onBlur={(event) => {
                  if (activeId) void updateConversation(activeId, { title: event.currentTarget.value });
                }}
                className="mt-2 w-full bg-transparent text-2xl font-semibold text-white outline-none disabled:opacity-100"
              />
            </div>
            {activeConversation ? (
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  title={activeConversation.pinned ? "Unpin" : "Pin"}
                  onClick={() => void updateConversation(activeConversation._id, { pinned: !activeConversation.pinned })}
                >
                  {activeConversation.pinned ? <PinOff className="h-4 w-4" /> : <Pin className="h-4 w-4" />}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  title="Archive"
                  onClick={() => void updateConversation(activeConversation._id, { status: showArchived ? "active" : "archived" })}
                >
                  <Archive className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  title="Delete"
                  onClick={() => void deleteConversation(activeConversation._id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ) : null}
          </div>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {messages.length === 0 ? (
            <div className="grid gap-3 md:grid-cols-2">
              {starterPrompts.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => void submitChat(item)}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-left text-sm text-zinc-300 transition hover:border-emerald-300/30 hover:bg-emerald-400/8"
                >
                  {item}
                </button>
              ))}
            </div>
          ) : null}

          {messages.map((message, index) => (
            <div key={`${message._id ?? index}-${message.role}`} className={cn("flex", message.role === "user" && "justify-end")}>
              <div
                className={cn(
                  "max-w-[86%] rounded-2xl border px-4 py-3 text-sm leading-6",
                  message.role === "user"
                    ? "border-emerald-300/30 bg-emerald-400/12 text-white"
                    : "border-white/10 bg-black/20 text-zinc-200"
                )}
              >
                <p className="whitespace-pre-wrap">{message.content || (isStreaming ? "Thinking..." : "")}</p>
                {message.sources?.length ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {message.sources.map((source) => (
                      <span
                        key={`${source.label}-${source.detail}`}
                        title={source.detail}
                        className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-zinc-300"
                      >
                        {source.label}
                      </span>
                    ))}
                  </div>
                ) : null}
                {message.followUps?.length ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {message.followUps.map((followUp) => (
                      <button
                        key={followUp}
                        type="button"
                        onClick={() => void submitChat(followUp)}
                        className="rounded-full border border-emerald-300/20 bg-emerald-400/8 px-3 py-1 text-xs text-emerald-100"
                      >
                        {followUp}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          ))}
          <div ref={endRef} />
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            void submitChat();
          }}
          className="border-t border-white/10 p-4"
        >
          {error ? <p className="mb-3 text-sm text-amber-300">{error}</p> : null}
          <div className="flex items-end gap-3 rounded-[24px] border border-white/10 bg-black/30 p-3">
            <textarea
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  void submitChat();
                }
              }}
              placeholder="Ask about stocks, ETFs, earnings, valuation, trends, or your portfolio"
              rows={2}
              className="min-h-[52px] flex-1 resize-none bg-transparent text-sm text-white outline-none placeholder:text-zinc-600"
            />
            <Button type="submit" disabled={isStreaming || !prompt.trim()} title="Send">
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </form>
      </Card>

      <Card className="p-5">
        <h2 className="text-sm font-semibold text-white">Research memory</h2>
        <p className="mt-2 text-xs leading-5 text-zinc-500">
          Saved preferences are used in future stock chats for risk framing and horizon.
        </p>
        <form onSubmit={saveMemory} className="mt-4 space-y-3">
          <label className="block text-xs text-zinc-400">
            Risk tolerance
            <select
              value={memoryDraft.riskTolerance}
              onChange={(event) => setMemoryDraft((current) => ({ ...current, riskTolerance: event.target.value }))}
              className="mt-1 w-full rounded-2xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white outline-none"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </label>
          <label className="block text-xs text-zinc-400">
            Preferred sectors
            <input
              value={memoryDraft.preferredSectors}
              onChange={(event) => setMemoryDraft((current) => ({ ...current, preferredSectors: event.target.value }))}
              placeholder="AI, semiconductors, healthcare"
              className="mt-1 w-full rounded-2xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white outline-none"
            />
          </label>
          <label className="block text-xs text-zinc-400">
            Investment horizon
            <input
              value={memoryDraft.investmentHorizon}
              onChange={(event) => setMemoryDraft((current) => ({ ...current, investmentHorizon: event.target.value }))}
              placeholder="3 to 5 years"
              className="mt-1 w-full rounded-2xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white outline-none"
            />
          </label>
          <label className="block text-xs text-zinc-400">
            Investing style
            <input
              value={memoryDraft.style}
              onChange={(event) => setMemoryDraft((current) => ({ ...current, style: event.target.value }))}
              placeholder="Quality growth, dividend income"
              className="mt-1 w-full rounded-2xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white outline-none"
            />
          </label>
          <label className="block text-xs text-zinc-400">
            Notes
            <textarea
              value={memoryDraft.notes}
              onChange={(event) => setMemoryDraft((current) => ({ ...current, notes: event.target.value }))}
              rows={4}
              className="mt-1 w-full resize-none rounded-2xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white outline-none"
            />
          </label>
          <Button type="submit" variant="secondary" className="w-full">
            Save memory
          </Button>
        </form>
        {memory.preferredSectors?.length ? (
          <div className="mt-5 flex flex-wrap gap-2">
            {memory.preferredSectors.map((sector) => (
              <span key={sector} className="rounded-full border border-white/10 px-3 py-1 text-xs text-zinc-300">
                {sector}
              </span>
            ))}
          </div>
        ) : null}
      </Card>
    </div>
  );
}
