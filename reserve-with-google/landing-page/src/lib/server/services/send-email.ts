import { SendEmailCommand, SESv2Client } from '@aws-sdk/client-sesv2';
import { AWS_REGION, SENDER_EMAIL_ADDRESS } from '@/lib/constants';
import type { TemplateDelegate } from 'handlebars';
import {
  authCodeTemplate,
  AuthCodeTemplateData,
  bookingConfirmedTemplate,
  BookingConfirmedTemplateData,
  bookingRequestTemplate,
  BookingRequestTemplateData,
} from './email-templates';

let sesClient: SESv2Client | null = null;
function getSesClient(): SESv2Client {
  if (!sesClient) {
    if (!AWS_REGION) {
      throw new Error('AWS_REGION not configured');
    }
    sesClient = new SESv2Client({ region: AWS_REGION });
  }
  return sesClient;
}

type AttachmentInput = {
  filename: string;
  content: string; // raw content; SDK base64-encodes
  contentType?: string;
  disposition?: 'ATTACHMENT' | 'INLINE';
  contentDescription?: string;
  contentId?: string;
  transferEncoding?: 'BASE64' | 'QUOTED_PRINTABLE' | 'SEVEN_BIT';
};

type SendEmailParams<T extends Record<string, unknown>> = {
  to: string;
  cc?: string;
  replyTo?: string;
  subject: string;
  template: TemplateDelegate<T>;
  data: T;
  attachments?: AttachmentInput[];
};

async function sendEmail<T extends Record<string, unknown>>({
                                                              to,
                                                              cc,
                                                              replyTo,
                                                              subject,
                                                              template,
                                                              data,
                                                              attachments,
                                                            }: SendEmailParams<T>) {
  const htmlBody = template(data);

  const command = new SendEmailCommand({
    FromEmailAddress: SENDER_EMAIL_ADDRESS,
    Destination: {
      ToAddresses: [to],
      CcAddresses: cc ? [cc] : undefined,
    },
    ReplyToAddresses: replyTo ? [replyTo] : undefined,
    Content: {
      Simple: {
        Subject: { Data: subject, Charset: 'UTF-8' },
        Body: { Html: { Data: htmlBody, Charset: 'UTF-8' } },
        Attachments: attachments && attachments.length > 0
          ? attachments.map(a => ({
            RawContent: Buffer.from(a.content, 'utf8'),
            ContentDisposition: a.disposition ?? 'ATTACHMENT',
            FileName: a.filename,
            ContentDescription: a.contentDescription,
            ContentId: a.contentId,
            ContentTransferEncoding: a.transferEncoding ?? 'BASE64',
            ContentType: a.contentType ?? 'application/octet-stream',
          }))
          : undefined,
      },
    },
  });

  try {
    const response = await getSesClient().send(command);
    console.log(`Email sent successfully to ${to}: ${response.MessageId}`);
    return response;
  } catch (error) {
    console.error(`Error sending email to ${to}: ${error}`);
    throw new Error('Failed to send email');
  }
}

export async function sendBookingRequestEmail({ to, cc, replyTo, subject, data }: {
  to: string;
  cc?: string;
  replyTo?: string;
  subject: string;
  data: BookingRequestTemplateData
}) {
  return sendEmail({
    to,
    cc,
    replyTo,
    subject,
    template: bookingRequestTemplate,
    data,
  });
}

export async function sendBookingConfirmedEmailWithIcs({ to, cc, replyTo, subject, data, ics }: {
  to: string;
  cc?: string;
  replyTo?: string;
  subject: string;
  data: BookingConfirmedTemplateData;
  ics: { filename: string; content: string };
}) {
  return sendEmail({
    to,
    cc,
    replyTo,
    subject,
    template: bookingConfirmedTemplate,
    data,
    attachments: [{
      filename: ics.filename,
      content: ics.content,
      contentType: 'text/calendar; method=PUBLISH; charset=UTF-8',
      disposition: 'ATTACHMENT',
      transferEncoding: 'BASE64',
      contentDescription: 'Calendar invite',
    }],
  });
}

export async function sendAuthCodeEmail({ to, subject, data }: {
  to: string;
  subject: string;
  data: AuthCodeTemplateData
}) {
  return sendEmail({
    to,
    subject,
    template: authCodeTemplate,
    data,
  });
}
