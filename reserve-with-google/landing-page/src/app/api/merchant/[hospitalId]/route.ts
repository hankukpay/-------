import {NextRequest, NextResponse} from 'next/server';
import {WEBHOOK_SECRET} from '@/lib/constants';
import {isAuthorized} from "@/lib/utils/authorize";
import {deleteMerchantByHospitalId, upsertMerchant} from "@/lib/server/actions/merchant";
import {getMerchantByPaletteHospitalId} from "@/lib/server/actions/get-merchant";

export type MerchantPayload = {
    titleKo: string;
    descriptionKo?: string;
    titleEn?: string;
    descriptionEn?: string;
    titleZh?: string;
    descriptionZh?: string;
    titleJa?: string;
    descriptionJa?: string;
    phoneNumber?: string;
    addressKo?: string;
    paletteHospitalId: number;
    scheduleId: number;
    email?: string;
    homepage?: string;
    kakaoLink?: string;
    lineLink?: string;
    whatsappLink?: string;
    wechatLink?: string;
    entityName: string;
    entityTelephone: string;
    entityUrl: string;
    entityLocationLatitude: string;
    entityLocationLongitude: string;
    entityAddress: string;
    entityMapsLink?: string;
    addressEn?: string;
}

export async function POST(request: NextRequest) {
    try {
        if (!WEBHOOK_SECRET) {
            return NextResponse.json({error: 'Server not configured: WEBHOOK_SECRET is missing'}, {status: 500});
        }

        if (!isAuthorized(request, WEBHOOK_SECRET)) {
            return NextResponse.json({error: 'Unauthorized'}, {status: 401});
        }

        const body = (await request.json()) as MerchantPayload;
        await upsertMerchant(body)
        const merchant = await getMerchantByPaletteHospitalId(body.paletteHospitalId.toString())
        if (!merchant) {
            return NextResponse.json({error: 'Merchant Not Found'}, {status: 404});
        }
        return NextResponse.json({id: merchant.id}, {status: 200});
    } catch (err) {
        console.error('Webhook processing error:', err);
        return NextResponse.json({error: 'Internal Server Error'}, {status: 500});
    }
}

export async function DELETE(request: NextRequest, ctx: { params: Promise<{ hospitalId: string }> }) {
    try {
        if (!WEBHOOK_SECRET) {
            return NextResponse.json({error: 'Server not configured: WEBHOOK_SECRET is missing'}, {status: 500});
        }

        if (!isAuthorized(request, WEBHOOK_SECRET)) {
            return NextResponse.json({error: 'Unauthorized'}, {status: 401});
        }

        const {hospitalId} = await ctx.params
        await deleteMerchantByHospitalId(Number(hospitalId))
        return NextResponse.json({ok: true}, {status: 200});
    } catch (err) {
        console.error('Webhook processing error:', err);
        return NextResponse.json({error: 'Internal Server Error'}, {status: 500});
    }
}
