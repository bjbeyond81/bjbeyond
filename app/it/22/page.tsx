import type { Metadata } from 'next';
import { BookBody } from '@/components/oneclaim/pages';
import { BOOK } from '@/lib/one-claim';
import { ocMetadata } from '@/lib/one-claim-meta';

const t = BOOK.it;
export const metadata: Metadata = ocMetadata('book', 'it', t.metaTitle, t.description, t.shareTitle);

export default function Page() {
  return <BookBody lang="it" />;
}
