import type { Metadata } from 'next';
import { formatTitle } from '@/lib/seo';

export const metadata: Metadata = {
  title: formatTitle('Sign In'),
  description: 'Sign in to the BrethrenHQ workshop and member directory.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
