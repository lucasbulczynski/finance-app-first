import webpush from "web-push";
import { Resend } from "resend";
import { db } from "./db";

if (
  process.env.VAPID_PRIVATE_KEY &&
  process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY &&
  process.env.VAPID_EMAIL
) {
  webpush.setVapidDetails(
    process.env.VAPID_EMAIL,
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
  );
}

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

export async function sendPushToUser(userId: string, payload: object) {
  const subscriptions = await db.pushSubscription.findMany({
    where: { userId },
  });

  const results = await Promise.allSettled(
    subscriptions.map((sub) =>
      webpush.sendNotification(
        { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
        JSON.stringify(payload)
      )
    )
  );

  // Remove invalid subscriptions
  for (let i = 0; i < results.length; i++) {
    const result = results[i];
    if (result.status === "rejected") {
      await db.pushSubscription.delete({
        where: { endpoint: subscriptions[i].endpoint },
      });
    }
  }
}

export async function sendEmailAlert(
  to: string,
  subject: string,
  html: string
) {
  if (!resend) return;
  await resend.emails.send({
    from: "Finance App <alerts@financeapp.com>",
    to,
    subject,
    html,
  });
}

export async function sendPriceAlert(
  userId: string,
  email: string,
  symbol: string,
  price: number,
  changePercent: number,
  user: { pushAlerts: boolean; emailAlerts: boolean }
) {
  const direction = changePercent >= 0 ? "up" : "down";
  const subject = `${symbol} is ${direction} ${Math.abs(changePercent).toFixed(2)}%`;
  const message = `${symbol} is now $${price.toFixed(2)} (${direction} ${Math.abs(changePercent).toFixed(2)}% today)`;

  if (user.pushAlerts) {
    await sendPushToUser(userId, {
      title: subject,
      body: message,
      url: `/stock/${symbol}`,
    });
  }

  if (user.emailAlerts) {
    await sendEmailAlert(email, subject, `<p>${message}</p>`);
  }
}
