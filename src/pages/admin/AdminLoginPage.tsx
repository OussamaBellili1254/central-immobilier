import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { Seo } from '@/components/seo/Seo';
import { useAuth } from '@/context/AuthContext';
import { Spinner } from '@/components/ui/Spinner';

export function AdminLoginPage() {
  const { signIn, isAdmin, user, loading, configError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const from = (location.state as { from?: string } | null)?.from || '/admin';
  const reason = (location.state as { reason?: string } | null)?.reason;

  useEffect(() => {
    if (reason === 'forbidden') {
      setError("Ce compte n'a pas accès à l'espace d'administration.");
    }
  }, [reason]);

  if (loading) {
    return (
      <div className="min-h-screen bg-sand-50 flex items-center justify-center">
        <Spinner size={28} className="text-navy-900" />
      </div>
    );
  }

  if (user && isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError('Veuillez renseigner votre e-mail et votre mot de passe.');
      return;
    }
    setSubmitting(true);
    const { error: signInError } = await signIn(email, password);
    setSubmitting(false);
    if (signInError) {
      setError(signInError);
      return;
    }
    navigate(from, { replace: true });
  };

  return (
    <>
      <Seo title="Connexion administrateur" description="Espace d'administration CENTRAL IMMOBILIER." noindex />
      <div className="min-h-screen bg-sand-50 flex flex-col">
        <div className="flex-1 flex items-center justify-center px-4 py-10">
          <div className="w-full max-w-[460px]">
            <div className="text-center mb-8">
              <Link to="/" className="inline-flex flex-col leading-none items-center">
                <span className="font-serif text-[30px] font-semibold tracking-[0.08em] text-navy-900">CENTRAL</span>
                <span className="mt-1.5 text-[10px] font-semibold tracking-[0.36em] uppercase text-sand-500">Immobilier</span>
              </Link>
              <p className="mt-6 text-[11px] font-semibold tracking-[0.2em] uppercase text-sand-500">Espace d'administration</p>
              <h1 className="mt-3 font-serif text-3xl sm:text-4xl text-navy-900">Connexion</h1>
            </div>

            <div className="bg-white border border-sand-200 p-6 sm:p-8 shadow-soft">
              <form onSubmit={onSubmit} className="space-y-5">
                {error && (
                  <div className="border border-[#F0D2CE] bg-[#FBEAE8] px-4 py-3 text-sm text-[#8E332A] leading-relaxed">
                    {error}
                  </div>
                )}

                <div>
                  <label htmlFor="admin-email" className="input-label">Adresse e-mail</label>
                  <input
                    id="admin-email"
                    type="email"
                    className="input-field"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="vous@exemple.com"
                    autoComplete="email"
                    required
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between gap-4 mb-2">
                    <label htmlFor="admin-password" className="input-label mb-0">Mot de passe</label>
                    <Link to="/admin/mot-de-passe-oublie" className="text-[12px] text-sand-600 hover:text-navy-900 transition-colors">
                      Mot de passe oublié ?
                    </Link>
                  </div>
                  <div className="relative">
                    <input
                      id="admin-password"
                      type={showPassword ? 'text' : 'password'}
                      className="input-field pr-12"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Votre mot de passe"
                      autoComplete="current-password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center text-sand-500 hover:text-navy-900"
                      aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <button type="submit" className="btn-primary w-full" disabled={submitting}>
                  {submitting ? <Spinner size={16} /> : <Lock size={16} />}
                  {submitting ? 'Connexion…' : 'Se connecter'}
                </button>
              </form>
            </div>

            <p className="mt-6 text-center text-sm text-sand-500">
              <Link to="/" className="hover:text-navy-900 transition-colors">
                ← Retour au site
              </Link>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
