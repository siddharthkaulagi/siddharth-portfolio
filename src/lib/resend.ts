import { Resend } from "resend";

export const DEFAULT_RESEND_TO_EMAIL = "siddarthkaulagi90@gmail.com";
export const DEFAULT_CONTACT_FROM_EMAIL = "Portfolio Contact <onboarding@resend.dev>";
export const DEFAULT_NOTIFICATION_FROM_EMAIL =
    "Portfolio Notifications <onboarding@resend.dev>";

const SIMPLE_EMAIL_RE = /^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]+$/;
const NAMED_EMAIL_RE =
    /^[^<>]+<\s*([^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]+)\s*>$/;
const INVISIBLE_CHARS_RE = /[\u200B-\u200D\uFEFF]/g;
const OUTER_QUOTES_RE = /^["'“”‘’]+|["'“”‘’]+$/g;

export function cleanEnvValue(raw?: string): string {
    if (!raw) return "";
    return raw.replace(INVISIBLE_CHARS_RE, "").trim().replace(OUTER_QUOTES_RE, "").trim();
}

export function isValidEmailAddress(value: string): boolean {
    return SIMPLE_EMAIL_RE.test(value.trim());
}

export function normalizeMailboxAddress(raw: string): string | null {
    const cleaned = cleanEnvValue(raw).replace(/\s+/g, " ");
    if (!cleaned) return null;

    if (SIMPLE_EMAIL_RE.test(cleaned)) {
        return cleaned;
    }

    const namedMatch = cleaned.match(NAMED_EMAIL_RE);
    if (namedMatch) {
        const displayName = cleaned
            .slice(0, cleaned.lastIndexOf("<"))
            .trim()
            .replace(OUTER_QUOTES_RE, "")
            .trim();
        const address = namedMatch[1].trim();
        return displayName ? `${displayName} <${address}>` : address;
    }

    return null;
}

export function parseResendRecipients(raw?: string): string[] {
    const cleaned = cleanEnvValue(raw).replace(/^RESEND_TO_EMAIL\s*=\s*/i, "");
    if (!cleaned) {
        return [DEFAULT_RESEND_TO_EMAIL];
    }

    const entries = cleaned
        .split(",")
        .map((entry) => normalizeMailboxAddress(entry))
        .filter((entry): entry is string => Boolean(entry));

    if (entries.length > 0) {
        return entries;
    }

    console.warn(
        "RESEND_TO_EMAIL did not match email@example.com or Name <email@example.com>; falling back to default recipient."
    );
    return [DEFAULT_RESEND_TO_EMAIL];
}

export function parseResendFromEmail(
    raw: string | undefined,
    fallback: string
): string {
    const cleaned = cleanEnvValue(raw).replace(/^RESEND_FROM_EMAIL\s*=\s*/i, "");
    if (!cleaned) {
        return fallback;
    }

    const normalized = normalizeMailboxAddress(cleaned);
    if (normalized) {
        return normalized;
    }

    console.warn(
        "RESEND_FROM_EMAIL did not match email@example.com or Name <email@example.com>; falling back to default sender."
    );
    return fallback;
}

export function getResendConfig(defaultFrom: string): {
    resend: Resend | null;
    from: string;
    to: string[];
} {
    const apiKey = cleanEnvValue(process.env.RESEND_API_KEY);
    return {
        resend: apiKey ? new Resend(apiKey) : null,
        from: parseResendFromEmail(process.env.RESEND_FROM_EMAIL, defaultFrom),
        to: parseResendRecipients(process.env.RESEND_TO_EMAIL),
    };
}

export function escapeHtml(value: string): string {
    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

export function getResendErrorMessage(error: unknown, fallback: string): string {
    if (typeof error === "object" && error !== null && "message" in error) {
        const msg = (error as { message?: unknown }).message;
        if (typeof msg === "string" && msg.trim()) {
            return msg;
        }
    }
    return fallback;
}

export function getResendErrorStatus(error: unknown): number {
    if (typeof error === "object" && error !== null && "statusCode" in error) {
        const code = (error as { statusCode?: unknown }).statusCode;
        if (typeof code === "number" && code >= 400 && code < 600) {
            return code;
        }
    }
    return 400;
}
