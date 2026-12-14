import { useState } from 'react';
import { CheckCircle2, ShieldCheck, Camera, Users, TrendingUp, FileText } from 'lucide-react';
import { Seo } from '@/components/seo/Seo';
import { buildBreadcrumbSchema, buildOrganizationSchema, buildWebPageSchema } from '@/lib/seo';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { supabase } from '@/lib/supabase';
import { CATEGORIES, CITIES, TRANSACTION_TYPES } from '@/lib/constants';
import { Reveal } from '@/components/motion/reveal';

export function ConfierMonBienPage() {
  const { settings } = useSiteSettings();
  const description =
    "Confiez la vente ou la location de votre bien à CENTRAL IMMOBILIER. Estimation, mise en valeur et accompagnement professionnel pour vendre ou louer en Tunisie.";
  return (
    <>
      <Seo
        title="Confier mon bien — Vente et location en Tunisie"
        description={description}
        canonical="/confier-mon-bien"
        structuredData={[
          buildOrganizationSchema(settings),
          buildWebPageSchema({
            name: 'Confier mon bien à CENTRAL IMMOBILIER',
            description,
            path: '/confier-mon-bien',
            type: 'WebPage',
          }),
          buildBreadcrumbSchema([
            { name: 'Accueil', path: '/' },
            { name: 'Confier mon bien', path: '/confier-mon-bien' },
          ]),
        ]}
      />

      <section className="bg-navy-900 text-white py-14 sm:py-16 lg:py-20 relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: 'linear-gradient(135deg, #fff 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
        <div className="container-page relative">
          <Reveal className="max-w-3xl">
            <p className="eyebrow eyebrow-light">Confier mon bien</p>
            <h1 className="mt-5 font-serif text-4xl sm:text-5xl lg:text-[3.5rem] leading-tight">
              Donnez à votre bien la visibilité qu'il mérite.
            </h1>
            <p className="mt-5 text-white/72 text-[17px] leading-relaxed max-w-2xl">
              Vente ou location, CENTRAL IMMOBILIER vous accompagne avec une approche professionnelle, discrète et efficace pour valoriser votre propriété.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section-pad bg-sand-50">
        <div className="container-page">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            <Reveal className="lg:col-span-5">
              <p className="eyebrow">Notre accompagnement</p>
              <h2 className="heading-section mt-5 text-3xl sm:text-4xl">
                Un suivi sérieux, de l'estimation à la signature.
              </h2>
              <p className="mt-5 text-[16px] leading-relaxed text-sand-600">
                Nous mettons notre expertise du marché tunisien au service de votre projet pour vous aider à vendre ou louer dans les meilleures conditions.
              </p>

              <div className="mt-10 space-y-6">
                <Benefit icon={TrendingUp} title="Estimation adaptée au marché" description="Une évaluation réaliste basée sur le marché local et les caractéristiques de votre bien." />
                <Benefit icon={Camera} title="Mise en valeur du bien" description="Un positionnement soigné pour présenter votre propriété sous son meilleur jour." />
                <Benefit icon={Users} title="Sélection des acquéreurs" description="Nous qualifions les demandes pour vous faire gagner du temps et de la sérénité." />
                <Benefit icon={FileText} title="Accompagnement jusqu'à la conclusion" description="Un suivi rigoureux à chaque étape, de la prise de contact à la finalisation." />
                <Benefit icon={ShieldCheck} title="Confidentialité & confiance" description="Vos informations et votre projet sont traités avec discrétion et professionnalisme." />
              </div>
            </Reveal>

            <div className="lg:col-span-7">
              <Reveal delay={0.1}>
                <div className="bg-white border border-sand-200 p-6 sm:p-8 lg:p-10">
                  <p className="font-serif text-2xl sm:text-3xl text-navy-900">Demande d'estimation / prise en charge</p>
                  <p className="mt-3 text-sand-600 leading-relaxed">
                    Décrivez votre bien en quelques lignes. Nous vous recontacterons rapidement pour en discuter.
                  </p>
                  <ConfierForm />
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function Benefit({ icon: Icon, title, description }: { icon: typeof TrendingUp; title: string; description: string }) {
  return (
    <div className="flex gap-4">
      <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center bg-white border border-sand-200 text-navy-900">
        <Icon size={19} strokeWidth={1.4} />
      </div>
      <div>
        <h3 className="font-medium text-navy-900">{title}</h3>
        <p className="mt-1.5 text-sm text-sand-600 leading-relaxed">{description}</p>
      </div>
    </div>
  );
}

function ConfierForm() {
  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    transaction: 'vente',
    category: '',
    city: '',
    surface: '',
    details: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (key: keyof typeof form, value: string) => setForm((p) => ({ ...p, [key]: value }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!form.fullName.trim() || !form.phone.trim()) {
      setError('Veuillez renseigner votre nom et votre numéro de téléphone.');
      return;
    }
    if (!form.category || !form.city) {
      setError('Veuillez indiquer le type de bien et la ville.');
      return;
    }

    const messageLines = [
      `Demande de prise en charge (${form.transaction === 'location' ? 'location' : 'vente'}).`,
      `Type de bien : ${CATEGORIES.find((c) => c.value === form.category)?.label || form.category}`,
      `Ville : ${form.city}`,
      form.surface ? `Surface approximative : ${form.surface} m²` : null,
      '',
      form.details.trim() ? `Détails : ${form.details.trim()}` : 'Aucun détail supplémentaire fourni.',
    ].filter((l) => l !== null);

    setSubmitting(true);
    try {
      const { error: insertError } = await supabase.from('inquiries').insert({
        full_name: form.fullName.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || null,
        message: messageLines.join('\n'),
        inquiry_type: 'estimation',
        status: 'new',
        source_page: '/confier-mon-bien',
      });
      if (insertError) throw insertError;
      setSuccess(true);
      setForm({ fullName: '', phone: '', email: '', transaction: 'vente', category: '', city: '', surface: '', details: '' });
    } catch (err) {
      console.error(err);
      setError("Une erreur est survenue lors de l'envoi. Veuillez réessayer ou nous appeler directement.");
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="mt-8 border border-[#D5E8DC] bg-[#F2F9F5] px-6 py-10 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E3F1E8] text-[#2E7D57] mb-4">
          <CheckCircle2 size={24} />
        </div>
        <h3 className="font-serif text-2xl text-navy-900">Demande envoyée</h3>
        <p className="mt-3 text-sand-600 leading-relaxed max-w-md mx-auto">
          Merci. Notre équipe a bien reçu votre demande et vous recontactera rapidement pour discuter de votre bien.
        </p>
        <button type="button" onClick={() => setSuccess(false)} className="btn-outline mt-7">
          Envoyer une autre demande
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 space-y-5">
      {error && (
        <div className="border border-[#F0D2CE] bg-[#FBEAE8] px-4 py-3 text-sm text-[#8E332A] leading-relaxed">
          {error}
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="cf-name" className="input-label">Nom complet <span className="text-[#B83D2E]">*</span></label>
          <input id="cf-name" className="input-field" value={form.fullName} onChange={(e) => set('fullName', e.target.value)} placeholder="Votre nom" required autoComplete="name" />
        </div>
        <div>
          <label htmlFor="cf-phone" className="input-label">Téléphone <span className="text-[#B83D2E]">*</span></label>
          <input id="cf-phone" type="tel" className="input-field" value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="+216 ..." required autoComplete="tel" />
        </div>
      </div>
      <div>
        <label htmlFor="cf-email" className="input-label">E-mail</label>
        <input id="cf-email" type="email" className="input-field" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="vous@exemple.com" autoComplete="email" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="cf-transaction" className="input-label">Vous souhaitez <span className="text-[#B83D2E]">*</span></label>
          <select id="cf-transaction" className="input-field" value={form.transaction} onChange={(e) => set('transaction', e.target.value)}>
            {TRANSACTION_TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.value === 'vente' ? 'Vendre' : 'Mettre en location'}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="cf-category" className="input-label">Type de bien <span className="text-[#B83D2E]">*</span></label>
          <select id="cf-category" className="input-field" value={form.category} onChange={(e) => set('category', e.target.value)} required>
            <option value="">Sélectionner</option>
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="cf-city" className="input-label">Ville <span className="text-[#B83D2E]">*</span></label>
          <select id="cf-city" className="input-field" value={form.city} onChange={(e) => set('city', e.target.value)} required>
            <option value="">Sélectionner</option>
            {CITIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="cf-surface" className="input-label">Surface approximative (m²)</label>
          <input id="cf-surface" type="number" min="0" className="input-field" value={form.surface} onChange={(e) => set('surface', e.target.value)} placeholder="Ex. 120" />
        </div>
      </div>
      <div>
        <label htmlFor="cf-details" className="input-label">Détails sur votre bien</label>
        <textarea id="cf-details" className="input-field" rows={5} value={form.details} onChange={(e) => set('details', e.target.value)} placeholder="Emplacement, nombre de pièces, état, prix souhaité, disponibilité..." />
      </div>
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-2">
        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? 'Envoi en cours…' : 'Envoyer ma demande'}
        </button>
        <p className="text-[12px] text-sand-500 leading-relaxed">
          Vos informations restent confidentielles et ne seront jamais partagées.
        </p>
      </div>
    </form>
  );
}
