import { NextResponse } from "next/server";
import { EmailTemplate } from "@/components/emailTemplate";
import {
    DEFAULT_CONTACT_FROM_EMAIL,
    getResendConfig,
    getResendErrorMessage,
    getResendErrorStatus,
    isValidEmailAddress,
} from "@/lib/resend";

export async function POST(req: Request) {
    try {
        const body = await req.json().catch(() => null);
        const name = typeof body?.name === "string" ? body.name.trim() : "";
        const email = typeof body?.email === "string" ? body.email.trim() : "";
        const message = typeof body?.message === "string" ? body.message.trim() : "";

        if (!name || !email || !message) {
            return NextResponse.json(
                { error: "Please fill in your name, email, and message." },
                { status: 400 }
            );
        }

        if (!isValidEmailAddress(email)) {
            return NextResponse.json(
                { error: "Please enter a valid email address." },
                { status: 400 }
            );
        }

        const { resend, from, to } = getResendConfig(DEFAULT_CONTACT_FROM_EMAIL);
        if (!resend) {
            console.error("Send-mail route is missing RESEND_API_KEY");
            return NextResponse.json(
                { error: "Email service is not configured (missing RESEND_API_KEY)" },
                { status: 503 }
            );
        }

        const { data, error } = await resend.emails.send({
            from,
            to,
            replyTo: email,
            subject: `New portfolio message from ${name}`,
            react: EmailTemplate({ name, email, message }),
            text: `New message from ${name}\nEmail: ${email}\n\n${message}`,
        });

        if (error) {
            console.error("Resend error:", { from, to, error });
            return NextResponse.json(
                { error: getResendErrorMessage(error, "Resend email transmission failed") },
                { status: getResendErrorStatus(error) }
            );
        }

        return NextResponse.json({ success: true, data });
    } catch (error: unknown) {
        console.error("API error:", error);
        return NextResponse.json(
            { error: getResendErrorMessage(error, "Failed to send email") },
            { status: 500 }
        );
    }
}
