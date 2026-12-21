import { Resend } from "resend";

let resendClient: Resend | null = null;

function getResend(): Resend {
  if (resendClient) return resendClient;
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new Error("RESEND_API_KEY environment variable is not set");
  resendClient = new Resend(key);
  return resendClient;
}

const FROM_EMAIL = process.env.FROM_EMAIL || "noreply@sharedleash.com";
const ADMIN_NOTIFICATION_EMAIL =
  process.env.ADMIN_NOTIFICATION_EMAIL || "ricklowe.tech@gmail.com";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function sendPasswordResetEmail(email: string, token: string): Promise<void> {
  const appUrl = process.env.APP_URL || "http://localhost:3000";
  const resetLink = `${appUrl}/reset-password?token=${token}`;

  await getResend().emails.send({
    from: FROM_EMAIL,
    to: email,
    subject: "Reset your Shared Leash password",
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 24px;">
        <h2 style="color: #78350f;">Reset your password</h2>
        <p style="color: #92400e; line-height: 1.6;">
          We received a request to reset your Shared Leash password. Click the button below to choose a new one.
        </p>
        <a href="${resetLink}"
           style="display: inline-block; background: #d97706; color: white; padding: 12px 24px; border-radius: 12px; text-decoration: none; font-weight: 600; margin: 16px 0;">
          Reset password
        </a>
        <p style="color: #a8a29e; font-size: 14px; line-height: 1.5;">
          This link expires in 1 hour. If you didn't request this, you can safely ignore this email.
        </p>
      </div>
    `,
  });
}

export async function sendEmailVerificationEmail(email: string, name: string, token: string): Promise<void> {
  const appUrl = process.env.APP_URL || "http://localhost:3000";
  const verifyLink = `${appUrl}/auth/verify?token=${encodeURIComponent(token)}`;
  const firstName = escapeHtml(name.split(" ")[0]);

  await getResend().emails.send({
    from: FROM_EMAIL,
    to: email,
    subject: "Verify your Shared Leash email",
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 24px;">
        <h2 style="color: #78350f;">Welcome to Shared Leash, ${firstName}</h2>
        <p style="color: #92400e; line-height: 1.6;">
          Thank you for joining. Please verify your email address to access your companion.
        </p>
        <a href="${verifyLink}"
           style="display: inline-block; background: #d97706; color: white; padding: 12px 24px; border-radius: 12px; text-decoration: none; font-weight: 600; margin: 16px 0;">
          Verify my email
        </a>
        <p style="color: #a8a29e; font-size: 14px; line-height: 1.5;">
          This link expires in 24 hours. If you didn't create a Shared Leash account, you can safely ignore this email.
        </p>
      </div>
    `,
  });
}

export async function sendAdminRegistrationNotification(email: string, name: string): Promise<void> {
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);

  await getResend().emails.send({
    from: FROM_EMAIL,
    to: ADMIN_NOTIFICATION_EMAIL,
    subject: "New Shared Leash registration",
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 24px;">
        <h2 style="color: #78350f;">New registration</h2>
        <p style="color: #92400e; line-height: 1.6;">
          A new user just signed up for Shared Leash.
        </p>
        <p style="color: #92400e; line-height: 1.6;">
          <strong>Name:</strong> ${safeName}<br />
          <strong>Email:</strong> ${safeEmail}
        </p>
      </div>
    `,
  });
}

export async function sendWelcomeEmail(email: string, name: string): Promise<void> {
  const appUrl = process.env.APP_URL || "http://localhost:3000";
  const firstName = escapeHtml(name.split(" ")[0]);

  await getResend().emails.send({
    from: FROM_EMAIL,
    to: email,
    subject: "Welcome to Shared Leash — you're not alone",
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 24px;">
        <h2 style="color: #78350f;">Welcome to Shared Leash, ${firstName} 🐾</h2>
        <p style="color: #92400e; line-height: 1.6;">
          Thank you for joining Shared Leash — a compassionate AI companion for people
          grieving the loss of a beloved pet. You're not alone, and we're here for you
          any time of day or night.
        </p>
        <p style="color: #92400e; line-height: 1.6;">
          Whenever you're ready, you can start a conversation, share your favorite
          memories, or simply talk through what you're feeling. There's no rush and
          no judgment — just a gentle space to be heard.
        </p>
        <a href="${appUrl}"
           style="display: inline-block; background: #d97706; color: white; padding: 12px 24px; border-radius: 12px; text-decoration: none; font-weight: 600; margin: 16px 0;">
          Start Your Journey
        </a>
        <p style="color: #92400e; font-size: 14px; line-height: 1.5;">
          Shared Leash is an AI companion created specifically for pet loss grief.
          Crisis support is always free, and you&apos;ll never be asked to pay.
        </p>
        <hr style="border: none; border-top: 1px solid #fde68a; margin: 24px 0;" />
        <p style="color: #a8a29e; font-size: 12px; line-height: 1.5;">
          Shared Leash · <a href="${appUrl}" style="color: #a8a29e;">sharedleash.com</a><br />
          Questions? Reach us at <a href="mailto:support@sharedleash.com" style="color: #a8a29e;">support@sharedleash.com</a><br />
          You received this email because you created a Shared Leash account.
          You won't receive marketing emails unless you opt in.
        </p>
      </div>
    `,
  });
}

export async function sendMagicLinkEmail(args: {
  email: string;
  magicLinkUrl: string;
  giverDisplayName?: string | null;
}): Promise<void> {
  const safeGiver = args.giverDisplayName ? escapeHtml(args.giverDisplayName) : null;
  const heading = safeGiver
    ? `Your gift from ${safeGiver} is ready`
    : "Your sign-in link for Shared Leash";
  const intro = safeGiver
    ? `${safeGiver} gifted you access to Shared Leash — a compassionate AI companion for people grieving the loss of a beloved pet. Click below to open your private space.`
    : "Click the button below to sign in to Shared Leash — your private AI companion for pet loss grief.";

  await getResend().emails.send({
    from: FROM_EMAIL,
    to: args.email,
    subject: safeGiver ? `Open your Shared Leash gift from ${args.giverDisplayName}` : "Sign in to Shared Leash",
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 24px;">
        <h2 style="color: #78350f;">${heading}</h2>
        <p style="color: #92400e; line-height: 1.6;">
          ${intro}
        </p>
        <a href="${args.magicLinkUrl}"
           style="display: inline-block; background: #d97706; color: white; padding: 12px 24px; border-radius: 12px; text-decoration: none; font-weight: 600; margin: 16px 0;">
          Continue to Shared Leash
        </a>
        <p style="color: #a8a29e; font-size: 14px; line-height: 1.5;">
          This link expires in 15 minutes and can be used once. If you didn&apos;t request this, you can safely ignore this email.
        </p>
        <p style="color: #a8a29e; font-size: 12px; line-height: 1.5; margin-top: 16px;">
          Shared Leash is an AI-powered emotional support companion, not a human therapist or medical service.
        </p>
      </div>
    `,
  });
}

export async function sendGiftRecipientEmail(args: {
  recipientEmail: string;
  giverDisplayName: string;
  giverNote: string | null;
  redeemUrl: string;
  formattedCode: string;
}): Promise<void> {
  const safeGiver = escapeHtml(args.giverDisplayName);
  const safeNote = args.giverNote
    ? escapeHtml(args.giverNote).replace(/\n/g, "<br />")
    : null;
  const safeCode = escapeHtml(args.formattedCode);

  await getResend().emails.send({
    from: FROM_EMAIL,
    to: args.recipientEmail,
    subject: `${args.giverDisplayName} sent you a gift of support — Shared Leash`,
    html: `
      <div style="font-family: sans-serif; max-width: 520px; margin: 0 auto; padding: 24px;">
        <h2 style="color: #78350f;">A gentle gift from ${safeGiver}</h2>
        <p style="color: #92400e; line-height: 1.6;">
          ${safeGiver} wanted you to have a quiet, always-available space to talk through
          the loss of your pet. Shared Leash is a compassionate <strong>AI companion</strong>
          built specifically for pet loss grief — here whenever you want to talk, at 2 a.m.
          or any quiet moment in between.
        </p>
        ${
          safeNote
            ? `<blockquote style="margin: 20px 0; padding: 16px 20px; background: #fdf6ee; border-left: 3px solid #d97706; border-radius: 8px; color: #78350f; line-height: 1.6;">${safeNote}</blockquote>`
            : ""
        }
        <a href="${args.redeemUrl}"
           style="display: inline-block; background: #d97706; color: white; padding: 12px 24px; border-radius: 12px; text-decoration: none; font-weight: 600; margin: 16px 0;">
          Open your gift
        </a>
        <p style="color: #92400e; font-size: 13px; line-height: 1.5;">
          Or enter code <strong style="font-family: monospace;">${safeCode}</strong> at any time. There is no rush and no expiration.
        </p>
        <p style="color: #a8a29e; font-size: 12px; line-height: 1.5; margin-top: 20px;">
          <strong>Your privacy is protected:</strong> ${safeGiver} will never see your conversations,
          and will never be notified whether or when you open or use this gift.<br />
          Shared Leash is an AI companion and is not a substitute for licensed therapy or emergency care.
        </p>
      </div>
    `,
  });
}

export async function sendGiftBuyerConfirmationEmail(args: {
  buyerEmail: string;
  buyerName: string;
  deliveryMethod: "email" | "link";
  redeemUrl?: string;
  formattedCode?: string;
}): Promise<void> {
  const safeBuyer = escapeHtml(args.buyerName.split(" ")[0] || "friend");
  const safeCode = args.formattedCode ? escapeHtml(args.formattedCode) : null;

  await getResend().emails.send({
    from: FROM_EMAIL,
    to: args.buyerEmail,
    subject: "Thank you for giving Shared Leash",
    html: `
      <div style="font-family: sans-serif; max-width: 520px; margin: 0 auto; padding: 24px;">
        <h2 style="color: #78350f;">Thank you, ${safeBuyer}</h2>
        <p style="color: #92400e; line-height: 1.6;">
          Your gift of Shared Leash — a compassionate AI companion for pet loss grief — is ready.
        </p>
        ${
          args.deliveryMethod === "link" && args.redeemUrl
            ? `
              <p style="color: #92400e; line-height: 1.6;">
                Share this private link whenever the moment feels right:
              </p>
              <p style="background: #fdf6ee; border: 1px solid #fde68a; border-radius: 12px; padding: 12px 16px; word-break: break-all; font-family: monospace; font-size: 13px; color: #78350f;">
                <a href="${args.redeemUrl}" style="color: #78350f;">${args.redeemUrl}</a>
              </p>
              ${safeCode ? `<p style="color: #92400e; font-size: 13px;">Gift code: <strong style="font-family: monospace;">${safeCode}</strong></p>` : ""}
            `
            : `
              <p style="color: #92400e; line-height: 1.6;">
                We&apos;ve sent your gift email directly to your recipient.
              </p>
            `
        }
        <p style="color: #a8a29e; font-size: 12px; line-height: 1.5; margin-top: 20px;">
          To protect your recipient&apos;s privacy, you won&apos;t receive notifications about whether or when the gift is opened or used, and conversations remain completely private.
        </p>
      </div>
    `,
  });
}

export async function sendAccountApprovedEmail(email: string, name: string): Promise<void> {
  const appUrl = (process.env.APP_URL || "http://localhost:3000").replace(/\/+$/, "");
  const firstName = escapeHtml(name.split(" ")[0] || "friend");

  await getResend().emails.send({
    from: FROM_EMAIL,
    to: email,
    subject: "Your Shared Leash space is ready",
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 24px;">
        <h2 style="color: #78350f;">Welcome in, ${firstName}</h2>
        <p style="color: #92400e; line-height: 1.6;">
          Your early-access account for Shared Leash has been approved. Whenever you&apos;re ready,
          your private AI companion space is here to listen.
        </p>
        <a href="${appUrl}/login"
           style="display: inline-block; background: #d97706; color: white; padding: 12px 24px; border-radius: 12px; text-decoration: none; font-weight: 600; margin: 16px 0;">
          Open Shared Leash
        </a>
        <p style="color: #a8a29e; font-size: 12px; line-height: 1.5; margin-top: 16px;">
          Shared Leash is an AI-powered emotional support companion for pet loss grief, not a substitute for licensed therapy or emergency care.
        </p>
      </div>
    `,
  });
}
