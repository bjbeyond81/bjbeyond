import { notFound } from 'next/navigation';
import { GuideArticle, guideMetadata } from '@/components/guides/GuideArticle';
import { GUIDES, guideBySlug } from '@/lib/guides';

export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.it.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const g = guideBySlug('it', slug);
  return g ? guideMetadata('it', g) : {};
}

export default async function GuideItPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const g = guideBySlug('it', slug);
  if (!g) notFound();
  return <GuideArticle lang="it" guide={g} />;
}
