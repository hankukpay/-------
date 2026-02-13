import payloadConfig from '@payload-config';
import { draftMode } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { getPayload } from 'payload';

type Params = Promise<{ slug: string }>;

export async function GET(_req: NextRequest, { params }: { params: Params }) {
  const { isEnabled: draft } = await draftMode();
  const { slug } = await params;
  const payload = await getPayload({ config: payloadConfig });

  const result = await payload.find({
    collection: 'landing-pages',
    draft,
    overrideAccess: draft,
    where: {
      and: [
        { slug: { equals: slug } },
        ...(!draft ? [{ _status: { equals: 'published' } }] : []),
      ],
    },
    depth: 0,
    limit: 1,
  });

  const page = result.docs.at(0);
  if (!page) {
    return NextResponse.json({ message: 'Not found' }, { status: 404 });
  }

  const html = (page.html || '').trim();
  if (!html) {
    return NextResponse.json({ message: 'Not found' }, { status: 404 });
  }

  return new NextResponse(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': draft ? 'no-store' : 'private, max-age=0, must-revalidate',
    },
  });
}
