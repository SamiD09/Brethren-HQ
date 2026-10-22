import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sign in · BrethrenHQ',
  description: 'Sign in to BrethrenHQ workshop and member directory.',
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
