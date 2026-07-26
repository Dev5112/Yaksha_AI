import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { ArrowLeft, X, AlertTriangle, ArrowRight } from "lucide-react";
import api from "@/lib/axios";
import { Button, Input, Textarea } from "@/components/ui/index";

// Hook for debouncing
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

export function AskQuestionPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: "", body: "", tagInput: "", tags: [] as string[] });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [similarQuestions, setSimilarQuestions] = useState<any[]>([]);

  const debouncedTitle = useDebounce(form.title, 500);

  useEffect(() => {
    if (debouncedTitle.length >= 10) {
      api.get(`/community/questions/similar?q=${encodeURIComponent(debouncedTitle)}`)
        .then(res => setSimilarQuestions(res.data))
        .catch(() => setSimilarQuestions([]));
    } else {
      setSimilarQuestions([]);
    }
  }, [debouncedTitle]);

  const createMutation = useMutation({
    mutationFn: (data: any) => api.post("/community/questions", data),
    onSuccess: (res) => navigate(`/community/${res.data._id}`),
  });

  const addTag = () => {
    const tag = form.tagInput.trim().toLowerCase();
    if (tag && !form.tags.includes(tag) && form.tags.length < 5) {
      setForm((f) => ({ ...f, tags: [...f.tags, tag], tagInput: "" }));
    }
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (form.title.length < 15) e.title = "Title must be at least 15 characters";
    if (form.body.length < 30) e.body = "Body must be at least 30 characters";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    createMutation.mutate({ title: form.title, body: form.body, tags: form.tags });
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to questions
        </button>

        <h1 className="text-2xl font-bold mb-2">Ask a Question</h1>
        <p className="text-muted-foreground mb-8">
          Be specific. The more detail you provide, the better answers you'll get.
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Input
            id="q-title"
            label="Question title"
            placeholder="What is the difference between…?"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            error={errors.title}
          />

          {similarQuestions.length > 0 && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-2 text-amber-500 font-medium">
                <AlertTriangle className="w-5 h-5" />
                <span>Similar questions found!</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Before posting, please check if your question has already been answered:
              </p>
              <div className="space-y-2">
                {similarQuestions.map(q => (
                  <Link key={q.id} to={`/community/${q.id}`} target="_blank" className="flex items-center justify-between p-3 rounded-lg bg-background border border-border hover:border-primary transition-colors group">
                    <span className="font-medium text-sm truncate pr-4">{q.title}</span>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs text-muted-foreground">{q.answerCount} answers</span>
                      <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary" />
                    </div>
                  </Link>
                ))}
              </div>
            </motion.div>
          )}

          <Textarea
            id="q-body"
            label="Describe your question in detail"
            placeholder="Include all relevant details, what you've tried, error messages…"
            value={form.body}
            onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
            error={errors.body}
            className="min-h-[240px]"
          />

          {/* Tags */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium">Tags (up to 5)</label>
            <div className="flex gap-2">
              <input
                placeholder="mongodb, express, react…"
                value={form.tagInput}
                onChange={(e) => setForm((f) => ({ ...f, tagInput: e.target.value }))}
                onKeyDown={(e) => {
                  if (e.key === "Enter") { e.preventDefault(); addTag(); }
                  if (e.key === ",") { e.preventDefault(); addTag(); }
                }}
                className="flex-1 h-10 rounded-xl border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <Button type="button" variant="outline" onClick={addTag}>Add</Button>
            </div>
            {form.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {form.tags.map((tag) => (
                  <span key={tag} className="tag-pill">
                    {tag}
                    <button type="button" onClick={() => setForm((f) => ({ ...f, tags: f.tags.filter((t) => t !== tag) }))}>
                      <X className="w-3 h-3 ml-1 hover:text-destructive" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {createMutation.isError && (
            <p className="text-sm text-destructive">
              {(createMutation.error as any)?.response?.data?.error ?? "Failed to post question"}
            </p>
          )}

          <div className="flex gap-3">
            <Button type="submit" className="flex-1" isLoading={createMutation.isPending}>
              Post Question
            </Button>
            <Button type="button" variant="outline" onClick={() => navigate(-1)}>
              Cancel
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
