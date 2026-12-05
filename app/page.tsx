import type { Metadata } from 'next';
import { HomeBody } from '@/components/oneclaim/pages';
import { HOME } from '@/lib/one-claim';
import { ocMetadata } from '@/lib/one-claim-meta';

const t = HOME.en;
export const metadata: Metadata = ocMetadata('home', 'en', t.title, t.description, t.shareTitle);

export default function Page() {
  return <HomeBody lang="en" />;
}
