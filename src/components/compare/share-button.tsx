"use client";

import { useState } from "react";
import { Check, Link2, Share2, Trash2 } from "lucide-react";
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
import { Input } from "@/components/ui/input";

interface ShareButtonProps {
  comparisonId: string;
  existingShareUrl?: string | null;
}

export function ShareButton({
  comparisonId,
  existingShareUrl,
}: ShareButtonProps) {
  const [open, setOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState(existingShareUrl ?? "");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const createLink = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/comparisons/${comparisonId}/share`, {
        method: "POST",
      });
      if (!res.ok) {
        const err = await res.json();
        toast.error(err.error ?? "Failed to create share link");
        return;
      }
      const json = await res.json();
      setShareUrl(json.shareUrl);
      toast.success("Share link created");
    } catch {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const revokeLink = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/comparisons/${comparisonId}/share`, {
        method: "DELETE",
      });
      if (!res.ok) {
        toast.error("Failed to revoke link");
        return;
      }
      setShareUrl("");
      toast.success("Share link revoked");
    } finally {
      setLoading(false);
    }
  };

  const copy = async () => {
    if (!shareUrl) return;
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    toast.success("Link copied");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Share2 className="h-4 w-4" />
          Share
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Share comparison</DialogTitle>
          <DialogDescription>
            Anyone with the link can view this comparison in read-only mode.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          {shareUrl ? (
            <>
              <div className="flex gap-2">
                <Input readOnly value={shareUrl} className="text-xs" />
                <Button size="icon" variant="secondary" onClick={copy}>
                  {copied ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Link2 className="h-4 w-4" />
                  )}
                </Button>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="text-rose-400"
                onClick={revokeLink}
                disabled={loading}
              >
                <Trash2 className="h-4 w-4" />
                Revoke link
              </Button>
            </>
          ) : (
            <Button onClick={createLink} disabled={loading} className="w-full">
              {loading ? "Creating…" : "Generate public link"}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
