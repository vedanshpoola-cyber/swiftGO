"use client";

import { useRef, useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface CrudModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: "sm" | "md" | "lg";
}

export function CrudModal({ open, onClose, title, children, size = "md" }: CrudModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (open) dialogRef.current?.showModal();
    else dialogRef.current?.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={e => { if (e.target === dialogRef.current) onClose(); }}
      className={cn(
        "m-auto rounded-[28px] border border-white/10 bg-[#19191f] p-6 text-foreground shadow-[0_32px_96px_rgba(0,0,0,0.6)] backdrop-blur-2xl",
        "backdrop:bg-black/60 backdrop:backdrop-blur-sm",
        size === "sm" && "w-full max-w-sm",
        size === "md" && "w-full max-w-lg",
        size === "lg" && "w-full max-w-2xl",
        "open:flex open:flex-col open:gap-5"
      )}
    >
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-black">{title}</h2>
        <button onClick={onClose} className="grid size-8 place-items-center rounded-[12px] border border-white/10 bg-white/[0.05] text-muted hover:text-foreground">
          <X className="size-4" />
        </button>
      </div>
      {children}
    </dialog>
  );
}

interface FieldProps { label: string; error?: string; children: React.ReactNode }

export function Field({ label, error, children }: FieldProps) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-bold text-muted">{label}</span>
      {children}
      {error && <span className="text-xs text-red-400">{error}</span>}
    </label>
  );
}

export function AdminInput({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-11 rounded-[16px] border border-white/10 bg-white/[0.055] px-4 text-sm text-foreground outline-none placeholder:text-muted focus:border-accent/50 focus:ring-1 focus:ring-accent/30",
        className
      )}
      {...props}
    />
  );
}

export function AdminSelect({ className, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "h-11 rounded-[16px] border border-white/10 bg-[#1c1c24] px-4 text-sm text-foreground outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/30",
        className
      )}
      {...props}
    />
  );
}

export function AdminTextarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "min-h-[80px] resize-none rounded-[16px] border border-white/10 bg-white/[0.055] px-4 py-3 text-sm text-foreground outline-none placeholder:text-muted focus:border-accent/50 focus:ring-1 focus:ring-accent/30",
        className
      )}
      {...props}
    />
  );
}
