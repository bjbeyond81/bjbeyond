import { GuideHub, hubMetadata } from '@/components/guides/GuideHub';

export const metadata = hubMetadata('en');

export default function GuidesHubEnPage() {
  return <GuideHub lang="en" />;
}
