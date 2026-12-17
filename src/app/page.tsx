import StudioPage from '@/components/StudioPage';
import { pageMetadata } from '@/utils/seo';

export const metadata = pageMetadata();
export default function Home() {
  return <StudioPage />;
}
