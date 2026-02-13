import {NextRequest, NextResponse} from 'next/server';
import {WEBHOOK_SECRET} from '@/lib/constants';
import {isAuthorized} from "@/lib/utils/authorize";
import {createServiceFeed, updateServiceFeeds} from "@/lib/server/actions/service-feed";

type GlobalTextPayload = {
    ko: string;
    en?: string;
    zh?: string;
    ja?: string;
}

type CategoryPayload = {
    name: GlobalTextPayload;
}

type CreateServicePayload = {
    name: GlobalTextPayload;
    description: GlobalTextPayload;
    weight: number;
}

type UpdateServicePayload = {
    id: string;
    name: GlobalTextPayload;
    description: GlobalTextPayload;
    weight: number;
}

export type CreateServiceFeedBody = {
    category: CategoryPayload;
    service: CreateServicePayload;
}

export type UpdateServiceFeedBody = {
    service: UpdateServicePayload;
}

export type UpdateServiceFeedsBody = {
    category: CategoryPayload;
    services: UpdateServicePayload[];
}

export async function POST(request: NextRequest, ctx: { params: Promise<{ hospitalId: string }> }) {
    try {
        if (!WEBHOOK_SECRET) {
            return NextResponse.json({error: 'Server not configured: WEBHOOK_SECRET is missing'}, {status: 500});
        }

        if (!isAuthorized(request, WEBHOOK_SECRET)) {
            return NextResponse.json({error: 'Unauthorized'}, {status: 401});
        }

        const {hospitalId} = await ctx.params
        const body = (await request.json()) as CreateServiceFeedBody;
        const id = await createServiceFeed(hospitalId, body)
        return NextResponse.json({id}, {status: 200});
    } catch (err) {
        console.error('Webhook processing error:', err);
        return NextResponse.json({error: 'Internal Server Error'}, {status: 500});
    }
}

export async function PUT(request: NextRequest, ctx: { params: Promise<{ hospitalId: string }> }) {
    try {
        if (!WEBHOOK_SECRET) {
            return NextResponse.json({error: 'Server not configured: WEBHOOK_SECRET is missing'}, {status: 500});
        }

        if (!isAuthorized(request, WEBHOOK_SECRET)) {
            return NextResponse.json({error: 'Unauthorized'}, {status: 401});
        }

        const {hospitalId} = await ctx.params
        const body = (await request.json()) as UpdateServiceFeedsBody;
        await updateServiceFeeds(hospitalId, body)
        return NextResponse.json({ok: true}, {status: 200});
    } catch (err) {
        console.error('Webhook processing error:', err);
        return NextResponse.json({error: 'Internal Server Error'}, {status: 500});
    }
}
