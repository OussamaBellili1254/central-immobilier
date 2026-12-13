import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, CheckCircle2, KeyRound } from 'lucide-react';
import { Seo } from '@/components/seo/Seo';
import { useAuth } from '@/context/AuthContext';
import { Spinner } from '@/components/ui/Spinner';
import { supabase } from '@/lib/supabase';

export function AdminResetPasswordPage() {
  const { updatePassword, session, loading, configError } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  // Supabase may process the recovery hash asynchronously.
  // Listen for PASSWORD_RECOVERY or just check for an existing session.
  useEffect(() => {
    if (session) {
      setReady(true);
      return;
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, newSession) => {
      if (event === 'PASSWORD_RECOVERY' || (event === 'SIGNED_IN' && newSession)) {
        setReady(true);
      }
    });

    // Give Supabase a moment to parse the URL hash
    const timer = window.setTimeout(() => {
      // if still no session, we stay not ready (link may be invalid)
    }, 1500);

    return () => {
      subscription.unsubscribe();
      window.clearTimeout(timer);
    };
  }, [session]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères.');
      return;
    }
    if (password !== confirm) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }
    setSubmitting(true);
    const { error: updateError } = await updatePassword(password);
    setSubmitting(false);
    if (updateError) {
      setError(updateError);
      return;
    }
    setSuccess(true);
    window.setTimeout(() => navigate('/admin', { replace: true }), 1800);
  };

  return (
    <>
      <Seo title="Nouveau mot de passe" description="Définir un nouveau mot de passe administrateur." noindex />
      <div className="min-h-screen bg-sand-50 flex flex-col">
        <div className="flex-1 flex items-center justify-center px-4 py-10">
          <div className="w-full max-w-[460px]">
            <div className="text-center mb-8">
              <Link to="/" className="inline-flex flex-col leading-none items-center">
                <span className="font-serif text-[30px] font-semibold tracking-[0.08em] text-navy-900">CENTRAL</span>
                <span className="mt-1.5 text-[10px] font-semibold tracking-[0.36em] uppercase text-sand-500">Immobilier</span>
              </Link>
              <p className="mt-6 text-[11px] font-semibold tracking-[0.2em] uppercase text-sand-500">Espace d'administration</p>
              <h1 className="mt-3 font-serif text-3xl sm:text-4xl text-navy-900">Nouveau mot de passe</h1>
            </div>

            <div className="bg-white border border-sand-200 p-6 sm:p-8 shadow-soft">
              {loading ? (
                <div className="py-8 flex justify-center">
                  <Spinner size={24} className="text-navy-900" />
                </div>
              ) : success ? (
                <div className="text-center py-4">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E3F1E8] text-[#2E7D57] mb-4">
                    <CheckCircle2 size={24} />
                  </div>
                  <h2 className="font-serif text-2xl text-navy-900">Mot de passe mis à jour</h2>
                  <p className="mt-3 text-sand-600 leading-relaxed text-sm">
                    Votre mot de passe a été modifié avec succès. Vous allez être redirigé vers l'administration.
                  </p>
                </div>
              ) : !ready && !session ? (
                <div className="py-4">
                  {configError ? (
                    <div className="border border-[#F0D2CE] bg-[#FBEAE8] px-4 py-4 text-sm text-[#8E332A] leading-relaxed">
                      <p className="font-medium mb-1">Configuration requise</p>
                      <p>{configError}</p>
                    </div>
                  ) : (
                    <div className="border border-[#F3E6C8] bg-[#FBF7EE] px-4 py-4 text-sm text-[#7A5A1A] leading-relaxed">
                      <p className="font-medium text-navy-900 mb-1">Lien invalide ou expiré</p>
                      <p>
                        Ce lien de réinitialisation n'est pas valide ou a expiré. Veuillez demander un nouveau lien.
                      </p>
                    </div>
                  )}
                  <Link to="/admin/mot-de-passe-oublie" className="btn-primary w-full mt-6">
                    Demander un nouveau lien
                  </Link>
                </div>
              ) : (
                <form onSubmit={onSubmit} className="space-y-5">
                  {configError && (
                    <div className="border border-[#F0D2CE] bg-[#FBEAE8] px-4 py-3 text-sm text-[#8E332A] leading-relaxed">
                      <p className="font-medium mb-1">Configuration requise</p>
                      <p>{configError}</p>
                    </div>
                  )}
                  {error && !configError && (
                    <div className="border border-[#F0D2CE] bg-[#FBEAE8] px-4 py-3 text-sm text-[#8E332A] leading-relaxed">
                      {error}
                    </div>
                  )}
                  <div>
                    <label htmlFor="new-password" className="input-label">Nouveau mot de passe</label>
                    <div className="relative">
                      <input
                        id="new-password"
                        type={showPassword ? 'text' : 'password'}
                        className="input-field pr-12"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Au moins 8 caractères"
                        autoComplete="new-password"
                        required
                        minLength={8}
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
                  <div>
                    <label htmlFor="confirm-password" className="input-label">Confirmer le mot de passe</label>
                    <input
                      id="confirm-password"
                      type={showPassword ? 'text' : 'password'}
                      className="input-field"
                      value={confirm}
                      onChange={(e) => setConfirm(e.target.value)}
                      placeholder="Répétez le mot de passe"
                      autoComplete="new-password"
                      required
                      minLength={8}
                    />
                  </div>
                  <button type="submit" className="btn-primary w-full" disabled={submitting || !!configError}>
                    {submitting ? <Spinner size={16} /> : <KeyRound size={16} />}
                    {submitting ? 'Mise à jour…' : 'Mettre à jour le mot de passe'}
                  </button>
                </form>
              )}
            </div>

            <p className="mt-6 text-center text-sm text-sand-500">
              <Link to="/admin/login" className="hover:text-navy-900 transition-colors">
                ← Retour à la connexion
              </Link>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
