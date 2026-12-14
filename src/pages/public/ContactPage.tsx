import { useState } from 'react';
import { Phone, Mail, MapPin, MessageCircle, Clock, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Seo } from '@/components/seo/Seo';
import { buildBreadcrumbSchema, buildOrganizationSchema, buildWebPageSchema } from '@/lib/seo';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { supabase } from '@/lib/supabase';
import { getWhatsAppLink, getTelLink, getMailtoLink } from '@/lib/format';
import { Reveal } from '@/components/motion/reveal';

export function ContactPage() {
  const { settings } = useSiteSettings();
  const description =
    "Contactez CENTRAL IMMOBILIER pour votre projet immobilier en Tunisie. Achat, vente ou location : notre équipe vous répond par téléphone, WhatsApp ou formulaire de contact.";
  return (
    <>
      <Seo
        title="Contact — Agence immobilière en Tunisie"
        description={description}
        canonical="/contact"
        structuredData={[
          buildOrganizationSchema(settings),
          buildWebPageSchema({
            name: 'Contacter CENTRAL IMMOBILIER',
            description,
            path: '/contact',
            type: 'ContactPage',
          }),
          buildBreadcrumbSchema([
            { name: 'Accueil', path: '/' },
            { name: 'Contact', path: '/contact' },
          ]),
        ]}
      />

      <section className="bg-navy-900 text-white py-14 sm:py-16 lg:py-20 relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: 'linear-gradient(135deg, #fff 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
        <div className="container-page relative">
          <Reveal>
            <p className="eyebrow eyebrow-light">Contact</p>
            <h1 className="mt-5 font-serif text-4xl sm:text-5xl lg:text-[3.5rem] leading-tight">
              Parlons de votre projet
            </h1>
            <p className="mt-5 text-white/72 text-[17px] leading-relaxed max-w-2xl">
              Une question, un projet d'achat, de vente ou de location ? Notre équipe vous accompagne avec réactivité et discrétion.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section-pad bg-sand-50">
        <div className="container-page">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Contact info */}
            <Reveal className="lg:col-span-5">
              <p className="eyebrow">Nos coordonnées</p>
              <h2 className="heading-section mt-5 text-3xl sm:text-4xl">
                Restons en contact
              </h2>
              <p className="mt-5 text-[16px] leading-relaxed text-sand-600">
                Contactez-nous par téléphone, WhatsApp ou e-mail. Nous vous répondrons dans les meilleurs délais.
              </p>

              <div className="mt-10 space-y-6">
                <ContactInfoRow
                  icon={Phone}
                  label="Téléphone"
                  value={settings.phone}
                  href={getTelLink(settings.phone)}
                />
                <ContactInfoRow
                  icon={MessageCircle}
                  label="WhatsApp"
                  value={settings.whatsapp}
                  href={getWhatsAppLink(settings.whatsapp, 'Bonjour CENTRAL IMMOBILIER, je souhaite avoir plus d\'informations.')}
                  external
                />
                <ContactInfoRow
                  icon={Mail}
                  label="E-mail"
                  value={settings.email}
                  href={getMailtoLink(settings.email)}
                />
                <ContactInfoRow
                  icon={MapPin}
                  label="Adresse"
                  value={`${settings.address}${settings.city && settings.city !== settings.address ? `, ${settings.city}` : ''}`}
                />
                <ContactInfoRow
                  icon={Clock}
                  label="Disponibilité"
                  value="Du lundi au samedi — sur rendez-vous"
                />
              </div>

              <div className="mt-10 p-6 bg-navy-900 text-white">
                <p className="font-serif text-2xl">Vous souhaitez vendre ou louer votre bien ?</p>
                <p className="mt-3 text-white/70 text-[15px] leading-relaxed">
                  Confiez-nous votre bien et bénéficiez d'un accompagnement professionnel de la mise en valeur jusqu'à la signature.
                </p>
                <a
                  href="/confier-mon-bien"
                  className="mt-6 inline-flex items-center gap-2 text-[13px] font-semibold tracking-[0.08em] uppercase text-white border-b border-white/30 pb-1 hover:border-white transition-colors"
                >
                  Confier mon bien
                  <ArrowRight size={15} />
                </a>
              </div>
            </Reveal>

            {/* Form */}
            <div className="lg:col-span-7">
              <Reveal delay={0.1}>
                <div className="bg-white border border-sand-200 p-6 sm:p-8 lg:p-10">
                  <p className="font-serif text-2xl sm:text-3xl text-navy-900">Envoyez-nous un message</p>
                  <p className="mt-3 text-sand-600 leading-relaxed">
                    Remplissez le formulaire ci-dessous et nous vous recontacterons rapidement.
                  </p>
                  <ContactForm />
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function ContactInfoRow({
  icon: Icon,
  label,
  value,
  href,
  external,
}: {
  icon: typeof Phone;
  label: string;
  value: string;
  href?: string;
  external?: boolean;
}) {
  const content = (
    <>
      <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center bg-white border border-sand-200 text-navy-900">
        <Icon size={18} strokeWidth={1.5} />
      </div>
      <div>
        <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-sand-500">{label}</p>
        <p className="mt-1 text-[15px] text-navy-900 break-words">{value}</p>
      </div>
    </>
  );

  if (href) {
    return (
      <a
        href={href}
        target={external ? '_blank' : undefined}
        rel={external ? 'noopener noreferrer' : undefined}
        className="flex items-start gap-4 group"
      >
        {content}
      </a>
    );
  }
  return <div className="flex items-start gap-4">{content}</div>;
}

function ContactForm() {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!fullName.trim() || !phone.trim() || !message.trim()) {
      setError('Veuillez renseigner votre nom, votre téléphone et votre message.');
      return;
    }
    setSubmitting(true);
    try {
      const { error: insertError } = await supabase.from('inquiries').insert({
        full_name: fullName.trim(),
        phone: phone.trim(),
        email: email.trim() || null,
        message: message.trim(),
        inquiry_type: 'contact',
        status: 'new',
        source_page: '/contact',
      });
      if (insertError) throw insertError;
      setSuccess(true);
      setFullName('');
      setPhone('');
      setEmail('');
      setMessage('');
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
        <h3 className="font-serif text-2xl text-navy-900">Message envoyé</h3>
        <p className="mt-3 text-sand-600 leading-relaxed max-w-md mx-auto">
          Merci pour votre prise de contact. L'équipe CENTRAL IMMOBILIER vous répondra dans les meilleurs délais.
        </p>
        <button type="button" onClick={() => setSuccess(false)} className="btn-outline mt-7">
          Envoyer un autre message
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
          <label htmlFor="c-name" className="input-label">Nom complet <span className="text-[#B83D2E]">*</span></label>
          <input id="c-name" className="input-field" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Votre nom" required autoComplete="name" />
        </div>
        <div>
          <label htmlFor="c-phone" className="input-label">Téléphone <span className="text-[#B83D2E]">*</span></label>
          <input id="c-phone" type="tel" className="input-field" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+216 ..." required autoComplete="tel" />
        </div>
      </div>
      <div>
        <label htmlFor="c-email" className="input-label">E-mail</label>
        <input id="c-email" type="email" className="input-field" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="vous@exemple.com" autoComplete="email" />
      </div>
      <div>
        <label htmlFor="c-message" className="input-label">Message <span className="text-[#B83D2E]">*</span></label>
        <textarea id="c-message" className="input-field" rows={6} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Décrivez votre projet ou votre demande..." required />
      </div>
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-2">
        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? 'Envoi en cours…' : 'Envoyer le message'}
        </button>
        <p className="text-[12px] text-sand-500 leading-relaxed">
          Vos informations restent confidentielles.
        </p>
      </div>
    </form>
  );
}
