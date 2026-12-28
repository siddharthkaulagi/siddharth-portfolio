"use client";

import React, { useEffect, useRef } from "react";
import { X } from "lucide-react";

interface StudioDialogProps {
    open: boolean;
    onClose: () => void;
    titleId: string;
    eyebrow?: string;
    title: string;
    subtitle?: string;
    maxWidthClass?: string;
    children: React.ReactNode;
}

export function StudioDialog({
    open,
    onClose,
    titleId,
    eyebrow,
    title,
    subtitle,
    maxWidthClass = "max-w-4xl",
    children,
}: StudioDialogProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        if (open) {
            if (!dialog.open) {
                dialog.showModal();
            }
        } else if (dialog.open) {
            dialog.close();
        }
    }, [open]);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        const handleClose = () => {
            dialog.returnValue = "";
            onClose();
        };

        dialog.addEventListener("close", handleClose);

        // Light-dismiss fallback for browsers without native closedby support
        let cleanupFallback: (() => void) | undefined;
        if (!("closedBy" in HTMLDialogElement.prototype)) {
            let pressedOutside = false;
            const isOutside = (e: PointerEvent) => {
                const r = dialog.getBoundingClientRect();
                return (
                    e.clientX < r.left ||
                    e.clientX > r.right ||
                    e.clientY < r.top ||
                    e.clientY > r.bottom
                );
            };
            const onDown = (e: PointerEvent) => {
                pressedOutside = isOutside(e);
            };
            const onUp = (e: PointerEvent) => {
                if (pressedOutside && isOutside(e) && dialog.open) {
                    dialog.close();
                }
            };
            dialog.addEventListener("pointerdown", onDown);
            dialog.addEventListener("pointerup", onUp);
            cleanupFallback = () => {
                dialog.removeEventListener("pointerdown", onDown);
                dialog.removeEventListener("pointerup", onUp);
            };
        }

        return () => {
            dialog.removeEventListener("close", handleClose);
            cleanupFallback?.();
        };
    }, [onClose]);

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby={titleId}
            {...({ closedby: "any" } as React.DialogHTMLAttributes<HTMLDialogElement>)}
            className={`studio-dialog ${maxWidthClass}`}
        >
            {open && (
                <div
                    data-lenis-prevent
                    className="studio-panel w-full max-h-[88dvh] overflow-y-auto rounded-[28px] p-6 sm:p-8 text-foreground shadow-2xl border border-[var(--border-strong)]"
                >
                    <div className="flex items-start justify-between gap-4 pb-5 mb-6 border-b border-[var(--border)]">
                        <div className="min-w-0">
                            {eyebrow && (
                                <span className="eyebrow-rule mb-2.5">{eyebrow}</span>
                            )}
                            <h2
                                id={titleId}
                                className="font-headline text-2xl sm:text-3xl font-bold tracking-tight text-foreground"
                            >
                                {title}
                            </h2>
                            {subtitle && (
                                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground mt-1.5">
                                    {subtitle}
                                </p>
                            )}
                        </div>
                        <button
                            type="button"
                            onClick={() => dialogRef.current?.close()}
                            aria-label="Close dialog"
                            className="p-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-foreground hover:border-[var(--primary)] hover:text-[var(--primary)] transition-colors shrink-0 cursor-pointer"
                        >
                            <X size={18} />
                        </button>
                    </div>
                    {children}
                </div>
            )}
        </dialog>
    );
}
