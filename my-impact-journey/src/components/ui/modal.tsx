"use client";
import { useEffect, useRef } from "react";

/** Native dialog: focus trap, Escape and background inertness come from the browser. */
export function Modal({ open, onClose, label, className = "", children }: { open: boolean; onClose: () => void; label: string; className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => { document.documentElement.style.overflow = ""; };
  }, [open]);
  return (
    <dialog ref={ref} aria-label={label} onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => e.target === e.currentTarget && onClose()} onKeyDown={(e) => e.stopPropagation()} className={`m-0 h-dvh max-h-none w-screen max-w-none text-navy backdrop:bg-navy/80 ${className}`}>
      {open && children}
    </dialog>
  );
}
