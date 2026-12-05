import { notFound } from 'next/navigation';
import { GuideArticle, guideMetadata } from '@/components/guides/GuideArticle';
import { GUIDES, guideBySlug } from '@/lib/guides';

export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.en.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const g = guideBySlug('en', slug);
  return g ? guideMetadata('en', g) : {};
}

export default async function GuideEnPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const g = guideBySlug('en', slug);
  if (!g) notFound();
  return <GuideArticle lang="en" guide={g} />;
}
