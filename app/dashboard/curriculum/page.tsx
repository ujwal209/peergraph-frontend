"use client";

import { useState, useEffect, useRef } from "react";
import {
  Book, Layers, FileText, CheckCircle, BookOpen,
  ArrowLeft, Loader2, ChevronDown, Filter, GraduationCap,
  Clock, Hash, Zap, ChevronRight
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import { getInstitutionalSyllabus } from "@/app/actions/curriculum";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

// --- Types ---
type Branch = { id: number; code: string; name: string };
type Semester = { id: number; semester_number: number };
type Unit = { id: number; unit_number: number; unit_title: string; unit_content: string; hours?: number | null };
type Subject = {
  id: number; branch_id: number; semester_id: number; course_type: string;
  course_code: string; course_title: string; credits: number; l_t_p: string;
  total_lecture_hours: number | null; units: Unit[];
  course_outcomes?: any[]; textbooks?: any[];
};

// --- Custom Dropdown ---
function CustomSelect({ value, onChange, options, placeholder }: any) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setIsOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const selected = options.find((o: any) => o.value.toString() === value?.toString());

  return (
    <div className="relative w-full" ref={ref}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "w-full bg-background border rounded-xl py-3 px-4 text-sm font-semibold flex justify-between items-center transition-all",
          isOpen ? "border-[#00BC7D] ring-2 ring-[#00BC7D]/15" : "border-border hover:border-[#00BC7D]/40"
        )}
      >
        <span className={selected ? "text-foreground truncate pr-2" : "text-muted-foreground"}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown className={cn("w-4 h-4 text-muted-foreground transition-transform duration-200 shrink-0", isOpen && "rotate-180")} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="absolute z-50 w-full mt-2 bg-popover border border-border rounded-xl shadow-xl overflow-hidden"
          >
            <div className="max-h-56 overflow-y-auto custom-scrollbar p-1.5">
              <button
                type="button"
                onClick={() => { onChange(""); setIsOpen(false); }}
                className="w-full text-left px-3 py-2 rounded-lg text-xs font-bold text-muted-foreground hover:bg-red-500/10 hover:text-red-500 transition-colors mb-1"
              >
                Clear selection
              </button>
              {options.map((opt: any) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => { onChange(opt.value); setIsOpen(false); }}
                  className={cn(
                    "w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                    value?.toString() === opt.value.toString()
                      ? "bg-[#00BC7D]/10 text-[#00BC7D] font-bold"
                      : "text-foreground hover:bg-muted"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- Stat Pill ---
function StatPill({ icon: Icon, label }: { icon: any; label: string }) {
  return (
    <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-muted border border-border text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
      <Icon className="w-3 h-3 shrink-0" />
      {label}
    </span>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================
export default function CurriculumPage() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);

  // Read saved state from localStorage on first render
  const [selectedBranch, setSelectedBranch] = useState<number | null>(() => {
    if (typeof window === "undefined") return null;
    const v = localStorage.getItem("curriculum_branch");
    return v ? Number(v) : null;
  });
  const [selectedSemester, setSelectedSemester] = useState<number | null>(() => {
    if (typeof window === "undefined") return null;
    const v = localStorage.getItem("curriculum_semester");
    return v ? Number(v) : null;
  });
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [isMobileDetail, setIsMobileDetail] = useState(false);

  // Persist branch & semester on change
  const handleBranchChange = (v: any) => {
    const val = v ? Number(v) : null;
    setSelectedBranch(val);
    setSelectedSemester(null);
    setSelectedSubject(null);
    if (val) localStorage.setItem("curriculum_branch", String(val));
    else localStorage.removeItem("curriculum_branch");
    localStorage.removeItem("curriculum_semester");
    localStorage.removeItem("curriculum_subject");
  };

  const handleSemesterChange = (id: number) => {
    setSelectedSemester(id);
    setIsMobileDetail(false);
    localStorage.setItem("curriculum_semester", String(id));
    localStorage.removeItem("curriculum_subject");
  };

  const handleSubjectChange = (subject: Subject) => {
    setSelectedSubject(subject);
    setIsMobileDetail(true);
    localStorage.setItem("curriculum_subject", String(subject.id));
  };

  useEffect(() => {
    getInstitutionalSyllabus().then(res => {
      if (res.error) toast.error(res.error);
      else {
        setBranches(res.branches || []);
        setSemesters(res.semesters || []);
        setSubjects(res.subjects || []);
      }
      setLoading(false);
    });
  }, []);

  const filteredSubjects = subjects.filter(s =>
    (selectedBranch ? s.branch_id === selectedBranch : true) &&
    (selectedSemester ? s.semester_id === selectedSemester : true)
  );

  // Restore saved subject after data loads, or auto-select first
  useEffect(() => {
    if (!loading && selectedBranch && selectedSemester) {
      const savedSubjectId = localStorage.getItem("curriculum_subject");
      if (filteredSubjects.length > 0) {
        if (savedSubjectId) {
          const saved = filteredSubjects.find(s => s.id === Number(savedSubjectId));
          if (saved) { setSelectedSubject(saved); return; }
        }
        if (!selectedSubject || !filteredSubjects.find(s => s.id === selectedSubject.id)) {
          setSelectedSubject(filteredSubjects[0]);
        }
      } else {
        setSelectedSubject(null);
      }
    }
  }, [loading, selectedBranch, selectedSemester, filteredSubjects.length]);

  // ── Loading ──
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <div className="w-12 h-12 rounded-2xl bg-[#00BC7D]/10 flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-[#00BC7D]" />
        </div>
        <p className="text-xs font-bold text-muted-foreground animate-pulse">Loading your curriculum…</p>
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto h-full flex flex-col">

      {/* ── Page Header ── */}
      <div className="shrink-0 mb-6">
        <div className="flex items-center gap-3 mb-1.5">
          <div className="w-8 h-8 rounded-xl bg-[#00BC7D]/10 flex items-center justify-center">
            <GraduationCap className="w-4 h-4 text-[#00BC7D]" />
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black italic uppercase tracking-tighter leading-none">
            My Curriculum
          </h1>
        </div>
        <p className="text-muted-foreground text-sm ml-11">
          Browse subjects, explore units, and track what you&apos;ve studied.
        </p>
      </div>

      {/* ── Main Layout ── */}
      <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 flex-1 min-h-0 overflow-hidden">

        {/* ════════════════════════════════
            LEFT SIDEBAR
        ════════════════════════════════ */}
        <div className={cn(
          "flex flex-col gap-4 w-full lg:w-[320px] xl:w-[360px] lg:shrink-0 min-h-0",
          isMobileDetail ? "hidden lg:flex" : "flex"
        )}>

          {/* Filter Controls */}
          <div className="shrink-0 bg-card border border-border rounded-2xl p-4 shadow-sm space-y-4">
            <div className="flex items-center gap-2 mb-1">
              <Filter className="w-3.5 h-3.5 text-[#00BC7D]" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Filter subjects</span>
            </div>

            <CustomSelect
              placeholder="Select Branch..."
              value={selectedBranch}
              onChange={handleBranchChange}
              options={branches.map(b => ({ label: `${b.code} — ${b.name}`, value: b.id }))}
            />

            {/* Semester Grid */}
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">Semester</p>
              <div className="grid grid-cols-4 gap-1.5">
                {semesters.map(sem => (
                  <button
                    key={sem.id}
                    onClick={() => handleSemesterChange(sem.id)}
                    className={cn(
                      "py-2 rounded-xl text-xs font-black transition-all duration-200",
                      selectedSemester === sem.id
                        ? "bg-[#00BC7D] text-white shadow-md shadow-[#00BC7D]/25"
                        : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground border border-transparent hover:border-border"
                    )}
                  >
                    S{sem.semester_number}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Subject List */}
          <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar space-y-1.5 pb-20 lg:pb-4 pr-0.5">
            {(!selectedBranch || !selectedSemester) ? (
              <div className="flex flex-col items-center justify-center py-12 text-center border-2 border-dashed border-border rounded-2xl text-muted-foreground">
                <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center mb-3">
                  <Filter className="w-5 h-5 opacity-40" />
                </div>
                <p className="text-xs font-bold mb-1">Select branch & semester</p>
                <p className="text-[11px] opacity-60 max-w-[180px]">Choose your branch and semester to see subjects</p>
              </div>
            ) : filteredSubjects.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center border-2 border-dashed border-border rounded-2xl text-muted-foreground">
                <Layers className="w-8 h-8 opacity-20 mb-3" />
                <p className="text-xs font-bold uppercase tracking-widest">No Subjects Found</p>
              </div>
            ) : (
              <>
                <p className="text-[10px] font-black uppercase tracking-widest text-[#00BC7D] px-1 py-1.5">
                  {filteredSubjects.length} Subject{filteredSubjects.length !== 1 ? "s" : ""} Found
                </p>
                {filteredSubjects.map((subject, i) => (
                  <motion.button
                    key={subject.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    onClick={() => handleSubjectChange(subject)}
                    className={cn(
                      "w-full text-left p-4 rounded-2xl border transition-all duration-200 flex items-start gap-3 group relative overflow-hidden",
                      selectedSubject?.id === subject.id
                        ? "bg-[#00BC7D]/5 border-[#00BC7D]/40 shadow-sm"
                        : "bg-card border-border hover:border-[#00BC7D]/20 hover:bg-[#00BC7D]/5"
                    )}
                  >
                    {/* Active indicator */}
                    <div className={cn(
                      "absolute left-0 top-0 bottom-0 w-1 rounded-r-full transition-all duration-200",
                      selectedSubject?.id === subject.id ? "bg-[#00BC7D]" : "bg-transparent"
                    )} />

                    <div className="flex-1 min-w-0 pl-1">
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md bg-muted text-muted-foreground">
                          {subject.course_code}
                        </span>
                        <span className={cn(
                          "text-[10px] font-black px-2 py-0.5 rounded-full",
                          selectedSubject?.id === subject.id
                            ? "bg-[#00BC7D]/15 text-[#00BC7D]"
                            : "bg-muted text-muted-foreground"
                        )}>
                          {subject.credits} CR
                        </span>
                      </div>
                      <p className={cn(
                        "font-bold text-sm leading-snug transition-colors line-clamp-2",
                        selectedSubject?.id === subject.id ? "text-foreground" : "text-muted-foreground group-hover:text-foreground"
                      )}>
                        {subject.course_title}
                      </p>
                    </div>

                    <ChevronRight className={cn(
                      "w-4 h-4 shrink-0 mt-1 transition-all duration-200",
                      selectedSubject?.id === subject.id ? "text-[#00BC7D] translate-x-0.5" : "text-muted-foreground/30 lg:opacity-0"
                    )} />
                  </motion.button>
                ))}
              </>
            )}
          </div>
        </div>

        {/* ════════════════════════════════
            RIGHT DETAIL PANEL
        ════════════════════════════════ */}
        <div className={cn(
          "flex-1 bg-card border border-border rounded-2xl overflow-hidden relative min-h-0",
          isMobileDetail ? "flex flex-col" : "hidden lg:flex lg:flex-col"
        )}>

          <AnimatePresence mode="wait">
            {!selectedSubject ? (
              // ── Empty state ──
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 flex flex-col items-center justify-center text-center p-8"
              >
                <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-[#00BC7D]/5 blur-[100px] rounded-full pointer-events-none" />
                <div className="relative">
                  <div className="w-20 h-20 rounded-[2rem] bg-muted flex items-center justify-center mb-5 border border-border mx-auto shadow-lg">
                    <Book className="w-9 h-9 text-muted-foreground/30" />
                  </div>
                  <h3 className="text-2xl font-black uppercase tracking-tighter mb-2">Your Curriculum</h3>
                  <p className="text-muted-foreground text-sm max-w-xs leading-relaxed">
                    Select branch and semester, then choose a subject to view its full curriculum details.
                  </p>
                </div>
              </motion.div>

            ) : (
              // ── Subject Detail ──
              <motion.div
                key={selectedSubject.id}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.2 }}
                className="flex-1 flex flex-col overflow-hidden"
              >
                {/* Detail Header (sticky) */}
                <div className="shrink-0 border-b border-border bg-card/80 backdrop-blur-sm px-5 sm:px-8 pt-5 pb-5">
                  {/* Mobile back */}
                  <button
                    onClick={() => setIsMobileDetail(false)}
                    className="lg:hidden flex items-center gap-1.5 text-[#00BC7D] text-xs font-bold uppercase tracking-widest mb-4 hover:opacity-80 transition-opacity"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Back to subjects
                  </button>

                  {/* Badges row */}
                  <div className="flex flex-wrap gap-2 mb-3">
                    <Badge className="bg-foreground text-background text-[10px] font-black uppercase tracking-widest rounded-lg px-2.5">
                      {selectedSubject.course_type}
                    </Badge>
                    <StatPill icon={Hash} label={selectedSubject.course_code} />
                    <StatPill icon={Zap} label={`${selectedSubject.credits} Credits`} />
                    <StatPill icon={Layers} label={`L-T-P: ${selectedSubject.l_t_p}`} />
                    {selectedSubject.total_lecture_hours && (
                      <StatPill icon={Clock} label={`${selectedSubject.total_lecture_hours} Hrs`} />
                    )}
                  </div>

                  {/* Title */}
                  <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tighter uppercase leading-tight text-foreground">
                    {selectedSubject.course_title}
                  </h1>
                </div>

                {/* Scrollable content */}
                <div className="flex-1 overflow-y-auto custom-scrollbar px-5 sm:px-8 py-6 space-y-8 pb-20 lg:pb-8">

                  {/* ── Units ── */}
                  <section>
                    <div className="flex items-center gap-2.5 mb-5">
                      <div className="w-8 h-8 rounded-xl bg-[#00BC7D]/10 flex items-center justify-center">
                        <FileText className="w-4 h-4 text-[#00BC7D]" />
                      </div>
                      <h2 className="text-lg font-black uppercase tracking-widest text-foreground">Course Units</h2>
                    </div>

                    <div className="space-y-3">
                      {!selectedSubject.units || selectedSubject.units.length === 0 ? (
                        <p className="text-sm text-muted-foreground italic py-4">No units found for this subject.</p>
                      ) : (
                        [...selectedSubject.units]
                          .sort((a, b) => a.unit_number - b.unit_number)
                          .map((unit, idx) => (
                            <div
                              key={unit.id}
                              className="bg-background border border-border rounded-2xl overflow-hidden hover:border-[#00BC7D]/30 transition-colors group"
                            >
                              {/* Unit header */}
                              <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-border bg-muted/30">
                                <div className="flex items-center gap-3 min-w-0">
                                  <span className="w-7 h-7 rounded-lg bg-[#00BC7D]/10 text-[#00BC7D] text-xs font-black flex items-center justify-center shrink-0">
                                    {unit.unit_number}
                                  </span>
                                  <h3 className="font-bold text-sm sm:text-base text-foreground leading-tight">
                                    {unit.unit_title}
                                  </h3>
                                </div>
                                {unit.hours && (
                                  <span className="text-[10px] font-black uppercase tracking-widest bg-background border border-border px-3 py-1 rounded-full text-muted-foreground shrink-0">
                                    {unit.hours}h
                                  </span>
                                )}
                              </div>

                              {/* Unit topics */}
                              <div className="px-5 py-4">
                                <ul className="space-y-1.5">
                                  {unit.unit_content
                                    .split(/\r?\n|,/)
                                    .map(t => t.trim().replace(/^[-*•\d.]+\s*/, ""))
                                    .filter(Boolean)
                                    .map((topic, i) => (
                                      <li key={i} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                                        <div className="w-1.5 h-1.5 rounded-full bg-[#00BC7D]/60 mt-1.5 shrink-0" />
                                        <span className="leading-relaxed">{topic}</span>
                                      </li>
                                    ))}
                                </ul>
                              </div>
                            </div>
                          ))
                      )}
                    </div>
                  </section>

                  {/* ── Course Outcomes ── */}
                  {selectedSubject.course_outcomes && selectedSubject.course_outcomes.length > 0 && (
                    <section>
                      <div className="flex items-center gap-2.5 mb-5">
                        <div className="w-8 h-8 rounded-xl bg-[#00BC7D]/10 flex items-center justify-center">
                          <CheckCircle className="w-4 h-4 text-[#00BC7D]" />
                        </div>
                        <h2 className="text-lg font-black uppercase tracking-widest text-foreground">Course Outcomes</h2>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {selectedSubject.course_outcomes.map((co: any) => (
                          <div
                            key={co.id}
                            className="bg-[#00BC7D]/5 border border-[#00BC7D]/15 rounded-2xl p-4 flex gap-3 items-start hover:border-[#00BC7D]/30 transition-colors"
                          >
                            <span className="text-[10px] font-black uppercase tracking-widest bg-[#00BC7D]/15 text-[#00BC7D] px-2 py-1 rounded-lg shrink-0 mt-0.5">
                              {co.co_number}
                            </span>
                            <p className="text-sm text-foreground/80 leading-relaxed">{co.co_description}</p>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                  {/* ── References ── */}
                  {selectedSubject.textbooks && selectedSubject.textbooks.length > 0 && (
                    <section>
                      <div className="flex items-center gap-2.5 mb-5">
                        <div className="w-8 h-8 rounded-xl bg-muted flex items-center justify-center border border-border">
                          <BookOpen className="w-4 h-4 text-muted-foreground" />
                        </div>
                        <h2 className="text-lg font-black uppercase tracking-widest text-foreground">References</h2>
                      </div>

                      <div className="space-y-3">
                        {selectedSubject.textbooks.map((book: any) => (
                          <div
                            key={book.id}
                            className="flex gap-4 items-start p-4 sm:p-5 bg-background border border-border rounded-2xl relative overflow-hidden hover:border-border/80 transition-colors"
                          >
                            {book.is_primary && (
                              <div className="absolute top-0 right-0 bg-[#00BC7D] text-[9px] font-black uppercase tracking-widest px-3 py-1 text-white rounded-bl-2xl">
                                Primary
                              </div>
                            )}
                            <div className={cn(
                              "w-11 h-11 rounded-xl flex items-center justify-center shrink-0",
                              book.is_primary ? "bg-[#00BC7D]/10 text-[#00BC7D]" : "bg-muted text-muted-foreground"
                            )}>
                              <Book className="w-5 h-5" />
                            </div>
                            <div className="flex-1 min-w-0 pr-12">
                              <h4 className="font-bold text-sm sm:text-base text-foreground mb-1 leading-snug">{book.book_title}</h4>
                              <p className="text-xs text-muted-foreground mb-2">
                                {book.authors && <span className="text-foreground/70">By {book.authors}</span>}
                                {book.edition && <span> · {book.edition}</span>}
                              </p>
                              {book.publisher && (
                                <span className="text-[10px] font-bold uppercase tracking-widest bg-muted px-2.5 py-1 rounded-md text-muted-foreground">
                                  {book.publisher}
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}