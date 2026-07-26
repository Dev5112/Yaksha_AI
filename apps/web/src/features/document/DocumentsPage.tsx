import { useEffect, useState } from "react";
import { FileText, Loader2, Upload, Trash2 } from "lucide-react";
import { api } from "@/lib/axios";
import { Button } from "@/components/ui";

interface Document {
  _id: string;
  title: string;
  metadata?: any;
  createdAt: string;
}

export function DocumentsPage() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = () => {
    api.get("/chatbot/documents")
      .then((res) => {
        setDocuments(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load documents", err);
        setLoading(false);
      });
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this document?")) return;
    try {
      await api.delete(`/chatbot/documents/${id}`);
      fetchDocuments();
    } catch (error) {
      console.error("Delete failed", error);
    }
  };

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
          <div className="p-3 bg-rose-500/10 rounded-xl">
            <FileText className="h-8 w-8 text-rose-500" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Knowledge Documents</h1>
            <p className="text-muted-foreground mt-1">
              Upload documents to train the AI
            </p>
          </div>
        </div>
        <Button className="gap-2">
          <Upload className="h-4 w-4" />
          Upload Document
        </Button>
      </div>

      <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm">
        <div className="p-4 border-b border-border bg-muted/30 grid grid-cols-[1fr_200px_100px] items-center text-sm font-semibold text-muted-foreground">
          <div>Document Title</div>
          <div>Uploaded</div>
          <div className="text-right">Actions</div>
        </div>
        <div className="divide-y divide-border">
          {documents.map((doc) => (
            <div key={doc._id} className="p-4 grid grid-cols-[1fr_200px_100px] items-center hover:bg-muted/30 transition-colors">
              <div className="font-semibold flex items-center gap-3">
                <FileText className="h-5 w-5 text-muted-foreground" />
                {doc.title}
              </div>
              <div className="text-sm text-muted-foreground">
                {new Date(doc.createdAt).toLocaleDateString()}
              </div>
              <div className="text-right">
                <Button variant="ghost" size="sm" onClick={() => handleDelete(doc._id)} className="text-destructive hover:text-destructive hover:bg-destructive/10">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
          {documents.length === 0 && (
            <div className="p-12 text-center text-muted-foreground">
              No documents uploaded yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
