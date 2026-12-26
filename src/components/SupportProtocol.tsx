"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Heart, Sparkles } from "lucide-react";
import Image from "next/image";
import { StudioDialog } from "@/components/ui/StudioDialog";

export function SupportProtocol() {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <motion.button
                type="button"
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.94 }}
                onClick={() => setIsOpen(true)}
                aria-label="Open mental support protocol"
                className="fixed bottom-6 right-6 z-[80] w-12 h-12 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] border border-white/25 shadow-[0_10px_30px_-8px_color-mix(in_srgb,var(--primary)_70%,transparent)] backdrop-blur-xl flex items-center justify-center group cursor-pointer"
            >
                <Heart size={19} className="group-hover:fill-current transition-all" />
            </motion.button>

            <StudioDialog
                open={isOpen}
                onClose={() => setIsOpen(false)}
                titleId="support-dialog-title"
                eyebrow="Mental Support Protocol"
                title="Take a deep breath, Siddharth."
                maxWidthClass="max-w-xl"
            >
                <div className="space-y-5">
                    <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden border border-[var(--border)] bg-black">
                        <Image
                            src="/comfort.png"
                            alt="Comfort illustration"
                            fill
                            sizes="(max-width: 768px) 100vw, 576px"
                            quality={95}
                            className="object-cover"
                        />
                    </div>
                    <p className="font-body text-base text-muted-foreground leading-relaxed italic flex items-start gap-2.5">
                        <Sparkles size={18} className="text-[var(--primary)] shrink-0 mt-1" />
                        <span>
                            &ldquo;Sometimes the system needs to reset. It&apos;s not a bug, it&apos;s a feature. Keep your spirits up as you optimize the world.&rdquo;
                        </span>
                    </p>
                    <div className="pt-4 border-t border-[var(--border)] flex items-center justify-between">
                        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--primary)] font-semibold">
                            Happiness Level: Optimal
                        </span>
                        <button
                            type="button"
                            onClick={() => setIsOpen(false)}
                            className="px-4 py-2 rounded-xl bg-[var(--primary)] text-[var(--primary-foreground)] font-mono text-[11px] font-semibold uppercase tracking-[0.14em] cursor-pointer"
                        >
                            I&apos;m Refueled
                        </button>
                    </div>
                </div>
            </StudioDialog>
        </>
    );
}
