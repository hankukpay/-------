import {NextRequest, NextResponse} from 'next/server';
import {WEBHOOK_SECRET} from '@/lib/constants';
import {isAuthorized} from "@/lib/utils/authorize";
import {deleteServiceFeed, updateServiceFeed} from "@/lib/server/actions/service-feed";
import {UpdateServiceFeedBody} from "@/app/api/merchant/[hospitalId]/service-feed/route";

export async function PUT(request: NextRequest, ctx: { params: Promise<{ hospitalId: string, feedId: string }> }) {
    try {
        if (!WEBHOOK_SECRET) {
            return NextResponse.json({error: 'Server not configured: WEBHOOK_SECRET is missing'}, {status: 500});
        }

        if (!isAuthorized(request, WEBHOOK_SECRET)) {
            return NextResponse.json({error: 'Unauthorized'}, {status: 401});
        }

        const {hospitalId, feedId} = await ctx.params
        const body = (await request.json()) as UpdateServiceFeedBody;
        await updateServiceFeed(hospitalId, feedId, body);
        return NextResponse.json({ok: true}, {status: 200});
    } catch (err) {
        console.error('Webhook processing error:', err);
        return NextResponse.json({error: 'Internal Server Error'}, {status: 500});
    }
}

export async function DELETE(request: NextRequest, ctx: { params: Promise<{ hospitalId: string, feedId: string }> }) {
    try {
        if (!WEBHOOK_SECRET) {
            return NextResponse.json({error: 'Server not configured: WEBHOOK_SECRET is missing'}, {status: 500});
        }

        if (!isAuthorized(request, WEBHOOK_SECRET)) {
            return NextResponse.json({error: 'Unauthorized'}, {status: 401});
        }

        const {hospitalId, feedId} = await ctx.params
        await deleteServiceFeed(hospitalId, feedId);
        return NextResponse.json({ok: true}, {status: 200});
    } catch (err) {
        console.error('Webhook processing error:', err);
        return NextResponse.json({error: 'Internal Server Error'}, {status: 500});
    }
}
