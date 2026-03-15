"use client";

import React, { useState, useEffect, useRef, memo } from "react";
import { apiClient } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { SearchableSelect } from "@/components/searchable-select";
import {
  FileText, Send, User, Loader2, BookOpen,
  MessageSquare, Menu, X, Database, ChevronUp, FilePlus, CloudUpload,
  Globe, Search, Copy, Check, RefreshCw, Plus,
  Folder, Clock, Edit2, Trash2, Library, ExternalLink
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { usePersistedState } from "@/hooks/use-persisted-state";

// --- MEMOIZED MESSAGE COMPONENT ---
const ChatMessage = memo(({ msg, index, isLast, copyToClipboard, copiedIndex, handleRegenerate }: any) => {
  return (
    <div className={`flex gap-3 w-full ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
      {msg.role === "assistant" && (
        <div className="w-8 h-8 rounded-full bg-[#00BC7D] flex items-center justify-center text-white shrink-0 mt-1 shadow-[0_0_15px_rgba(0,188,125,0.3)]">
          <Library className="w-4 h-4" />
        </div>
      )}

      <div className={`flex flex-col min-w-0 ${msg.role === "user" ? "items-end max-w-[85%] sm:max-w-[70%]" : "items-start w-full sm:max-w-[95%]"}`}>
        <div className={`py-3 text-sm leading-relaxed w-full min-w-0 ${
          msg.role === "user"
            ? "dark:bg-zinc-800 bg-gray-200 dark:text-zinc-100 text-gray-900 px-4 rounded-2xl rounded-tr-sm shadow-sm inline-block w-auto"
            : "bg-transparent dark:text-zinc-200 text-gray-800 px-0"
        }`}>
          {msg.role === "user" ? (
            <div className="whitespace-pre-wrap break-words">{msg.content}</div>
          ) : (
            <div className="prose dark:prose-invert max-w-none prose-p:leading-relaxed dark:prose-pre:bg-zinc-900/80 prose-pre:bg-gray-100 prose-pre:border dark:prose-pre:border-zinc-800/50 prose-pre:border-gray-200 prose-code:text-[#00BC7D] dark:prose-code:bg-[#00BC7D]/10 prose-code:bg-[#00BC7D]/5 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md w-full break-words overflow-x-auto">
              <ReactMarkdown
                remarkPlugins={[remarkMath, remarkGfm]}
                rehypePlugins={[rehypeKatex]}
              >
                {msg.content}
              </ReactMarkdown>
            </div>
          )}
        </div>

        {msg.role === "assistant" && (
          <div className="flex items-center gap-1.5 mt-2">
            <button
              onClick={() => copyToClipboard(msg.content, index)}
              className="p-1.5 dark:text-zinc-500 text-gray-400 dark:hover:text-zinc-300 hover:text-gray-700 dark:hover:bg-zinc-800/80 hover:bg-gray-200 rounded-lg transition-colors"
              title="Copy"
            >
              {copiedIndex === index ? <Check className="w-3.5 h-3.5 text-[#00BC7D]" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
            {isLast && (
              <button
                onClick={handleRegenerate}
                className="p-1.5 dark:text-zinc-500 text-gray-400 dark:hover:text-zinc-300 hover:text-gray-700 dark:hover:bg-zinc-800/80 hover:bg-gray-200 rounded-lg transition-colors"
                title="Regenerate"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {msg.role === "user" && (
        <div className="w-8 h-8 rounded-full dark:bg-zinc-800 bg-gray-200 flex items-center justify-center dark:text-zinc-300 text-gray-600 shrink-0 mt-1 border dark:border-zinc-700 border-gray-300">
          <User className="w-4 h-4" />
        </div>
      )}
    </div>
  );
});
ChatMessage.displayName = "ChatMessage";

export default function DocumentIntelligencePage() {
  const [materials, setMaterials] = useState<any[]>([]);
  const [selectedMaterial, setSelectedMaterial] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");
  const [taxonomy, setTaxonomy] = useState<any>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [sessions, setSessions] = useState<any[]>([]);
  // Persisted: context filters survive page reloads
  const [context, setContext] = usePersistedState("pdf-intel-context", { semesterId: "", subjectId: "", unitId: "" });

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showUploadForm, setShowUploadForm] = useState(false);
  // Persisted: remember which tab was active
  const [activeTab, setActiveTab] = usePersistedState<"library" | "history">("pdf-intel-tab", "library");
  // Persisted: remember last selected material by ID
  const [lastMaterialId, setLastMaterialId] = usePersistedState<string | null>("pdf-intel-material", null);
  const [searchQuery, setSearchQuery] = useState("");

  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [editingSessionTitle, setEditingSessionTitle] = useState("");
  const [editingMaterialId, setEditingMaterialId] = useState<string | null>(null);
  const [editingMaterialName, setEditingMaterialName] = useState("");

  const [isWebSearchEnabled, setIsWebSearchEnabled] = useState(false);
  const [isDeepResearchEnabled, setIsDeepResearchEnabled] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isMaterialsLoading, setIsMaterialsLoading] = useState(false);
  const [isSessionsLoading, setIsSessionsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isChatting, setIsChatting] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { loadInitialData(); }, []);
  useEffect(() => { if (!isInitialLoading) loadMaterials(); }, [context.semesterId, context.subjectId, context.unitId]);
  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, isChatting]);
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [input]);

  // Close sidebar on escape key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => { if (e.key === "Escape") setIsSidebarOpen(false); };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, []);

  async function loadInitialData() {
    setIsInitialLoading(true);
    const tax = await apiClient.get("/curriculum/taxonomy");
    if (!tax.error) setTaxonomy(tax);
    await Promise.all([loadMaterials(), loadSessions()]);
    setIsInitialLoading(false);
  }

  async function loadMaterials() {
    setIsMaterialsLoading(true);
    let url = "/upload/list?";
    if (context.semesterId) url += `semester_id=${context.semesterId}&`;
    if (context.subjectId) url += `subject_id=${context.subjectId}&`;
    if (context.unitId) url += `unit_id=${context.unitId}`;
    const mats = await apiClient.get(url);
    if (mats.materials) {
      setMaterials(mats.materials);
      // Restore last selected material after load
      setSelectedMaterial((prev: any) => {
        if (prev) return prev; // already selected
        const saved = mats.materials.find((m: any) => m.id === lastMaterialId);
        return saved || null;
      });
    }
    setIsMaterialsLoading(false);
  }

  async function loadSessions() {
    setIsSessionsLoading(true);
    const res = await apiClient.get("/ai/sessions");
    if (!res.error && res.sessions) setSessions(res.sessions);
    setIsSessionsLoading(false);
  }

  const startNewChat = () => {
    setSessionId(null);
    setMessages([]);
    setInput("");
    setIsSidebarOpen(false);
  };

  async function handleSelectSession(session: any) {
    setSessionId(session.id);
    
    // Only attempt matching if materials have actually loaded
    if (materials && materials.length > 0) {
      const matchedMat = materials.find(m => session.title?.toLowerCase().includes(m.file_name.toLowerCase()));
      if (matchedMat) {
        setSelectedMaterial(matchedMat);
        setLastMaterialId(matchedMat.id);
      } else if (!selectedMaterial) {
        // Fallback to first material if none selected, but only if we have them
        setSelectedMaterial(materials[0]);
        setLastMaterialId(materials[0].id);
      }
    }

    setIsChatting(true);
    setMessages([]);
    try {
      const res = await apiClient.get(`/ai/sessions/${session.id}/messages`);
      if (!res.error && res.messages) {
        setMessages(res.messages.map((m: any) => ({ role: m.role, content: m.content })));
      } else {
        toast.error("Could not load chat history");
      }
    } catch (e) {
      toast.error("Network error while loading chat");
    } finally {
      setIsChatting(false);
      setIsSidebarOpen(false);
    }
  }

  async function renameSession(id: string, newTitle: string) {
    if (!newTitle.trim()) { setEditingSessionId(null); return; }
    await apiClient.patch(`/ai/sessions/${id}`, { title: newTitle });
    setSessions(prev => prev.map(s => s.id === id ? { ...s, title: newTitle } : s));
    setEditingSessionId(null);
    toast.success("Chat renamed");
  }

  async function deleteSession(id: string) {
    if (!window.confirm("Delete this chat?")) return;
    await apiClient.delete(`/ai/sessions/${id}`);
    setSessions(prev => prev.filter(s => s.id !== id));
    if (sessionId === id) startNewChat();
    toast.success("Chat deleted");
  }

  async function renameMaterial(id: string, newName: string) {
    if (!newName.trim()) { setEditingMaterialId(null); return; }
    await apiClient.patch(`/upload/pdf/${id}`, { file_name: newName });
    setMaterials(prev => prev.map(m => m.id === id ? { ...m, file_name: newName } : m));
    if (selectedMaterial?.id === id) setSelectedMaterial({ ...selectedMaterial, file_name: newName });
    setEditingMaterialId(null);
    toast.success("Document renamed");
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !context.subjectId || !context.semesterId) return toast.error("Select a semester and subject first");
    setIsUploading(true);
    const fd = new FormData();
    fd.append("file", file); fd.append("branch_id", "1"); fd.append("semester_id", context.semesterId); fd.append("subject_id", context.subjectId);
    const res = await apiClient.upload("/upload/pdf", fd);
    if (res.success) { loadMaterials(); setShowUploadForm(false); toast.success("Uploaded!"); } else { toast.error("Upload failed"); }
    setIsUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  async function sendMessageToAPI(userMessage: string, history: any[]) {
    setIsChatting(true);
    const result = await apiClient.post("/ai/pdf-chat", { material_id: selectedMaterial.id, message: userMessage, session_id: sessionId });
    if (!result.error && !result.detail) {
      setMessages(prev => [...prev, { role: "assistant", content: result.response }]);
      if (result.session_id && result.session_id !== sessionId) {
        setSessionId(result.session_id);
        loadSessions();
      }
    } else {
      setMessages(prev => [...prev, { role: "assistant", content: "Error processing request." }]);
    }
    setIsChatting(false);
  }

  const handleSendMessage = async () => {
    if (!input.trim() || !selectedMaterial || isChatting) return;
    const userMsgContent = input.trim();
    const newHistory = [...messages, { role: "user", content: userMsgContent }];
    setMessages(newHistory); setInput("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
    await sendMessageToAPI(userMsgContent, newHistory);
  };

  const handleRegenerate = async () => {
    if (messages.length === 0 || isChatting) return;
    const lastUserIndex = messages.map(m => m.role).lastIndexOf("user");
    if (lastUserIndex === -1) return;
    const newHistory = messages.slice(0, lastUserIndex + 1);
    setMessages(newHistory);
    await sendMessageToAPI(messages[lastUserIndex].content, newHistory);
  };

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text); setCopiedIndex(index);
    toast.success("Copied"); setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSendMessage(); }
  };

  const semesterOptions = taxonomy?.semesters?.map((sem: any) => ({ value: sem.id.toString(), label: `Semester ${sem.semester_number}` })) || [];
  const filterSubjects = taxonomy?.subjects?.filter((s: any) => !context.semesterId || s.semester_id?.toString() === context.semesterId);
  const subjectOptions = filterSubjects?.map((sub: any) => ({ value: sub.id.toString(), label: sub.course_title })) || [];
  const filterUnits = taxonomy?.units?.filter((u: any) => !context.subjectId || u.subject_id?.toString() === context.subjectId);
  const unitOptions = filterUnits?.map((u: any) => ({ value: u.id.toString(), label: `Unit ${u.unit_number}: ${u.unit_title}` })) || [];

  const filteredMaterials = materials.filter(m => m.file_name.toLowerCase().includes(searchQuery.toLowerCase()));
  const filteredSessions = sessions.filter(s => (s.title || "Untitled Chat").toLowerCase().includes(searchQuery.toLowerCase()));

  if (isInitialLoading) {
    return (
      <div className="fixed inset-x-0 top-16 bottom-16 md:bottom-0 flex items-center justify-center bg-background z-10">
        <Loader2 className="w-8 h-8 text-[#00BC7D] animate-spin" />
      </div>
    );
  }

  return (
    // Fixed to viewport. bottom-16 on mobile clears the dashboard's
    // bottom nav (md:hidden). On md+ it extends to bottom-0.
    <div className="fixed inset-x-0 top-16 bottom-16 md:bottom-0 flex bg-background text-foreground overflow-hidden z-10">
      {/* ── MOBILE OVERLAY ── */}
      {isSidebarOpen && (
        <div
          className="fixed inset-x-0 top-16 bottom-16 md:bottom-0 bg-black/60 z-30 lg:hidden backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* ══════════════════════════════════════
          SIDEBAR
      ══════════════════════════════════════ */}
      <aside className={cn(
        // Mobile: fixed between nav (top-16) and bottom nav (bottom-16)
        "fixed top-16 left-0 bottom-16 md:bottom-0 z-40 w-[285px] sm:w-[310px] flex flex-col bg-background border-r border-border transition-transform duration-300 ease-in-out overflow-hidden",
        // Desktop: always visible, relative in flow, full height
        "lg:relative lg:top-0 lg:bottom-auto lg:h-full lg:z-10 lg:translate-x-0 lg:w-[300px] xl:w-[320px] lg:shrink-0",
        // Mobile: slide in/out
        isSidebarOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
      )}>

        {/* Sidebar Header */}
        <div className="flex items-center justify-between px-4 py-4 border-b border-border shrink-0 bg-background">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-[#00BC7D]/10 flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-[#00BC7D]" />
            </div>
            <span className="font-black uppercase tracking-tighter text-sm">Neural Library</span>
          </div>
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* New Chat Button */}
        <div className="px-3 py-3 border-b border-border shrink-0">
          <button
            onClick={startNewChat}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-border hover:border-[#00BC7D]/50 hover:bg-[#00BC7D]/5 text-sm font-bold transition-all text-foreground group"
          >
            <Plus className="w-4 h-4 text-[#00BC7D] group-hover:rotate-90 transition-transform duration-300" />
            New Intel Session
          </button>
        </div>

        {/* Context + Upload */}
        <div className="px-3 py-3 border-b border-border space-y-3 shrink-0 bg-muted/30">
          <div className="flex items-center justify-between">
            <div className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest flex items-center gap-1.5">
              <Database className="w-3 h-3" /> Study Context
            </div>
            <button
              onClick={() => setShowUploadForm(!showUploadForm)}
              className="text-[11px] text-[#00BC7D] font-bold flex items-center gap-1 hover:text-[#009e69] transition-colors"
            >
              {showUploadForm ? <ChevronUp className="w-3.5 h-3.5" /> : <FilePlus className="w-3.5 h-3.5" />}
              {showUploadForm ? "Hide" : "Upload"}
            </button>
          </div>

          <div className="space-y-2">
            <SearchableSelect options={semesterOptions} value={context.semesterId} onValueChange={(val) => setContext(prev => ({ ...prev, semesterId: val, subjectId: "", unitId: "" }))} placeholder="Select Semester" className="h-9 text-sm rounded-lg" />
            <SearchableSelect options={subjectOptions} value={context.subjectId} onValueChange={(val) => setContext(prev => ({ ...prev, subjectId: val, unitId: "" }))} placeholder="Select Subject" className="h-9 text-sm rounded-lg" disabled={!context.semesterId} />
            <SearchableSelect options={unitOptions} value={context.unitId} onValueChange={(val) => setContext(prev => ({ ...prev, unitId: val }))} placeholder="Select Unit (optional)" className="h-9 text-sm rounded-lg" disabled={!context.subjectId} />
          </div>

          {showUploadForm && (
            <div className="animate-in slide-in-from-top-2 duration-200">
              <Button
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading || !context.subjectId}
                className="w-full bg-[#00BC7D] hover:bg-[#009e69] text-white font-bold text-sm h-10 rounded-lg transition-colors disabled:opacity-50"
              >
                {isUploading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <CloudUpload className="w-4 h-4 mr-2" />}
                {isUploading ? "Uploading..." : "Upload PDF"}
              </Button>
              <input type="file" ref={fileInputRef} className="hidden" accept=".pdf" onChange={handleFileUpload} />
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="px-3 pt-3 pb-2 shrink-0">
          <div className="flex bg-muted p-1 rounded-lg border border-border mb-2.5">
            <button
              onClick={() => { setActiveTab("library"); setSearchQuery(""); }}
              className={cn("flex-1 text-[11px] font-bold py-1.5 rounded-md flex items-center justify-center gap-1.5 transition-all",
                activeTab === "library" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}
            >
              <Folder className="w-3.5 h-3.5" /> Library
            </button>
            <button
              onClick={() => { setActiveTab("history"); setSearchQuery(""); }}
              className={cn("flex-1 text-[11px] font-bold py-1.5 rounded-md flex items-center justify-center gap-1.5 transition-all",
                activeTab === "history" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}
            >
              <Clock className="w-3.5 h-3.5" /> History
            </button>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <input
              type="text"
              placeholder={`Search ${activeTab}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-background border border-border rounded-lg pl-9 pr-4 py-2 text-sm text-foreground focus:outline-none focus:border-[#00BC7D]/50 focus:ring-1 focus:ring-[#00BC7D]/20 transition-all placeholder:text-muted-foreground"
            />
          </div>
        </div>

        {/* Scrollable list — min-h-0 is critical */}
        <div className="flex-1 overflow-y-auto px-2 pb-4 min-h-0 custom-scrollbar">
          {activeTab === "library" ? (
            <div className="space-y-0.5">
              {isMaterialsLoading ? (
                <div className="flex justify-center py-8"><Loader2 className="w-4 h-4 animate-spin text-muted-foreground" /></div>
              ) : filteredMaterials.length === 0 ? (
                <div className="text-center py-10 rounded-xl border border-border bg-muted/30 mx-1 mt-1">
                  <FileText className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
                  <p className="text-muted-foreground text-xs font-medium">No documents found</p>
                </div>
              ) : filteredMaterials.map((mat) => (
                <div key={mat.id} className="relative group">
                  <div
                    onClick={() => { if (editingMaterialId === mat.id) return; setSelectedMaterial(mat); setLastMaterialId(mat.id); startNewChat(); }}
                    className={cn(
                      "w-full cursor-pointer text-left flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition-all",
                      selectedMaterial?.id === mat.id && !sessionId
                        ? "bg-[#00BC7D]/10 text-foreground border border-[#00BC7D]/20"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground border border-transparent"
                    )}
                  >
                    <FileText className={cn("w-4 h-4 shrink-0", selectedMaterial?.id === mat.id && !sessionId ? "text-[#00BC7D]" : "text-muted-foreground")} />
                    <div className="flex flex-col overflow-hidden w-full pr-5">
                      {editingMaterialId === mat.id ? (
                        <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                          <input
                            autoFocus
                            value={editingMaterialName}
                            onChange={(e) => setEditingMaterialName(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && renameMaterial(mat.id, editingMaterialName)}
                            className="flex-1 bg-background border border-[#00BC7D]/50 text-xs rounded px-1.5 py-0.5 text-foreground focus:outline-none"
                          />
                          <button onClick={(e) => { e.stopPropagation(); renameMaterial(mat.id, editingMaterialName); }} className="text-[#00BC7D]"><Check className="w-3.5 h-3.5" /></button>
                        </div>
                      ) : (
                        <span className="truncate text-xs font-semibold">{mat.file_name}</span>
                      )}
                    </div>
                  </div>
                  {!editingMaterialId && (
                    <button
                      onClick={(e) => { e.stopPropagation(); setEditingMaterialId(mat.id); setEditingMaterialName(mat.file_name); }}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md transition-all"
                    >
                      <Edit2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-0.5">
              {isSessionsLoading ? (
                <div className="flex justify-center py-8"><Loader2 className="w-4 h-4 animate-spin text-muted-foreground" /></div>
              ) : filteredSessions.length === 0 ? (
                <div className="text-center py-10 rounded-xl border border-border bg-muted/30 mx-1 mt-1">
                  <MessageSquare className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
                  <p className="text-muted-foreground text-xs font-medium">No chat history</p>
                </div>
              ) : filteredSessions.map((session) => (
                <div key={session.id} className="relative group">
                  <div
                    onClick={() => { if (editingSessionId === session.id) return; handleSelectSession(session); }}
                    className={cn(
                      "w-full cursor-pointer text-left flex items-start gap-2.5 px-3 py-2.5 rounded-xl transition-all",
                      sessionId === session.id
                        ? "bg-[#00BC7D]/10 text-foreground border border-[#00BC7D]/20"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground border border-transparent"
                    )}
                  >
                    <MessageSquare className={cn("w-4 h-4 mt-0.5 shrink-0", sessionId === session.id ? "text-[#00BC7D]" : "text-muted-foreground")} />
                    <div className="flex flex-col overflow-hidden w-full pr-12">
                      {editingSessionId === session.id ? (
                        <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                          <input
                            autoFocus
                            value={editingSessionTitle}
                            onChange={(e) => setEditingSessionTitle(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && renameSession(session.id, editingSessionTitle)}
                            className="flex-1 bg-background border border-[#00BC7D]/50 text-xs rounded px-1.5 py-0.5 text-foreground focus:outline-none"
                          />
                          <button onClick={(e) => { e.stopPropagation(); renameSession(session.id, editingSessionTitle); }} className="text-[#00BC7D]"><Check className="w-3.5 h-3.5" /></button>
                        </div>
                      ) : (
                        <>
                          <span className="truncate text-xs font-semibold">{session.title || "Untitled Chat"}</span>
                          <span className="text-[10px] text-muted-foreground mt-0.5">{new Date(session.created_at).toLocaleDateString()}</span>
                        </>
                      )}
                    </div>
                  </div>
                  {!editingSessionId && (
                    <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center opacity-0 group-hover:opacity-100 transition-opacity gap-0.5">
                      <button
                        onClick={(e) => { e.stopPropagation(); setEditingSessionId(session.id); setEditingSessionTitle(session.title || "Untitled Chat"); }}
                        className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md"
                      >
                        <Edit2 className="w-3 h-3" />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); deleteSession(session.id); }}
                        className="p-1.5 text-red-500 hover:bg-red-500/10 rounded-md"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>

      {/* ══════════════════════════════════════
          MAIN CHAT AREA
          Uses relative+absolute instead of flex height chain
          so the inner height is always explicit and calculable.
      ══════════════════════════════════════ */}


      <main className="flex-1 relative min-w-0 bg-background overflow-hidden border-r border-border/10">
        <div className="absolute inset-0 flex flex-col overflow-hidden">

          {/* 1. TOP BAR — Explicit height, stays at top */}
          <div className="h-14 sm:h-16 border-b border-border bg-background/80 backdrop-blur-md flex items-center px-4 shrink-0 z-30">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-xl hover:bg-muted text-muted-foreground hover:text-foreground transition-colors shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            {selectedMaterial ? (
              <div className="flex-1 flex items-center justify-between min-w-0 ml-1">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-[#00BC7D]/10 flex items-center justify-center shrink-0 border border-[#00BC7D]/20">
                    <FileText className="w-4 h-4 text-[#00BC7D]" />
                  </div>
                  <span className="font-bold text-sm truncate text-foreground">{selectedMaterial.file_name}</span>
                </div>
                <a
                  href={selectedMaterial.cloudinary_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden sm:flex items-center gap-2 px-3.5 py-2 bg-muted hover:bg-muted/80 border border-border rounded-xl text-xs font-bold transition-all text-muted-foreground hover:text-foreground shrink-0 active:scale-95"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  View PDF
                </a>
              </div>
            ) : (
              <div className="flex items-center gap-2 ml-1">
                <div className="w-8 h-8 rounded-xl bg-[#00BC7D]/10 flex items-center justify-center border border-[#00BC7D]/20">
                  <Library className="w-4 h-4 text-[#00BC7D]" />
                </div>
                <span className="font-black uppercase tracking-tighter text-sm">Neural Matrix</span>
              </div>
            )}
          </div>

          {/* 2. CENTER AREA — Grows to fill space. 
              Contains either Empty State or scrollable Messages. */}
          <div className="flex-1 min-h-0 relative overflow-hidden">
            {!selectedMaterial ? (
              // Empty State
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 overflow-y-auto custom-scrollbar">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-[#00BC7D]/5 blur-[120px] rounded-full pointer-events-none" />
                <div className="relative z-10 flex flex-col items-center animate-in fade-in zoom-in duration-700 max-w-xs w-full">
                  <div className="w-20 h-20 bg-muted rounded-[2rem] flex items-center justify-center border border-border mb-6 shadow-xl">
                    <Library className="w-9 h-9 text-muted-foreground" />
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-black italic uppercase tracking-tighter mb-2">Neural Matrix</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed mb-6">
                    Connect an intelligence node to begin interrogation.
                  </p>
                  <div className="w-full space-y-2 mb-8 lowercase font-bold tracking-tight">
                    {[
                      { step: "1", text: "Establish context in sidebar" },
                      { step: "2", text: "Initialize target document" },
                      { step: "3", text: "Commence interrogation" },
                    ].map(({ step, text }) => (
                      <div key={step} className="flex items-center gap-3 px-4 py-3 bg-muted/60 border border-border rounded-2xl text-left">
                        <span className="w-5 h-5 rounded-full bg-[#00BC7D]/15 text-[#00BC7D] text-[10px] font-black flex items-center justify-center shrink-0">{step}</span>
                        <span className="text-xs text-muted-foreground">{text}</span>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={() => setIsSidebarOpen(true)}
                    className="lg:hidden flex items-center gap-2 px-8 py-3.5 bg-[#00BC7D] text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-[#009e69] transition-all"
                  >
                    <Menu className="w-4 h-4" /> Open Sidebar
                  </button>
                </div>
              </div>
            ) : (
              // Scrollable Message List (Absolute to prevent flex height bugs)
              <div className="absolute inset-0 overflow-y-auto custom-scrollbar px-4 sm:px-8 lg:px-16 pt-6">
                <div className="max-w-4xl mx-auto pb-4 space-y-6">
                  {messages.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-20 text-center animate-in fade-in slide-in-from-bottom-8 duration-700">
                      <div className="w-14 h-14 bg-muted rounded-[1.25rem] flex items-center justify-center mb-5 border border-border">
                        <MessageSquare className="w-6 h-6 text-[#00BC7D]" />
                      </div>
                      <h4 className="text-xl font-black uppercase tracking-tighter mb-1">Protocol: Ready</h4>
                      <p className="text-muted-foreground text-[10px] font-black uppercase tracking-widest opacity-60">
                        Synchronized with <span className="text-[#00BC7D]">{selectedMaterial.file_name}</span>
                      </p>
                    </div>
                  )}
                  {messages.map((msg, i) => (
                    <ChatMessage
                      key={i}
                      msg={msg}
                      index={i}
                      isLast={i === messages.length - 1}
                      copyToClipboard={copyToClipboard}
                      copiedIndex={copiedIndex}
                      handleRegenerate={handleRegenerate}
                    />
                  ))}
                  {isChatting && (
                    <div className="flex gap-4 w-full animate-in fade-in duration-300">
                      <div className="w-9 h-9 rounded-2xl bg-[#00BC7D] flex items-center justify-center text-white shrink-0 mt-1">
                        <Library className="w-5 h-5" />
                      </div>
                      <div className="flex items-center gap-3 px-6 py-4 bg-muted border border-border rounded-3xl rounded-tl-sm w-fit">
                        <span className="text-[10px] font-black uppercase tracking-widest text-[#00BC7D]">Processing</span>
                        <div className="flex gap-1">
                          <div className="w-1.5 h-1.5 rounded-full bg-[#00BC7D] animate-bounce [animation-duration:800ms]" />
                          <div className="w-1.5 h-1.5 rounded-full bg-[#00BC7D] animate-bounce [animation-duration:800ms] [animation-delay:200ms]" />
                          <div className="w-1.5 h-1.5 rounded-full bg-[#00BC7D] animate-bounce [animation-duration:800ms] [animation-delay:400ms]" />
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} className="h-6" />
                </div>
              </div>
            )}
          </div>

          {/* 3. FOOTER AREA — Input Bar (Visible only when material selected) */}
          {selectedMaterial && (
            <div className="shrink-0 px-4 pb-4 pt-2 sm:px-8 sm:pb-8 bg-gradient-to-t from-background via-background/95 to-transparent z-20">
              <div className="max-w-4xl mx-auto">
                <div className={cn(
                  "flex flex-col bg-background border border-border rounded-[1.5rem] shadow-2xl transition-all duration-300",
                  "focus-within:border-[#00BC7D]/50 focus-within:ring-4 focus-within:ring-[#00BC7D]/5"
                )}>
                  <textarea
                    ref={textareaRef}
                    placeholder="Request intelligence..."
                    className="w-full bg-transparent border-none py-5 px-6 text-foreground placeholder:text-muted-foreground/30 text-base focus:outline-none resize-none custom-scrollbar leading-relaxed"
                    rows={1}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                  />
                  <div className="flex items-center justify-between px-4 pb-4 pt-0 gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setIsWebSearchEnabled(!isWebSearchEnabled)}
                        className={cn(
                          "flex items-center gap-2 px-3.5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border",
                          isWebSearchEnabled
                            ? "bg-[#00BC7D]/10 text-[#00BC7D] border-[#00BC7D]/30"
                            : "bg-muted text-muted-foreground border-transparent hover:text-foreground hover:bg-muted/80"
                        )}
                      >
                        <Globe className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Web</span>
                      </button>
                      <button
                        onClick={() => setIsDeepResearchEnabled(!isDeepResearchEnabled)}
                        className={cn(
                          "flex items-center gap-2 px-3.5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border",
                          isDeepResearchEnabled
                            ? "bg-blue-500/10 text-blue-400 border-blue-500/30"
                            : "bg-muted text-muted-foreground border-transparent hover:text-foreground hover:bg-muted/80"
                        )}
                      >
                        <Search className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Research</span>
                      </button>
                    </div>
                    <button
                      onClick={handleSendMessage}
                      disabled={isChatting || !input.trim()}
                      className={cn(
                        "w-11 h-11 rounded-2xl flex items-center justify-center transition-all shrink-0",
                        input.trim()
                          ? "bg-[#00BC7D] text-white hover:scale-110 active:scale-90 shadow-lg shadow-[#00BC7D]/40"
                          : "bg-muted text-muted-foreground cursor-not-allowed"
                      )}
                    >
                      <Send className="w-5 h-5 ml-0.5" />
                    </button>
                  </div>
                </div>
                <p className="text-center mt-3 text-[9px] text-muted-foreground uppercase font-black tracking-[0.2em] opacity-30">
                  Verify Critical Data — Neural Intelligence
                </p>
              </div>
            </div>
          )}
        </div>
      </main>


    </div>
  );
}