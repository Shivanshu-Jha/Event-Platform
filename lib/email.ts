import nodemailer from "nodemailer";

export interface RegistrationConfirmationPayload {
    to: string;
    participantName: string;
    registrationCode: string;
    eventTitle: string;
    eventDate: string;
    startTime: string;
    endTime: string;
    mode: string;
    venueOrLink: string;
    ticketCategoryName: string;
    organizerName: string;
    contactEmail: string;
}

export async function sendRegistrationConfirmation(
    payload: RegistrationConfirmationPayload
): Promise<{ sent: boolean; mode: "smtp" | "logged" }> {
    const host = process.env.SMTP_HOST;
    const port = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 587;
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;
    const from = process.env.SMTP_FROM || user || "events@addonevents.local";

    const subject = `Registration Confirmed: ${payload.eventTitle} (${payload.registrationCode})`;
    const textBody = [
        `Hi ${payload.participantName},`,
        ``,
        `Your registration for ${payload.eventTitle} is confirmed!`,
        `Registration ID: ${payload.registrationCode}`,
        `Ticket Category: ${payload.ticketCategoryName} (Free)`,
        `Date: ${payload.eventDate} (${payload.startTime} - ${payload.endTime})`,
        `Mode & Location: ${payload.mode.toUpperCase()} — ${payload.venueOrLink}`,
        ``,
        `Organizer: ${payload.organizerName} (${payload.contactEmail})`,
    ].join("\n");

    if (!host || !user || !pass) {
        console.info("[Registration Confirmation - Dev Log]", {
            to: payload.to,
            subject,
            registrationCode: payload.registrationCode,
        });
        return { sent: false, mode: "logged" };
    }

    const transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass },
    });

    await transporter.sendMail({
        from,
        to: payload.to,
        subject,
        text: textBody,
    });

    return { sent: true, mode: "smtp" };
}