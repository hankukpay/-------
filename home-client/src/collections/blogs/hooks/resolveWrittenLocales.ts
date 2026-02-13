import type { FieldHook } from 'payload';

export const resolveWrittenLocales: FieldHook = async ({ data, originalDoc, req, value }) => {
  if (!req?.payload) {
    return typeof value === 'string' ? value : '';
  }

  if (req.context?.skipWrittenLocalesHook) {
    return typeof value === 'string' ? value : '';
  }

  const docId = (data?.id ?? originalDoc?.id) as string | undefined;

  if (!docId) {
    return '';
  }

  try {
    const localizedDoc = await req.payload.findByID({
      collection: 'posts',
      id: docId,
      depth: 0,
      draft: true,
      locale: 'all',
      showHiddenFields: true,
      context: {
        skipWrittenLocalesHook: true,
      },
    });

    if (!localizedDoc) {
      return '';
    }

    const writtenLocales = new Set<string>();
    Object.entries(localizedDoc.title).forEach(([locale, title]) => {
      if (title && localizedDoc.content[locale]) {
        writtenLocales.add(locale);
      }
    })

    return writtenLocales.size === 0 ? '' :Array.from(writtenLocales).map((v) => v.toUpperCase()).sort().join(' / ');
  } catch {
    return '';
  }
};

