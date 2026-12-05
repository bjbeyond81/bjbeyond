import type { Metadata } from 'next';
import { WritingBody } from '@/components/oneclaim/pages';
import { WRITING_PAGE } from '@/lib/one-claim';
import { ocMetadata } from '@/lib/one-claim-meta';

const t = WRITING_PAGE.it;
export const metadata: Metadata = ocMetadata('writing', 'it', t.metaTitle, t.description, t.shareTitle);

export default function Page() {
  return <WritingBody lang="it" />;
}
