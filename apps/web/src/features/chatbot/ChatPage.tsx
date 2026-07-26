import { useState, useRef, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Upload, Bot, User, FileText, X, Plus, Loader2, ChevronRight, ExternalLink, MessageSquare, Menu } from "lucide-react";
import api from "@/lib/axios";
import { Button, Card, Badge, Spinner } from "@/components/ui/index";
import { cn, formatRelativeTime } from "@/lib/utils";
import type { ConversationDTO, DocumentDTO, MessageDTO, SourceCitationDTO } from "@yaksha/shared";
import { useAgent } from "@/features/agent/useAgent";

const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:4000/api";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  sources?: SourceCitationDTO[];
  streaming?: boolean;
}

function SourceCard({ source }: { source: SourceCitationDTO }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="rounded-xl border border-border/60 bg-muted/30 p-3 text-xs">
      <div className="flex items-center justify-between gap-2 mb-1">
        <div className="flex items-center gap-1.5 font-medium text-foreground/70">
          <FileText className="w-3 h-3" />
          <span className="truncate">{source.documentName}</span>
        </div>
        <div className="flex items-center gap-1">
          <Badge variant="secondary" className="text-xs">{(source.score * 100).toFixed(0)}%</Badge>
          <button
            onClick={() => setExpanded((e) => !e)}
            className="p-0.5 rounded hover:bg-muted transition-colors"
          >
            <ChevronRight className={cn("w-3 h-3 transition-transform", expanded && "rotate-90")} />
          </button>
        </div>
      </div>
      <AnimatePresence>
        {expanded && (
          <motion.p
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="text-muted-foreground line-clamp-4 mt-2 overflow-hidden"
          >
            {source.chunkText}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn("flex gap-3", isUser && "flex-row-reverse")}
    >
      <div className={cn(
        "w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-1",
        isUser ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary"
      )}>
        {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
      </div>

      <div className={cn("flex-1 max-w-[80%]", isUser && "items-end flex flex-col")}>
        <div className={cn(
          "rounded-2xl px-4 py-3 text-sm leading-relaxed",
          isUser
            ? "bg-primary text-primary-foreground rounded-tr-sm"
            : "bg-card border border-border rounded-tl-sm"
        )}>
          {message.streaming ? (
            <span>
              {message.content}
              <span className="inline-block w-1.5 h-4 bg-current ml-0.5 animate-pulse rounded-sm" />
            </span>
          ) : (
            <span
              dangerouslySetInnerHTML={{
                __html: message.content
                  .replace(/\n/g, "<br/>")
                  .replace(/`([^`]+)`/g, '<code class="bg-muted px-1 py-0.5 rounded text-xs font-mono">$1</code>')
                  .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>"),
              }}
            />
          )}
        </div>

        {/* Source citations */}
        {message.sources && message.sources.length > 0 && (
          <div className="mt-2 w-full space-y-1.5">
            <p className="text-xs text-muted-foreground font-medium">Sources:</p>
            {message.sources.map((s, i) => (
              <SourceCard key={i} source={s} />
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}

function DocumentList() {
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);

  const { data: docs, isLoading } = useQuery<DocumentDTO[]>({
    queryKey: ["chatbot-documents"],
    queryFn: () => api.get("/chatbot/documents").then((r) => r.data),
  });

  const uploadMutation = useMutation({
    mutationFn: (file: File) => {
      const fd = new FormData();
      fd.append("document", file);
      return api.post("/chatbot/documents", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["chatbot-documents"] });
      // Poll for ready status
      setTimeout(() => qc.invalidateQueries({ queryKey: ["chatbot-documents"] }), 5000);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/chatbot/documents/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["chatbot-documents"] }),
  });

  const statusColor = (status: string) => {
    if (status === "ready") return "success";
    if (status === "failed") return "destructive";
    return "secondary";
  };

  return (
    <div className="p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-sm">Knowledge Base</h3>
        <Button
          size="sm"
          variant="outline"
          onClick={() => fileRef.current?.click()}
          isLoading={uploadMutation.isPending}
        >
          <Upload className="w-3.5 h-3.5" />
          Upload
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept=".pdf,.docx,.txt"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) uploadMutation.mutate(file);
            e.target.value = "";
          }}
        />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-4"><Spinner /></div>
      ) : docs?.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground text-sm">
          <FileText className="w-8 h-8 mx-auto mb-2 opacity-40" />
          <p>No documents uploaded</p>
          <p className="text-xs">PDF, DOCX, TXT supported</p>
        </div>
      ) : (
        <div className="space-y-2">
          {docs?.map((doc) => (
            <div
              key={doc.id}
              className="flex items-center gap-2 p-2.5 rounded-xl bg-muted/50 hover:bg-muted transition-colors group"
            >
              <FileText className="w-4 h-4 text-primary shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium truncate">{doc.filename}</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <Badge variant={statusColor(doc.status)} className="text-xs py-0">
                    {doc.status === "processing" && <Loader2 className="w-2.5 h-2.5 mr-1 animate-spin" />}
                    {doc.status}
                  </Badge>
                  {doc.chunkCount && doc.chunkCount > 0 && (
                    <span className="text-xs text-muted-foreground">{doc.chunkCount} chunks</span>
                  )}
                </div>
              </div>
              <button
                onClick={() => deleteMutation.mutate(doc.id)}
                className="opacity-0 group-hover:opacity-100 p-1 rounded text-muted-foreground hover:text-destructive transition-all"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ConversationList({
  currentId,
  onSelect,
}: {
  currentId?: string;
  onSelect: (id: string) => void;
}) {
  const qc = useQueryClient();
  const { data: convos, isLoading } = useQuery<ConversationDTO[]>({
    queryKey: ["chatbot-conversations"],
    queryFn: () => api.get("/chatbot/conversations").then((r) => r.data),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/chatbot/conversations/${id}`),
    onSuccess: (_, id) => {
      qc.invalidateQueries({ queryKey: ["chatbot-conversations"] });
      if (currentId === id) {
        onSelect("");
      }
    },
  });

  return (
    <div className="p-4 space-y-3 border-b border-border/50">
      <h3 className="font-semibold text-sm">Recent Chats</h3>
      {isLoading ? (
        <div className="flex justify-center py-4"><Spinner /></div>
      ) : convos?.length === 0 ? (
        <p className="text-center py-4 text-muted-foreground text-sm">No previous chats</p>
      ) : (
        <div className="space-y-1">
          {convos?.map((c) => (
            <div
              key={c.id}
              className={cn(
                "flex items-center gap-2 p-2.5 rounded-xl cursor-pointer transition-colors group",
                currentId === c.id ? "bg-primary/10 text-primary" : "hover:bg-muted/50"
              )}
              onClick={() => onSelect(c.id)}
            >
              <MessageSquare className="w-4 h-4 shrink-0 text-primary" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium truncate">
                  {c.messages?.[0]?.content || "Empty chat"}
                </p>
                <p className="text-[10px] text-muted-foreground opacity-70">
                  {new Date(c.updatedAt).toLocaleDateString()}
                </p>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  deleteMutation.mutate(c.id);
                }}
                className="opacity-0 group-hover:opacity-100 p-1 rounded text-muted-foreground hover:text-destructive transition-all"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function ChatPage() {
  const [searchParams] = useSearchParams();
  const agentId = searchParams.get("agent") || undefined;
  
  const { data: agent, isLoading: isLoadingAgent } = useAgent(agentId);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [conversationId, setConversationId] = useState<string | undefined>();
  const [isStreaming, setIsStreaming] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);
  const token = localStorage.getItem("accessToken");
  const qc = useQueryClient();

  const loadConversation = async (id: string) => {
    if (!id) {
      setMessages([]);
      setConversationId(undefined);
      return;
    }
    try {
      const res = await api.get(`/chatbot/conversations/${id}`);
      setMessages(res.data.messages || []);
      setConversationId(id);
    } catch (error) {
      console.error("Failed to load conversation", error);
    }
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = useCallback(async () => {
    if (!input.trim() || isStreaming) return;
    const userMessage = input.trim();
    setInput("");

    setMessages((m) => [...m, { role: "user", content: userMessage }]);
    setMessages((m) => [...m, { role: "assistant", content: "", streaming: true }]);
    setIsStreaming(true);

    let assistantContent = "";
    let newConversationId = conversationId;
    let sources: SourceCitationDTO[] = [];

    try {
      const response = await fetch(`${API_BASE}/chatbot/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ message: userMessage, conversationId, agentId }),
      });

      if (!response.body) throw new Error("No response body");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (line.startsWith("event: ")) {
            const eventType = line.slice(7).trim();
            const dataLine = lines[lines.indexOf(line) + 1];
            if (dataLine?.startsWith("data: ")) {
              const data = JSON.parse(dataLine.slice(6));
              if (eventType === "text") {
                assistantContent += data.text;
                setMessages((m) => {
                  const copy = [...m];
                  const last = copy[copy.length - 1];
                  if (last.role === "assistant") {
                    last.content = assistantContent;
                  }
                  return copy;
                });
              }
              if (eventType === "done") {
                newConversationId = data.conversationId;
                sources = data.sources ?? [];
                qc.invalidateQueries({ queryKey: ["chatbot-conversations"] });
              }
              if (eventType === "error") {
                assistantContent = "Error: " + (data.error || "Something went wrong.");
                setMessages((m) => {
                  const copy = [...m];
                  const last = copy[copy.length - 1];
                  if (last.role === "assistant") {
                    last.content = assistantContent;
                  }
                  return copy;
                });
              }
            }
          }
        }
      }
    } catch (error) {
      assistantContent = "Sorry, something went wrong. Please try again.";
    }

    setConversationId(newConversationId);
    setIsStreaming(false);
    setMessages((m) => {
      const copy = [...m];
      const last = copy[copy.length - 1];
      if (last.role === "assistant") {
        last.content = assistantContent;
        last.streaming = false;
        last.sources = sources;
      }
      return copy;
    });
  }, [input, isStreaming, conversationId, token]);

  return (
    <div className="flex h-[calc(100vh-64px)]">
      {/* Sidebar — history and documents */}
      <AnimatePresence>
        {showSidebar && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 280, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="border-r border-border overflow-y-auto shrink-0 bg-card/30"
          >
            <div className="w-[280px]">
              <ConversationList currentId={conversationId} onSelect={loadConversation} />
              <DocumentList />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main chat area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Chat header */}
        <div className="flex items-center gap-3 px-6 py-3 border-b border-border bg-card/80 backdrop-blur-sm">
          <Button
            size="icon"
            variant="ghost"
            onClick={() => setShowSidebar((s) => !s)}
            className="mr-1 h-8 w-8"
          >
            <Menu className="w-4 h-4" />
          </Button>
          <div className="w-8 h-8 rounded-xl bg-yaksha-gradient flex items-center justify-center">
            <Bot className="w-4 h-4 text-white" />
          </div>
          <div>
            <h1 className="font-semibold text-sm">{agent ? agent.name : "Yaksha AI Assistant"}</h1>
            <p className="text-xs text-muted-foreground">{agent ? agent.description : "Powered by Claude + RAG"}</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Button
              size="sm"
              variant="default"
              onClick={() => loadConversation("")}
            >
              <Plus className="w-4 h-4 mr-1.5" />
              New chat
            </Button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="w-16 h-16 rounded-2xl bg-yaksha-gradient flex items-center justify-center mb-4 animate-pulse-glow">
                <Bot className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-xl font-bold mb-2">How can I help you?</h2>
              <p className="text-muted-foreground text-sm max-w-md">
                Ask me anything about your uploaded documents. I'll find the most relevant information and cite my sources.
              </p>
              <div className="grid grid-cols-2 gap-2 mt-6 max-w-md w-full">
                {[
                  "What topics does the documentation cover?",
                  "Summarize the key points",
                  "What are the common errors and fixes?",
                  "How do I get started?",
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => {
                      setInput(suggestion);
                    }}
                    className="text-left p-3 rounded-xl border border-border hover:border-primary/30 hover:bg-primary/5 text-sm text-muted-foreground hover:text-foreground transition-all"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <MessageBubble key={i} message={msg} />
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Input area */}
        <div className="px-6 py-4 border-t border-border bg-card/50 backdrop-blur-sm">
          <div className="flex gap-3 items-end max-w-3xl mx-auto">
            <div className="flex-1 relative">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
                placeholder="Ask anything about your documents… (Enter to send, Shift+Enter for newline)"
                rows={1}
                className={cn(
                  "w-full min-h-[44px] max-h-[200px] resize-none rounded-2xl border border-input bg-background px-4 py-3 pr-12 text-sm",
                  "focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all",
                  "placeholder:text-muted-foreground scrollbar-thin"
                )}
                style={{ height: "auto" }}
                onInput={(e) => {
                  const target = e.target as HTMLTextAreaElement;
                  target.style.height = "auto";
                  target.style.height = Math.min(target.scrollHeight, 200) + "px";
                }}
              />
            </div>
            <Button
              onClick={sendMessage}
              disabled={!input.trim() || isStreaming}
              className="h-11 w-11 p-0 rounded-2xl shrink-0"
              size="icon"
            >
              {isStreaming ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground text-center mt-2">
            AI responses are based on uploaded documents and may not be 100% accurate.
          </p>
        </div>
      </div>
    </div>
  );
}
