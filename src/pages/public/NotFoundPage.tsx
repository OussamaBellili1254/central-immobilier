import { Link } from 'react-router-dom';
import { Seo } from '@/components/seo/Seo';

export function NotFoundPage() {
  return (
    <>
      <Seo title="Page introuvable" description="La page que vous recherchez n'existe pas." noindex />
      <div className="min-h-[70vh] flex items-center justify-center bg-sand-50 px-6 py-20">
        <div className="max-w-lg text-center">
          <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-sand-500 mb-4">Erreur 404</p>
          <h1 className="font-serif text-5xl sm:text-6xl text-navy-900">Page introuvable</h1>
          <p className="mt-5 text-sand-600 leading-relaxed">
            La page que vous recherchez n'existe pas ou a été déplacée.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/" className="btn-primary">Retour à l'accueil</Link>
            <Link to="/biens" className="btn-outline">Voir nos biens</Link>
          </div>
        </div>
      </div>
    </>
  );
}
