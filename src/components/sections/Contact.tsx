"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Send,
    Mail,
    User,
    MessageSquare,
    MapPin,
    Phone,
    CheckCircle2,
    XCircle,
    ArrowUpRight,
} from "lucide-react";

export function Contact() {
    const [formData, setFormData] = useState({ name: "", email: "", message: "" });
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState<null | "success" | "error">(null);
    const [errorMessage, setErrorMessage] = useState("");

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setStatus(null);
        setErrorMessage("");

        try {
            const res = await fetch("/api/send-mail", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            if (res.ok) {
                setStatus("success");
                setFormData({ name: "", email: "", message: "" });
            } else {
                const data = await res.json().catch(() => null);
                setErrorMessage(
                    data?.error ||
                        "Transmission Failure: Verify RESEND_API_KEY in Vercel settings."
                );
                setStatus("error");
            }
        } catch (err: unknown) {
            setErrorMessage(
                err instanceof Error
                    ? err.message
                    : "Transmission Failure: Network error."
            );
            setStatus("error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <section
            id="contact"
            className="relative py-24 sm:py-32 px-4 sm:px-8 lg:px-14 scroll-mt-20 chapter-reveal"
        >
            <div className="max-w-[1440px] mx-auto">
                <div className="space-y-4 mb-14">
                    <span className="eyebrow-rule">07 · Contact · Resend Powered</span>
                    <h2 className="font-headline text-4xl sm:text-6xl font-bold tracking-[-0.035em] leading-[0.98] text-foreground">
                        Start a Conversation.
                    </h2>
                    <p className="font-body text-base text-muted-foreground max-w-2xl leading-relaxed">
                        Open to roles in Supply Chain, Operations, Procurement, Analytics, Industrial Engineering, Lean Manufacturing, and Project &amp; Program Management — send a message straight to my inbox.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
                    {/* Direct Contact Endpoints */}
                    <div className="lg:col-span-5 space-y-5">
                        <div className="studio-panel rounded-[28px] p-6 sm:p-8 space-y-3.5">
                            <a
                                href="mailto:siddharthengineer08@gmail.com"
                                className="group flex items-center gap-4 p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] transition-colors"
                            >
                                <Mail size={18} className="text-[var(--primary)] shrink-0" />
                                <div className="flex-1 min-w-0">
                                    <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                                        Primary Email
                                    </div>
                                    <div className="font-mono text-xs text-foreground truncate mt-0.5">
                                        siddharthengineer08@gmail.com
                                    </div>
                                </div>
                                <ArrowUpRight
                                    size={16}
                                    className="text-muted-foreground group-hover:text-[var(--primary)] shrink-0"
                                />
                            </a>

                            <a
                                href="mailto:siddharthkaulagi08@gmail.com"
                                className="group flex items-center gap-4 p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--accent)] transition-colors"
                            >
                                <Mail size={18} className="text-[var(--accent)] shrink-0" />
                                <div className="flex-1 min-w-0">
                                    <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                                        Secondary SCM Email
                                    </div>
                                    <div className="font-mono text-xs text-foreground truncate mt-0.5">
                                        siddharthkaulagi08@gmail.com
                                    </div>
                                </div>
                                <ArrowUpRight
                                    size={16}
                                    className="text-muted-foreground group-hover:text-[var(--accent)] shrink-0"
                                />
                            </a>

                            <a
                                href="tel:+918050463960"
                                className="flex items-center gap-4 p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] transition-colors"
                            >
                                <Phone size={18} className="text-[var(--brass)] shrink-0" />
                                <div className="flex-1">
                                    <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                                        Direct Phone
                                    </div>
                                    <div className="font-mono text-xs text-foreground tabular-nums mt-0.5">
                                        +91 8050463960
                                    </div>
                                </div>
                            </a>

                            <div className="flex items-center gap-4 p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)]">
                                <MapPin size={18} className="text-[var(--accent)] shrink-0" />
                                <div>
                                    <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                                        Base Location
                                    </div>
                                    <div className="font-mono text-xs text-foreground mt-0.5">
                                        Bengaluru, Karnataka, India
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="studio-panel rounded-[24px] p-6 border-l-2 border-l-[var(--primary)]">
                            <p className="font-headline text-lg font-medium leading-snug text-foreground">
                                &ldquo;The best way to predict the future is to engineer it.&rdquo;
                            </p>
                        </div>
                    </div>

                    {/* Resend Contact Form */}
                    <div className="lg:col-span-7 studio-panel rounded-[28px] p-7 sm:p-10">
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                <div className="space-y-2">
                                    <label
                                        htmlFor="contact-name"
                                        className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground flex items-center gap-2"
                                    >
                                        <User size={12} /> Name
                                    </label>
                                    <input
                                        id="contact-name"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        required
                                        placeholder="Your name"
                                        className="w-full rounded-xl bg-[var(--surface)] border border-[var(--border)] px-4 py-3.5 font-body text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-[var(--primary)] outline-none transition-colors"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label
                                        htmlFor="contact-email"
                                        className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground flex items-center gap-2"
                                    >
                                        <Mail size={12} /> Email
                                    </label>
                                    <input
                                        id="contact-email"
                                        name="email"
                                        type="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        required
                                        placeholder="you@company.com"
                                        className="w-full rounded-xl bg-[var(--surface)] border border-[var(--border)] px-4 py-3.5 font-body text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-[var(--primary)] outline-none transition-colors"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label
                                    htmlFor="contact-message"
                                    className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground flex items-center gap-2"
                                >
                                    <MessageSquare size={12} /> Message
                                </label>
                                <textarea
                                    id="contact-message"
                                    name="message"
                                    rows={6}
                                    value={formData.message}
                                    onChange={handleChange}
                                    required
                                    placeholder="Share role, project, or collaboration details..."
                                    className="w-full rounded-xl bg-[var(--surface)] border border-[var(--border)] px-4 py-3.5 font-body text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-[var(--primary)] outline-none transition-colors resize-none"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-4 rounded-full bg-[var(--foreground)] text-[var(--background)] font-mono text-xs font-semibold uppercase tracking-[0.18em] hover:opacity-86 transition-opacity flex items-center justify-center gap-2.5 disabled:opacity-50 cursor-pointer"
                            >
                                {loading ? "Transmitting via Resend..." : "Send Message"}
                                <Send size={15} />
                            </button>

                            <AnimatePresence>
                                {status === "success" && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 6 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0 }}
                                        className="p-4 rounded-2xl bg-[var(--secondary)] text-[var(--secondary-foreground)] border border-[var(--primary)]/30 font-mono text-[11px] uppercase tracking-[0.14em] font-semibold flex items-center justify-center gap-2"
                                    >
                                        <CheckCircle2 size={15} />
                                        Message sent successfully via Resend
                                    </motion.div>
                                )}
                                {status === "error" && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 6 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0 }}
                                        className="p-4 rounded-2xl bg-red-500/10 text-red-700 dark:text-red-400 border border-red-500/30 font-mono text-[11px] tracking-[0.04em] font-semibold flex items-center justify-center gap-2 text-center"
                                    >
                                        <XCircle size={15} className="shrink-0" />
                                        <span>{errorMessage}</span>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </form>
                    </div>
                </div>
            </div>
        </section>
    );
}
