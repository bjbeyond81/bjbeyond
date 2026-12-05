import type { Metadata } from 'next';
import { ToolBody } from '@/components/oneclaim/ToolPage';
import { TOOL } from '@/lib/one-claim';
import { ocMetadata } from '@/lib/one-claim-meta';

const t = TOOL.en;
export const metadata: Metadata = ocMetadata('tool', 'en', t.metaTitle, t.description, t.shareTitle);

export default function Page() {
  return <ToolBody lang="en" />;
}
