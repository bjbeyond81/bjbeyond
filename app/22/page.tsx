import type { Metadata } from 'next';
import { BookBody } from '@/components/oneclaim/pages';
import { BOOK } from '@/lib/one-claim';
import { ocMetadata } from '@/lib/one-claim-meta';

const t = BOOK.en;
export const metadata: Metadata = ocMetadata('book', 'en', t.metaTitle, t.description, t.shareTitle);

export default function Page() {
  return <BookBody lang="en" />;
}
