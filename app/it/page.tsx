import type { Metadata } from 'next';
import { HomeBody } from '@/components/oneclaim/pages';
import { HOME } from '@/lib/one-claim';
import { ocMetadata } from '@/lib/one-claim-meta';

const t = HOME.it;
export const metadata: Metadata = ocMetadata('home', 'it', t.title, t.description, t.shareTitle);

export default function Page() {
  return <HomeBody lang="it" />;
}
