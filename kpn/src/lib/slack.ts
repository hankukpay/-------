/**
 * Slack notification utilities
 */

import { env } from "./env";

interface SlackMessage {
  text: string;
  blocks?: Array<{
    type: string;
    text?: { type: string; text: string };
    fields?: Array<{ type: string; text: string }>;
  }>;
}

/**
 * Send a message to Slack via webhook
 * Fails silently - returns false on error
 */
async function sendSlackMessage(message: SlackMessage): Promise<boolean> {
  if (!env.SLACK_WEBHOOK_URL) {
    console.warn("[Slack] SLACK_WEBHOOK_URL not configured, skipping notification");
    return false;
  }

  try {
    const response = await fetch(env.SLACK_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(message),
    });

    if (!response.ok) {
      console.error("[Slack] Failed to send message:", response.status, response.statusText);
      return false;
    }

    return true;
  } catch (error) {
    console.error("[Slack] Error sending message:", error);
    return false;
  }
}

/**
 * Notify Slack about a new sales lead (installment inquiry)
 */
export async function notifySalesLead(data: {
  hospitalName: string;
  contactNumber: string;
  brn: string;
}): Promise<boolean> {
  return sendSlackMessage({
    text: `📊 새 조회 문의: ${data.hospitalName}`,
    blocks: [
      {
        type: "header",
        text: { type: "plain_text", text: "📊 새 조회 문의가 접수되었습니다" },
      },
      {
        type: "section",
        fields: [
          { type: "mrkdwn", text: `*병원명*\n${data.hospitalName}` },
          { type: "mrkdwn", text: `*연락처*\n${data.contactNumber}` },
          { type: "mrkdwn", text: `*사업자번호*\n${data.brn || "(미입력)"}` },
        ],
      },
    ],
  });
}

/**
 * Notify Slack about a new contact inquiry
 */
export async function notifyContactInquiry(data: {
  hospitalName: string;
  contactNumber: string;
  message: string;
}): Promise<boolean> {
  return sendSlackMessage({
    text: `💬 새 문의: ${data.hospitalName}`,
    blocks: [
      {
        type: "header",
        text: { type: "plain_text", text: "💬 새 고객 문의가 접수되었습니다" },
      },
      {
        type: "section",
        fields: [
          { type: "mrkdwn", text: `*병원명*\n${data.hospitalName}` },
          { type: "mrkdwn", text: `*연락처*\n${data.contactNumber}` },
        ],
      },
      {
        type: "section",
        text: { type: "mrkdwn", text: `*문의 내용*\n${data.message}` },
      },
    ],
  });
}

/**
 * Notify Slack about an installment lookup attempt
 */
export async function notifyInstallmentLookup(
  brn: string,
  status: "success" | "not_member" | "invalid"
): Promise<boolean> {
  const statusText = {
    success: "✅ 성공",
    not_member: "❌ 미등록",
    invalid: "⚠️ 형식오류",
  }[status];

  return sendSlackMessage({
    text: `🔍 할부 조회: ${brn} ${statusText}`,
  });
}
