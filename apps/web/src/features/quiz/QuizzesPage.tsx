import { useEffect, useState } from "react";
import { BrainCircuit, Loader2, Plus, ArrowRight } from "lucide-react";
import { api } from "@/lib/axios";
import { Button } from "@/components/ui";

interface Quiz {
  _id: string;
  title: string;
  description: string;
  questions: any[];
}

export function QuizzesPage() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/quizzes")
      .then((res) => {
        setQuizzes(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load quizzes", err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-indigo-500/10 rounded-xl">
            <BrainCircuit className="h-8 w-8 text-indigo-500" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Quizzes</h1>
            <p className="text-muted-foreground mt-1">
              Test your knowledge with AI-generated quizzes
            </p>
          </div>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Generate New
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {quizzes.map((quiz) => (
          <div key={quiz._id} className="bg-card rounded-2xl border border-border p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col">
            <h3 className="font-bold text-xl mb-2">{quiz.title}</h3>
            <p className="text-muted-foreground text-sm flex-1">{quiz.description}</p>
            <div className="mt-6 flex items-center justify-between">
              <span className="text-sm font-medium bg-muted px-3 py-1 rounded-full">
                {quiz.questions.length} questions
              </span>
              <Button variant="ghost" size="sm" className="gap-2">
                Start <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
        {quizzes.length === 0 && (
          <div className="col-span-full p-12 text-center text-muted-foreground border-2 border-dashed border-border rounded-2xl">
            No quizzes available yet. Generate one to get started!
          </div>
        )}
      </div>
    </div>
  );
}
