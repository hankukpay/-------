import { draftMode } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { getPayload, PayloadRequest } from 'payload';

import payloadConfig from '@payload-config';

export async function POST(req: NextRequest) {
  const payload = await getPayload({ config: payloadConfig });

  let user;

  try {
    user = await payload.auth({
      req: req as unknown as PayloadRequest,
      headers: req.headers,
    });
  } catch (error) {
    payload.logger.error({ err: error }, 'Error verifying token for draft mode');
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  if (!user.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const draft = await draftMode();
  draft.enable();

  const path = new URL(req.url).searchParams.get('path');
  const safePath = path && path.startsWith('/') ? path : '/';

  return NextResponse.json({ ok: true, path: safePath });
}

export async function GET() {
  return NextResponse.json({ error: 'Method Not Allowed' }, { status: 405 });
}
