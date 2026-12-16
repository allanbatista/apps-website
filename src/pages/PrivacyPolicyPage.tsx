import { useParams } from 'react-router';
import { PolicyDocumentView } from '@/components/app/PolicyDocumentView';
import { PolicyLayout } from '@/components/app/PolicyLayout';
import { getPolicy } from '@/data/policies';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { findApp } from '@/lib/catalog';
import { META } from '@/lib/meta';
import { normalizeSlug } from '@/lib/paths';
import { NotFoundPage } from './NotFoundPage';

export function PrivacyPolicyPage() {
  const params = useParams<{ slug: string }>();
  const app = findApp(normalizeSlug(params.slug));
  useDocumentMeta(app ? META.privacidade(app) : META.naoEncontrada);

  if (!app) {
    return <NotFoundPage />;
  }

  const doc = getPolicy(app, 'politica-de-privacidade');

  return (
    <PolicyLayout app={app} doc={doc}>
      <PolicyDocumentView doc={doc} />
    </PolicyLayout>
  );
}
