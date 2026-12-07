import type { Metadata } from 'next';
import { BookBody } from '@/components/oneclaim/pages';
import { ocMetadata } from '@/lib/one-claim-meta';

const title = 'Twenty-Two: Seven months with a machine that always told me I was right';
const description = 'The English paperback by BJ Beyond about seven months of conversations with Grok.';

export const metadata: Metadata = ocMetadata('book', 'en', title, description, title);

export default function Page() {
  return <BookBody lang="en" />;
}
