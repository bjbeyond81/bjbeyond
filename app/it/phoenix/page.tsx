import type { Metadata } from 'next';
import { RecordBody } from '@/components/oneclaim/pages';
import { RECORD } from '@/lib/one-claim';
import { ocMetadata } from '@/lib/one-claim-meta';

const t = RECORD.it;
export const metadata: Metadata = ocMetadata('record', 'it', t.metaTitle, t.description, t.shareTitle);

export default function Page() {
  return <RecordBody lang="it" />;
}
