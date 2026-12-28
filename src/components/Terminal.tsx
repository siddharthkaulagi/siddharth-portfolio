"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Minus, Terminal as TerminalIcon, Maximize2, Minimize2 } from "lucide-react";
import { experiences, certificateLinks } from "@/lib/portfolio-data";

interface HistoryItem {
    command: string;
    output: React.ReactNode;
    timestamp: string;
}

export const ONE_PIECE_QUOTES = [
    {
        text: "If you don’t take risks, you can’t create a future!",
        author: "Monkey D. Luffy",
        color: "text-[#FFA657]",
    },
    {
        text: "As long as I’m still alive, I have infinite chances.",
        author: "Monkey D. Luffy",
        color: "text-[#7EE787]",
    },
    {
        text: "People can say whatever they want about me, but I’ve never done a single thing in my life that I regret.",
        author: "Roronoa Zoro",
        color: "text-white",
    },
    {
        text: "No matter how hard or impossible it is, never lose sight of your goal!",
        author: "Monkey D. Luffy",
        color: "text-[#79C0FF]",
    },
    {
        text: "I am truly glad to be alive!",
        author: "Brook",
        color: "text-[#D2A8FF]",
    },
    {
        text: "Everyone has things that they can do and things that they can’t.",
        author: "Sanji",
        color: "text-[#F2CC60]",
    },
    {
        text: "What you do is your choice, but there’s no right or wrong in who you are.",
        author: "Franky",
        color: "text-white",
    },
    {
        text: "I guess, as long as I have life, all I can do is fight with all my might!",
        author: "Subaru Natsuki, Re:Zero",
        color: "text-[#FFA657]",
    },
    {
        text: "The important thing is not how long you live. It’s what you accomplish with your life!",
        author: "Grovyle, Pokémon",
        color: "text-white",
    },
    {
        text: "It’s not about if I can. I’m doing this because I want to.",
        author: "Monkey D. Luffy",
        color: "text-[#7EE787]",
    },
    {
        text: "When you give up, that’s when the game ends!",
        author: "Mitsuyoshi Anzai, Slam Dunk",
        color: "text-[#79C0FF]",
    },
    {
        text: "I’ve set myself to become the King of the Pirates… and if I die trying… then at least I tried!",
        author: "Monkey D. Luffy",
        color: "text-[#D2A8FF]",
    },
    {
        text: "If I die here, then I’m a man that could only make it this far.",
        author: "Roronoa Zoro",
        color: "text-white",
    },
    {
        text: "It’s okay to cry. There’s no shame in crying.",
        author: "Akagami no Shanks",
        color: "text-[#F2CC60]",
    },
    {
        text: "I’m not interested in living a thousand years. I just need to live today.",
        author: "Portgas D. Ace",
        color: "text-[#FFA657]",
    },
    {
        text: "If you never listen to anyone, you can't give proper advice!",
        author: "Monk Momoaki, The Boy and the Beast",
        color: "text-[#7EE787]",
    },
    {
        text: "I'm going to be the world's greatest swordsman! All I have left is my destiny... my name may be infamous, but it's going to shake the world!",
        author: "Roronoa Zoro",
        color: "text-white",
    },
];

export const JOURNEY_VIGNETTES = [
    {
        image: "/comfort.png",
        title: "Phase 1: The Standard Rejection",
        subtitle: "Unfortunately, we regret to inform you...",
        message:
            "Even Gear 5 Luffy needs a pat when the 100th 'No' hits the inbox. It's not a bug, it's just a temporary system stall. I am currently in this phase of optimization.",
        status: "REJECTION_COUNT: 100+",
        color: "text-[#79C0FF]",
    },
    {
        image: "/hustle.png",
        title: "Phase 2: The Gritty Rebound",
        subtitle: "I got up again. Round 2. Tactical optimization.",
        message:
            "Recruiter: 'You're too industrial.' Me: 'That's because I'm built for scale.' Resilience is my primary kernel version.",
        status: "HUSTLE_MODE: OVERDRIVE",
        color: "text-white",
    },
    {
        image: "/optimize.png",
        title: "Phase 3: Peak Performance",
        subtitle: "Applying for jobs vs. Building the future.",
        message:
            "Recruiter: 'We'll keep your profile on file.' Me: 'Great, I already indexed your database.' Just kidding, I'm just over-featured.",
        status: "EFFICIENCY: 99.9%",
        color: "text-[#D2A8FF]",
    },
];

const COMMANDS_CONFIG = [
    { cmd: "about", desc: "know more about me", cmdColor: "text-[#7EE787]", descColor: "text-[#E6EDF3]/80" },
    { cmd: "skills", desc: "view my capabilities", cmdColor: "text-[#D2A8FF]", descColor: "text-[#E6EDF3]/80" },
    { cmd: "experience", desc: "learning & simulations", cmdColor: "text-[#D2A8FF]", descColor: "text-[#E6EDF3]/80" },
    { cmd: "certificates", desc: "verified credentials", cmdColor: "text-[#F2CC60]", descColor: "text-[#E6EDF3]/80" },
    { cmd: "projects", desc: "explore my work", cmdColor: "text-[#79C0FF]", descColor: "text-[#E6EDF3]/80" },
    { cmd: "simulate", desc: "open Solar, CAD & SCM labs", cmdColor: "text-[#79C0FF]", descColor: "text-[#E6EDF3]/80" },
    { cmd: "hustle", desc: "my sarcastic career journey", cmdColor: "text-[#FFA657]", descColor: "text-[#E6EDF3]/80" },
    { cmd: "contact", desc: "get in touch", cmdColor: "text-[#56D4DD]", descColor: "text-[#E6EDF3]/80" },
    { cmd: "github", desc: "open my GitHub", cmdColor: "text-[#56D4DD]", descColor: "text-[#E6EDF3]/80" },
    { cmd: "linkedin", desc: "view my profile", cmdColor: "text-[#56D4DD]", descColor: "text-[#E6EDF3]/80" },
    { cmd: "whyme", desc: "my unique edge", cmdColor: "text-[#7EE787]", descColor: "text-[#E6EDF3]/80" },
    { cmd: "goal", desc: "future vision", cmdColor: "text-[#7EE787]", descColor: "text-[#E6EDF3]/80" },
    { cmd: "motivate", desc: "what inspires me", cmdColor: "text-[#FFA657]", descColor: "text-[#E6EDF3]/80" },
    { cmd: "clear", desc: "reset terminal", cmdColor: "text-[#FF7B72]", descColor: "text-[#E6EDF3]/75" },
    { cmd: "exit", desc: "close terminal", cmdColor: "text-[#FF7B72]", descColor: "text-[#E6EDF3]/75" },
];

function HelpScreen({ executeCommand }: { executeCommand: (cmd: string) => void }) {
    return (
        <div className="space-y-6 pt-2">
            <p className="text-[#7EE787] font-bold text-lg">System Identity: Active // SID_OS v9.0</p>
            <div className="space-y-4">
                <p className="text-[#F2CC60] font-bold text-sm uppercase tracking-[0.2em] border-b border-[#30363D] pb-2">
                    Available commands:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-3 pl-2">
                    {COMMANDS_CONFIG.map((conf) => (
                        <CommandLink
                            key={conf.cmd}
                            cmd={conf.cmd}
                            desc={conf.desc}
                            cmdColor={conf.cmdColor}
                            descColor={conf.descColor}
                            onClick={() => executeCommand(conf.cmd)}
                        />
                    ))}
                </div>
            </div>
            <p className="text-xs text-white/50 italic mt-6 border-t border-white/10 pt-4">
                Tip: Click a command above or type it below.
            </p>
        </div>
    );
}

export function Terminal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
    const [input, setInput] = useState("");
    const [history, setHistory] = useState<HistoryItem[]>([]);
    const [commandHistory, setCommandHistory] = useState<string[]>([]);
    const [historyPointer, setHistoryPointer] = useState(-1);
    const [isMaximized, setIsMaximized] = useState(false);
    const [isMinimized, setIsMinimized] = useState(false);
    const terminalEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const lastQuoteIndex = useRef<number>(-1);
    const journeyPointer = useRef<number>(0);

    const executeCommand = useCallback(
        (cmdText: string) => {
            const cmd = cmdText.toLowerCase().trim();
            if (!cmd) return;

            if (cmd === "clear") {
                setHistory([
                    {
                        command: "initializing...",
                        output: <HelpScreen executeCommand={(c: string) => executeCommand(c)} />,
                        timestamp: new Date().toLocaleTimeString(),
                    },
                ]);
                return;
            }

            if (cmd === "exit") {
                onClose();
                return;
            }

            if (cmd === "simulate" || cmd === "iot") {
                onClose();
                document.getElementById("simulations")?.scrollIntoView({ behavior: "smooth" });
                return;
            }

            if (cmd === "github") {
                window.open("https://github.com/siddharthkaulagi", "_blank");
                setHistory((prev) => [
                    ...prev,
                    {
                        command: cmdText,
                        output: <p className="text-white">Opening GitHub profile...</p>,
                        timestamp: new Date().toLocaleTimeString(),
                    },
                ]);
                return;
            }

            if (cmd === "certificates" || cmd.startsWith("certificates ")) {
                const slug = cmd === "certificates" ? "" : cmd.slice(13).trim();
                if (slug) {
                    const entry = certificateLinks[slug];
                    if (entry) {
                        window.open(entry.url, "_blank");
                        setHistory((prev) => [
                            ...prev,
                            {
                                command: cmdText,
                                output: (
                                    <p className="text-white">
                                        Opening credential: {entry.label}...
                                    </p>
                                ),
                                timestamp: new Date().toLocaleTimeString(),
                            },
                        ]);
                    } else {
                        setHistory((prev) => [
                            ...prev,
                            {
                                command: cmdText,
                                output: (
                                    <p className="text-[#FFA657]">
                                        Unknown slug. Type &apos;certificates&apos; to see available names (e.g. certificates ge).
                                    </p>
                                ),
                                timestamp: new Date().toLocaleTimeString(),
                            },
                        ]);
                    }
                    return;
                }
            }

            const responses: Record<string, string | React.ReactNode> = {
                help: <HelpScreen executeCommand={(c: string) => executeCommand(c)} />,
                about:
                    "I'm Siddharth R Kaulagi, a 2026 B.E. Industrial Engineering & Management graduate from BMSCE Bengaluru (CGPA: 8.18) focused on building data-driven supply chain systems, inventory optimization models, and AI-assisted platforms.",
                skills: (
                    <div className="space-y-4 py-2">
                        <p className="text-[#D2A8FF] font-bold text-base uppercase tracking-wider">
                            CORE CAPABILITIES
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                            <div>
                                <p className="text-[#79C0FF] font-bold mb-1">Supply Chain &amp; Operations</p>
                                <ul className="space-y-1 text-[#C9D1D9]">
                                    <li>- Demand &amp; Supply Planning</li>
                                    <li>- Inventory Optimization (ABC/XYZ/FSN)</li>
                                    <li>- Procurement &amp; Vendor Coordination</li>
                                    <li>- Lean Manufacturing (5S, Kaizen, Six Sigma)</li>
                                </ul>
                            </div>
                            <div>
                                <p className="text-[#79C0FF] font-bold mb-1">Analytics, ERP &amp; AI Stack</p>
                                <ul className="space-y-1 text-[#C9D1D9]">
                                    <li>- Advanced Excel (10-Module Simulators)</li>
                                    <li>- Power BI &amp; Custom DAX Measures</li>
                                    <li>- SAP S/4HANA SC, SAP MM, SolidWorks</li>
                                    <li>- Python, FastAPI, LangChain, Claude &amp; Gemini</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                ),
                experience: (
                    <div className="space-y-4 py-2">
                        <p className="text-[#D2A8FF] font-bold text-base uppercase tracking-wider">
                            Field Deployment Log
                        </p>
                        <div className="space-y-3 border-l-2 border-[#D2A8FF]/50 pl-4">
                            {experiences.map((exp) => (
                                <div key={exp.id}>
                                    <p className="text-[#F2CC60] font-bold">
                                        {exp.role} — {exp.organization}
                                    </p>
                                    <p className="text-white/60 text-xs uppercase tracking-widest">
                                        {exp.period} · {exp.type}
                                    </p>
                                    <p className="text-white/85 mt-1 text-sm">{exp.focus}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                ),
                certificates: (
                    <div className="space-y-3 py-2">
                        <p className="text-[#D2A8FF] font-bold text-base uppercase tracking-wider">
                            Verified Credentials
                        </p>
                        <ul className="space-y-2 text-sm">
                            {Object.entries(certificateLinks).map(([slug, { label }]) => (
                                <li key={slug} className="flex flex-wrap items-baseline gap-x-2">
                                    <span className="text-[#56D4DD] font-bold">{label}</span>
                                    <button
                                        type="button"
                                        onClick={() => executeCommand(`certificates ${slug}`)}
                                        className="text-[#A1A1AA] font-bold hover:underline text-left cursor-pointer"
                                    >
                                        [open: certificates {slug}]
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                ),
                projects: (
                    <div className="space-y-2 font-mono text-sm">
                        <p>
                            <span className="text-[#7EE787] font-bold">01. SC Analytics System</span> — 10-Module Excel planning &amp; what-if simulator (8 nodes, 320+ orders)
                        </p>
                        <p>
                            <span className="text-[#D2A8FF] font-bold">02. URIP Platform</span> — ML Demand Forecasting, ABC/XYZ/FSN &amp; GIS Store Layout
                        </p>
                        <p>
                            <span className="text-[#79C0FF] font-bold">03. Power BI Inventory Suite</span> — 8-node DAX performance &amp; warehouse utilization
                        </p>
                        <p>
                            <span className="text-[#FFA657] font-bold">04. IoT Solar Tracker</span> — Arduino Uno + LDR + MPPT + ESP8266 Blynk Ag-Tech (+35% efficiency)
                        </p>
                        <p>
                            <span className="text-[#56D4DD] font-bold">05. 3D Knuckle Joint</span> — SolidWorks CAD &amp; PLA Additive Manufacturing
                        </p>
                    </div>
                ),
                contact: (
                    <div className="space-y-1.5 text-sm">
                        <p>
                            <span className="text-[#56D4DD] font-bold">Primary Email:</span> siddharthengineer08@gmail.com
                        </p>
                        <p>
                            <span className="text-[#56D4DD] font-bold">Secondary Email:</span> siddharthkaulagi08@gmail.com
                        </p>
                        <p>
                            <span className="text-[#56D4DD] font-bold">Location:</span> Bengaluru, Karnataka, India
                        </p>
                        <p>
                            <span className="text-[#56D4DD] font-bold">Mobile:</span> +91 8050463960
                        </p>
                    </div>
                ),
                whyme:
                    "I don’t just analyze data—I focus on improving real-world systems. My background in Industrial Engineering helps me understand operations deeply and solve inefficiencies with practical, scalable solutions.",
                goal:
                    "To architect autonomous supply chain ecosystems that minimize waste and maximize throughput using AI-driven orchestration.",
                linkedin: (
                    <a
                        href="https://www.linkedin.com/in/siddharth-kaulagi-041ba4220/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-white underline underline-offset-4 hover:text-[#56D4DD] font-bold"
                    >
                        &gt; VIEW_LINKEDIN_PROFILE
                    </a>
                ),
                motivate: (() => {
                    let nextIdx;
                    do {
                        nextIdx = Math.floor(Math.random() * ONE_PIECE_QUOTES.length);
                    } while (nextIdx === lastQuoteIndex.current && ONE_PIECE_QUOTES.length > 1);

                    lastQuoteIndex.current = nextIdx;
                    const randomQuote = ONE_PIECE_QUOTES[nextIdx];

                    return (
                        <div className="py-3 border-y border-white/10 my-2">
                            <p className={`${randomQuote.color} font-black italic text-lg leading-relaxed mb-2`}>
                                &ldquo;{randomQuote.text}&rdquo;
                            </p>
                            <p className="text-white/60 uppercase tracking-widest text-xs font-bold">
                                — {randomQuote.author}
                            </p>
                        </div>
                    );
                })(),
                hustle: (() => {
                    const v = JOURNEY_VIGNETTES[journeyPointer.current];
                    journeyPointer.current = (journeyPointer.current + 1) % JOURNEY_VIGNETTES.length;

                    return (
                        <div className="space-y-4 py-3">
                            <p className={`${v.color} font-black uppercase tracking-widest text-xs`}>
                                JOURNEY_LOG: {v.title}
                            </p>
                            <div className="relative w-full max-w-sm rounded-2xl overflow-hidden border border-white/15 shadow-xl">
                                <img src={v.image} alt={v.title} className="w-full h-auto" />
                            </div>
                            <p className="text-white/90 text-sm leading-relaxed max-w-md">{v.message}</p>
                            <p className="text-white/50 italic text-xs">
                                STATUS: {v.status} (Type &apos;hustle&apos; again for the next phase)
                            </p>
                        </div>
                    );
                })(),
            };

            const output =
                responses[cmd] || `Command not found: ${cmd}. Type 'help' for assistance.`;

            setHistory((prev) => [
                ...prev,
                {
                    command: cmdText,
                    output,
                    timestamp: new Date().toLocaleTimeString(),
                },
            ]);

            setCommandHistory((prev) => [cmdText, ...prev]);
            setHistoryPointer(-1);
            setInput("");
        },
        [onClose]
    );

    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = "hidden";
            setTimeout(() => inputRef.current?.focus(), 100);
            if (history.length === 0) {
                setHistory([
                    {
                        command: "initializing...",
                        output: <HelpScreen executeCommand={(cmd) => executeCommand(cmd)} />,
                        timestamp: new Date().toLocaleTimeString(),
                    },
                ]);
            }
        } else {
            document.body.style.overflow = "auto";
        }
        return () => {
            document.body.style.overflow = "auto";
        };
    }, [isOpen, executeCommand, history.length]);

    useEffect(() => {
        terminalEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [history]);

    const handleCommandSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim()) return;
        executeCommand(input);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "ArrowUp") {
            e.preventDefault();
            if (historyPointer < commandHistory.length - 1) {
                const nextIdx = historyPointer + 1;
                setHistoryPointer(nextIdx);
                setInput(commandHistory[nextIdx]);
            }
        } else if (e.key === "ArrowDown") {
            e.preventDefault();
            if (historyPointer > -1) {
                const nextIdx = historyPointer - 1;
                setHistoryPointer(nextIdx);
                setInput(nextIdx === -1 ? "" : commandHistory[nextIdx]);
            }
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div
                    className={`fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-10 pointer-events-none ${
                        isMaximized ? "p-0" : ""
                    }`}
                >
                    <motion.div
                        initial={{ opacity: 0, scale: 0.92, y: 15 }}
                        animate={{
                            opacity: 1,
                            scale: 1,
                            y: 0,
                            height: isMinimized ? "52px" : isMaximized ? "100vh" : "600px",
                            width: isMaximized ? "100vw" : "100%",
                            maxWidth: isMaximized ? "100vw" : "980px",
                        }}
                        exit={{ opacity: 0, scale: 0.92, y: 15 }}
                        className={`bg-[#0D1117] rounded-3xl border border-[#30363D] shadow-2xl overflow-hidden flex flex-col pointer-events-auto relative ${
                            isMaximized ? "rounded-none border-none" : ""
                        }`}
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between px-5 py-3.5 bg-[#161B22] border-b border-white/10 select-none">
                            <div className="flex items-center gap-2.5">
                                <TerminalIcon size={15} className="text-[#7EE787]" />
                                <span className="text-[10px] uppercase tracking-widest font-mono font-bold bg-[#1F6FEB]/20 text-[#79C0FF] border border-[#1F6FEB]/40 px-3 py-1 rounded-full">
                                    SID_OS [CMD-Terminal]
                                </span>
                            </div>
                            <div className="flex items-center gap-2.5">
                                <button
                                    type="button"
                                    onClick={() => setIsMinimized(!isMinimized)}
                                    title="Minimize"
                                    className="w-4 h-4 rounded-full bg-[#21262D] hover:bg-[#30363D] border border-white/10 flex items-center justify-center cursor-pointer"
                                >
                                    <Minus size={10} className="text-[#F2CC60]" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsMaximized(!isMaximized);
                                        setIsMinimized(false);
                                    }}
                                    title="Maximize"
                                    className="w-4 h-4 rounded-full bg-[#21262D] hover:bg-[#30363D] border border-white/10 flex items-center justify-center cursor-pointer"
                                >
                                    {isMaximized ? (
                                        <Minimize2 size={10} className="text-[#7EE787]" />
                                    ) : (
                                        <Maximize2 size={10} className="text-[#7EE787]" />
                                    )}
                                </button>
                                <button
                                    type="button"
                                    onClick={onClose}
                                    title="Close"
                                    className="w-4 h-4 rounded-full bg-[#FF7B72]/25 hover:bg-[#FF7B72]/40 flex items-center justify-center cursor-pointer"
                                >
                                    <X size={10} className="text-[#FF7B72]" />
                                </button>
                            </div>
                        </div>

                        {!isMinimized && (
                            <div
                                data-lenis-prevent
                                className="flex-1 overflow-y-auto p-6 md:p-8 font-mono text-xs sm:text-sm leading-relaxed"
                                onClick={() => inputRef.current?.focus()}
                            >
                                <div className="space-y-6">
                                    {history.map((item, idx) => (
                                        <div key={idx} className="space-y-3">
                                            <div className="flex items-center gap-2.5">
                                                <span className="text-[#7EE787] font-bold">
                                                    siddharth@portfolio
                                                </span>
                                                <span className="text-white">:</span>
                                                <span className="text-[#D2A8FF] font-bold">~</span>
                                                <span className="text-[#79C0FF]">$</span>
                                                <span className="text-white font-semibold">
                                                    {item.command}
                                                </span>
                                            </div>
                                            <div className="text-[#E6EDF3] pl-5 py-1 border-l-2 border-[#30363D] ml-2">
                                                {item.output}
                                            </div>
                                        </div>
                                    ))}
                                    <div ref={terminalEndRef} />
                                </div>

                                <form
                                    onSubmit={handleCommandSubmit}
                                    className="flex items-center gap-2.5 mt-6 pb-6"
                                >
                                    <span className="text-[#7EE787] font-bold shrink-0">
                                        siddharth@portfolio
                                    </span>
                                    <span className="text-white shrink-0">:</span>
                                    <span className="text-[#D2A8FF] font-bold shrink-0">~</span>
                                    <span className="text-[#79C0FF] shrink-0">$</span>
                                    <input
                                        ref={inputRef}
                                        type="text"
                                        value={input}
                                        onChange={(e) => setInput(e.target.value)}
                                        onKeyDown={handleKeyDown}
                                        placeholder="Type help, projects, simulate, hustle, motivate..."
                                        autoFocus
                                        className="flex-1 bg-transparent border-none outline-none text-white font-mono caret-[#56D4DD]"
                                        spellCheck="false"
                                        autoComplete="off"
                                    />
                                </form>
                            </div>
                        )}
                    </motion.div>

                    <div
                        className="absolute inset-0 z-[-1] pointer-events-auto bg-black/65 backdrop-blur-sm"
                        onClick={onClose}
                    />
                </div>
            )}
        </AnimatePresence>
    );
}

function CommandLink({
    cmd,
    desc,
    cmdColor,
    descColor,
    onClick,
}: {
    cmd: string;
    desc: string;
    cmdColor: string;
    descColor: string;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            onClick={(e) => {
                e.stopPropagation();
                onClick();
            }}
            className="flex items-center gap-3 group cursor-pointer text-left hover:translate-x-1 transition-transform"
        >
            <span className={`${cmdColor} font-bold min-w-[116px] group-hover:brightness-125`}>
                &gt; {cmd}
            </span>
            <span className={`${descColor} group-hover:text-[#79C0FF] text-[11px] font-medium tracking-wide`}>
                <span className="text-[#8B949E] mr-1">→</span>{desc}
            </span>
        </button>
    );
}
