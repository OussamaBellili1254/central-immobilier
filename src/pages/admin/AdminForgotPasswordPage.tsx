import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Seo } from '@/components/seo/Seo';
import { useAuth } from '@/context/AuthContext';
import { Spinner } from '@/components/ui/Spinner';

export function AdminForgotPasswordPage() {
  const { requestPasswordReset, configError } = useAuth();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim()) {
      setError('Veuillez renseigner votre adresse e-mail.');
      return;
    }
    setSubmitting(true);
    const { error: resetError } = await requestPasswordReset(email);
    setSubmitting(false);
    if (resetError) {
      setError(resetError);
      return;
    }
    setSent(true);
  };

  return (
    <>
      <Seo title="Mot de passe oublié" description="Réinitialisation du mot de passe administrateur." noindex />
      <div className="min-h-screen bg-sand-50 flex flex-col">
        <div className="flex-1 flex items-center justify-center px-4 py-10">
          <div className="w-full max-w-[460px]">
            <div className="text-center mb-8">
              <Link to="/" className="inline-flex flex-col leading-none items-center">
                <span className="font-serif text-[30px] font-semibold tracking-[0.08em] text-navy-900">CENTRAL</span>
                <span className="mt-1.5 text-[10px] font-semibold tracking-[0.36em] uppercase text-sand-500">Immobilier</span>
              </Link>
              <p className="mt-6 text-[11px] font-semibold tracking-[0.2em] uppercase text-sand-500">Espace d'administration</p>
              <h1 className="mt-3 font-serif text-3xl sm:text-4xl text-navy-900">Mot de passe oublié</h1>
              <p className="mt-4 text-sand-600 leading-relaxed">
                Saisissez votre adresse e-mail pour recevoir un lien de réinitialisation.
              </p>
            </div>

            <div className="bg-white border border-sand-200 p-6 sm:p-8 shadow-soft">
              {sent ? (
                <div className="text-center py-4">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E3F1E8] text-[#2E7D57] mb-4">
                    <CheckCircle2 size={24} />
                  </div>
                  <h2 className="font-serif text-2xl text-navy-900">E-mail envoyé</h2>
                  <p className="mt-3 text-sand-600 leading-relaxed text-sm">
                    Si un compte correspond à <span className="font-medium text-navy-900">{email}</span>, un lien de réinitialisation vous a été envoyé. Vérifiez votre boîte de réception et vos spams.
                  </p>
                  <p className="mt-4 text-sand-500 text-sm leading-relaxed">
                    Le lien vous renverra vers cette page pour choisir un nouveau mot de passe.
                  </p>
                </div>
              ) : (
                <form onSubmit={onSubmit} className="space-y-5">
                  {error && (
                    <div className="border border-[#F0D2CE] bg-[#FBEAE8] px-4 py-3 text-sm text-[#8E332A] leading-relaxed">
                      {error}
                    </div>
                  )}
                  <div>
                    <label htmlFor="reset-email" className="input-label">Adresse e-mail</label>
                    <input
                      id="reset-email"
                      type="email"
                      className="input-field"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="vous@exemple.com"
                      autoComplete="email"
                      required
                    />
                  </div>
                  <button type="submit" className="btn-primary w-full" disabled={submitting || !!configError}>
                    {submitting ? <Spinner size={16} /> : <Mail size={16} />}
                    {submitting ? 'Envoi…' : 'Envoyer le lien'}
                  </button>
                </form>
              )}
            </div>

            <p className="mt-6 text-center text-sm text-sand-500">
              <Link to="/admin/login" className="inline-flex items-center gap-2 hover:text-navy-900 transition-colors">
                <ArrowLeft size={14} />
                Retour à la connexion
              </Link>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
