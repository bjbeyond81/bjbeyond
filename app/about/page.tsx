import type { Metadata } from 'next';
import { AboutBody } from '@/components/oneclaim/pages';
import { ABOUT } from '@/lib/one-claim';
import { ocMetadata } from '@/lib/one-claim-meta';

const t = ABOUT.en;
export const metadata: Metadata = ocMetadata('about', 'en', t.metaTitle, t.description, t.shareTitle);

export default function Page() {
  return <AboutBody lang="en" />;
}
