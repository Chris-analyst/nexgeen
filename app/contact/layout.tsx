import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact Us - NexGeen',
  description: 'Get in touch with the NexGeen team. We\'re here to help.'
};

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
