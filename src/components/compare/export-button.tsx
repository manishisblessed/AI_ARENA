"use client";

import { useState } from "react";
import { Download, FileText, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import Link from "next/link";

interface ExportButtonProps {
  comparisonId: string;
  canExport: boolean;
}

const FORMATS = [
  { id: "markdown" as const, label: "Markdown", ext: ".md" },
  { id: "pdf" as const, label: "PDF", ext: ".pdf" },
  { id: "docx" as const, label: "Word", ext: ".docx" },
];

export function ExportButton({ comparisonId, canExport }: ExportButtonProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState<string | null>(null);

  const download = async (format: "markdown" | "pdf" | "docx") => {
    setLoading(format);
    try {
      const res = await fetch(`/api/comparisons/${comparisonId}/export`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ format, async: false }),
      });

      if (!res.ok) {
        const err = await res.json();
        toast.error(err.error ?? "Export failed");
        if (err.upgradeRequired) {
          toast.info("Upgrade to Pro for exports");
        }
        return;
      }

      const blob = await res.blob();
      const disposition = res.headers.get("Content-Disposition");
      const match = disposition?.match(/filename="(.+)"/);
      const filename =
        match?.[1] ?? `comparison.${format === "markdown" ? "md" : format}`;

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);

      toast.success("Export downloaded");
      setOpen(false);
    } catch {
      toast.error("Export failed");
    } finally {
      setLoading(null);
    }
  };

  if (!canExport) {
    return (
      <Button variant="outline" size="sm" asChild>
        <Link href="/billing">
          <Download className="h-4 w-4" />
          Export (Pro)
        </Link>
      </Button>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Download className="h-4 w-4" />
          Export
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Export comparison</DialogTitle>
          <DialogDescription>
            Download prompt, all responses, winner, and metrics.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-2">
          {FORMATS.map((f) => (
            <Button
              key={f.id}
              variant="secondary"
              className="justify-start"
              onClick={() => download(f.id)}
              disabled={!!loading}
            >
              {loading === f.id ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <FileText className="h-4 w-4" />
              )}
              {f.label} ({f.ext})
            </Button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
