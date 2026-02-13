import {routing} from '@/i18n/routing';
import createMiddleware from 'next-intl/middleware';
import {NextRequest, NextResponse} from 'next/server';
import {FirehoseClient, PutRecordCommand} from '@aws-sdk/client-firehose';
import {db} from "@/lib/db";
import {eq} from "drizzle-orm";
import {merchants} from "@/lib/db/schema";

const MAX_RAW_BODY_LOG_SIZE = 5000;

const intlMiddleware = createMiddleware(routing);

const FIREHOSE_WRITER_ACCESS_KEY = process.env.FIREHOSE_WRITER_ACCESS_KEY;
const FIREHOSE_WRITER_SECRET_ACCESS_KEY = process.env.FIREHOSE_WRITER_SECRET_ACCESS_KEY;
const DELIVERY_STREAM_NAME = 'TODO'; // TODO

let firehoseClientInstance: FirehoseClient | undefined;

if (FIREHOSE_WRITER_ACCESS_KEY && FIREHOSE_WRITER_SECRET_ACCESS_KEY) {
    firehoseClientInstance = new FirehoseClient({
        region: 'ap-northeast-2',
        credentials: {
            accessKeyId: FIREHOSE_WRITER_ACCESS_KEY,
            secretAccessKey: FIREHOSE_WRITER_SECRET_ACCESS_KEY,
        },
    });
}

export default async function middleware(request: NextRequest) {
    if (request.nextUrl.pathname.includes('/m/') || request.nextUrl.pathname.includes('/b/')) {
        const merchantIdMatch = request.nextUrl.pathname.match(/\/(m|b)\/(\d+)/);
        if (!merchantIdMatch) {
            return NextResponse.rewrite(new URL(`/not-found`, request.url));
        }
        const type = merchantIdMatch[1];
        const merchantId = merchantIdMatch[2];
        const merchant = await db.query.merchants.findFirst({
            where: eq(merchants.id, Number(merchantId)),
        });
        if (!merchant) {
            return NextResponse.rewrite(new URL(`/not-found`, request.url));
        }
        const path = request.nextUrl.pathname.replace(type, type === 'm' ? 'google' : 'kakao').replace(merchantId, merchant.palette_hospital_id.toString());
        return NextResponse.redirect(new URL(`${path}${request.nextUrl.search}`, request.url));
    }
    const requestId = crypto.randomUUID();
    const headersObject: Record<string, string> = {};
    request.headers.forEach((value, key) => {
        headersObject[key] = value;
    });

    const logData: Record<string, unknown> = {
        request_id: requestId,
        timestamp: new Date().toISOString(),
        method: request.method,
        pathname: request.nextUrl.pathname,
        search: request.nextUrl.search,
        ip: request.headers.get('x-forwarded-for') || request.headers.get('remote-addr'),
        headers: headersObject,
    };

    if (request.method === 'POST' || request.method === 'PUT' || request.method === 'PATCH' || request.method === 'DELETE') {
        const clonedRequestForLogging = request.clone();

        try {
            if (clonedRequestForLogging.body) {
                const textBody = await clonedRequestForLogging.text();
                if (textBody.length > MAX_RAW_BODY_LOG_SIZE) {
                    logData.body = textBody.substring(0, MAX_RAW_BODY_LOG_SIZE) + '... (truncated)';
                    logData.body_truncated = true;
                } else if (textBody.length === 0) {
                    logData.body = null;
                } else {
                    logData.body = textBody;
                }
            }
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            logData.body = `[Error reading body for logging: ${errorMessage}]`;
        }
    }

    const recordData = new TextEncoder().encode(JSON.stringify(logData) + '\n');
    const putRecordCommand = new PutRecordCommand({
        DeliveryStreamName: DELIVERY_STREAM_NAME,
        Record: {
            Data: recordData,
        },
    });
    if (firehoseClientInstance) {
        try {
            await firehoseClientInstance.send(putRecordCommand);
        } catch (e) {
            console.error('Failed to send log to Firehose:', e);
        }
    } else {
        console.log('HTTP Request:', JSON.stringify(logData));
    }

    const response = intlMiddleware(request);
    const rwgToken = request.nextUrl.searchParams.get('rwg_token');
    const merchantIdMatch = request.nextUrl.pathname.match(/\/m\/(\d+)/);
    const merchantId = merchantIdMatch ? merchantIdMatch[1] : null;

    if (rwgToken && merchantId) {
        response.cookies.set({
            name: '_rwgToken',
            value: rwgToken,
            maxAge: 2592000,
            path: '/',
        });

        response.cookies.set({
            name: '_merchantId',
            value: merchantId,
            maxAge: 2592000,
            path: '/',
        });
    }

    return response;
}

export const config = {
    matcher: '/((?!api|trpc|_next|_vercel|.*\\..*).*)',
    runtime: 'nodejs',
};