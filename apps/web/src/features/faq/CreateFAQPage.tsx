import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { ArrowLeft, X } from "lucide-react";
import api from "@/lib/axios";
import { Button, Input, Textarea, Select } from "@/components/ui/index";
import type { CategoryDTO } from "@yaksha/shared";

export function CreateFAQPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "",
    body: "",
    categoryId: "",
    tagInput: "",
    tags: [] as string[],
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { data: categories } = useQuery<CategoryDTO[]>({
    queryKey: ["categories"],
    queryFn: () => api.get("/faqs/categories").then((r) => r.data),
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => api.post("/faqs", data),
    onSuccess: (res) => navigate(`/faqs/${res.data._id}`),
  });

  const addTag = () => {
    const tag = form.tagInput.trim().toLowerCase();
    if (tag && !form.tags.includes(tag) && form.tags.length < 10) {
      setForm((f) => ({ ...f, tags: [...f.tags, tag], tagInput: "" }));
    }
  };

  const removeTag = (tag: string) => {
    setForm((f) => ({ ...f, tags: f.tags.filter((t) => t !== tag) }));
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (form.title.length < 10) e.title = "Title must be at least 10 characters";
    if (form.body.length < 20) e.body = "Body must be at least 20 characters";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    createMutation.mutate({
      title: form.title,
      body: form.body,
      categoryId: form.categoryId || undefined,
      tags: form.tags,
    });
  };

  const categoryOptions = [
    { value: "", label: "No category" },
    ...(categories?.map((c) => ({ value: c.id, label: c.name })) ?? []),
  ];

  return (
    <div className="max-w-2xl mx-auto p-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        <h1 className="text-2xl font-bold mb-6">Create FAQ</h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Input
            id="faq-title"
            label="Question / Title"
            placeholder="What is Yaksha AI?"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            error={errors.title}
            required
          />

          <Textarea
            id="faq-body"
            label="Answer (Markdown supported)"
            placeholder="Provide a clear, detailed answer..."
            value={form.body}
            onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
            error={errors.body}
            className="min-h-[240px] font-mono text-sm"
            required
          />

          <Select
            id="faq-category"
            label="Category"
            options={categoryOptions}
            value={form.categoryId}
            onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
          />

          {/* Tags */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium">Tags</label>
            <div className="flex gap-2">
              <input
                placeholder="Add a tag…"
                value={form.tagInput}
                onChange={(e) => setForm((f) => ({ ...f, tagInput: e.target.value }))}
                onKeyDown={(e) => {
                  if (e.key === "Enter") { e.preventDefault(); addTag(); }
                  if (e.key === ",") { e.preventDefault(); addTag(); }
                }}
                className="flex-1 h-10 rounded-xl border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <Button type="button" variant="outline" onClick={addTag}>
                Add
              </Button>
            </div>
            {form.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {form.tags.map((tag) => (
                  <span key={tag} className="tag-pill">
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      className="ml-1 hover:text-destructive"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {createMutation.isError && (
            <p className="text-sm text-destructive">
              {(createMutation.error as any)?.response?.data?.error ?? "Failed to create FAQ"}
            </p>
          )}

          <div className="flex gap-3 pt-2">
            <Button
              type="submit"
              className="flex-1"
              isLoading={createMutation.isPending}
            >
              Publish FAQ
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
