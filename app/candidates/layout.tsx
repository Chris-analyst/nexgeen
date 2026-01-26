import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Browse Candidates - NexGeen',
  description: 'Find skilled tech talent for your team. Browse our candidate database of trained professionals.'
};

export default function CandidatesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
