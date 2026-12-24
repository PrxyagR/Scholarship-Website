import Link from 'next/link';
import { AuthShell } from './components/auth-shell';

export default function NotFound() {
  return (
    <AuthShell
      eyebrow="MaplePath"
      title="Page not found"
      description="This link may have moved. You can still find opportunities by grade, location, or interest."
    >
      <Link className="primary-button" href="/opportunities">Explore opportunities</Link>
    </AuthShell>
  );
}
