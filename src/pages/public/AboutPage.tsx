import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Handshake, MapPin, Eye } from 'lucide-react';
import { Seo } from '@/components/seo/Seo';
import { buildBreadcrumbSchema, buildOrganizationSchema, buildWebPageSchema } from '@/lib/seo';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { Reveal, Stagger, StaggerItem } from '@/components/motion/reveal';

export function AboutPage() {
  const { settings } = useSiteSettings();
  const description =
    "Découvrez CENTRAL IMMOBILIER, agence immobilière en Tunisie. Une équipe engagée pour accompagner vos projets de vente, d'achat et de location avec confiance, rigueur et expertise du marché local.";

  return (
    <>
      <Seo
        title="À propos — Agence immobilière en Tunisie"
        description={description}
        canonical="/a-propos"
        structuredData={[
          buildOrganizationSchema(settings),
          buildWebPageSchema({
            name: 'À propos de CENTRAL IMMOBILIER',
            description,
            path: '/a-propos',
            type: 'AboutPage',
          }),
          buildBreadcrumbSchema([
            { name: 'Accueil', path: '/' },
            { name: 'À propos', path: '/a-propos' },
          ]),
        ]}
      />

      <section className="bg-navy-900 text-white py-14 sm:py-16 lg:py-20 relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: 'linear-gradient(135deg, #fff 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
        <div className="container-page relative">
          <Reveal>
            <p className="eyebrow eyebrow-light">À propos</p>
            <h1 className="mt-5 font-serif text-4xl sm:text-5xl lg:text-[3.5rem] leading-tight max-w-3xl">
              Une agence immobilière fondée sur la confiance.
            </h1>
            <p className="mt-5 text-white/72 text-[17px] leading-relaxed max-w-2xl">
              CENTRAL IMMOBILIER accompagne les particuliers et les professionnels en Tunisie dans leurs projets de vente, d'achat et de location.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="bg-white">
        <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[520px]">
          <Reveal className="relative min-h-[340px] lg:min-h-full overflow-hidden" x={-24} y={0} duration={0.9}>
            <img
              src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=1400&auto=format&fit=crop"
              alt="Architecture contemporaine"
              className="absolute inset-0 h-full w-full object-cover"
              loading="lazy"
            />
          </Reveal>
          <div className="flex items-center">
            <Reveal className="w-full px-6 sm:px-10 lg:px-16 xl:px-20 py-14 lg:py-20 max-w-2xl" delay={0.1}>
              <p className="eyebrow">Notre vision</p>
              <h2 className="heading-section mt-5 text-3xl sm:text-4xl">
                L'immobilier, avec exigence et proximité.
              </h2>
              <p className="mt-6 text-[17px] leading-relaxed text-sand-600">
                Chez CENTRAL IMMOBILIER, nous croyons qu'un projet immobilier ne se résume pas à une transaction. C'est une étape de vie importante qui mérite écoute, clarté et accompagnement.
              </p>
              <p className="mt-4 text-[17px] leading-relaxed text-sand-600">
                Notre mission est de mettre en relation les bonnes personnes avec les bons biens, en s'appuyant sur une connaissance réelle du marché tunisien et un engagement constant envers la qualité de service.
              </p>
              <p className="mt-4 text-[17px] leading-relaxed text-sand-600">
                Que vous recherchiez un appartement, une villa, un local professionnel ou un terrain, nous vous accompagnons avec la même rigueur et la même attention.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section-pad bg-sand-50">
        <div className="container-page">
          <Reveal className="max-w-2xl mb-12 lg:mb-14">
            <p className="eyebrow">Nos valeurs</p>
            <h2 className="heading-section mt-5 text-3xl sm:text-4xl lg:text-[2.75rem]">
              Ce qui guide notre travail
            </h2>
          </Reveal>
          <Stagger className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4" stagger={0.1}>
            <StaggerItem className="h-full"><ValueCard icon={ShieldCheck} title="Confiance" description="Une relation transparente, des conseils honnêtes et un engagement sincère envers vos intérêts." /></StaggerItem>
            <StaggerItem className="h-full"><ValueCard icon={Eye} title="Rigueur" description="Chaque bien est présenté avec soin et chaque démarche est suivie avec sérieux." /></StaggerItem>
            <StaggerItem className="h-full"><ValueCard icon={MapPin} title="Expertise locale" description="Une connaissance du terrain qui nous permet de vous orienter avec justesse." /></StaggerItem>
            <StaggerItem className="h-full"><ValueCard icon={Handshake} title="Accompagnement" description="Un suivi personnalisé, de la première prise de contact jusqu'à la conclusion de votre projet." /></StaggerItem>
          </Stagger>
        </div>
      </section>

      <section className="section-pad bg-white">
        <div className="container-page">
          <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-7">
              <p className="eyebrow">Nos services</p>
              <h2 className="heading-section mt-5 text-3xl sm:text-4xl lg:text-[2.75rem]">
                Un accompagnement complet pour chaque projet.
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-[17px] leading-relaxed text-sand-600">
                Nous intervenons sur l'ensemble des besoins immobiliers, pour les particuliers comme pour les professionnels.
              </p>
            </div>
          </Reveal>

          <Stagger className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-px bg-sand-200 border border-sand-200" stagger={0.12}>
            <StaggerItem className="h-full">
              <ServiceBlock number="01" title="Achat & location" description="Trouvez le bien qui correspond à vos critères grâce à une sélection rigoureuse et un accompagnement personnalisé." link="/biens" linkLabel="Voir nos biens" />
            </StaggerItem>
            <StaggerItem className="h-full">
              <ServiceBlock number="02" title="Vente de votre bien" description="Confiez-nous votre propriété pour bénéficier d'une mise en valeur professionnelle et d'un suivi sérieux." link="/confier-mon-bien" linkLabel="Confier mon bien" />
            </StaggerItem>
            <StaggerItem className="h-full">
              <ServiceBlock number="03" title="Conseil & accompagnement" description="Bénéficiez de notre regard expert sur le marché pour prendre les bonnes décisions au bon moment." link="/contact" linkLabel="Nous contacter" />
            </StaggerItem>
          </Stagger>
        </div>
      </section>

      <section className="relative py-20 lg:py-24 overflow-hidden bg-navy-900">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1800&auto=format&fit=crop"
            alt="Villa contemporaine"
            className="h-full w-full object-cover"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-navy-950/72" />
        </div>
        <div className="relative container-page">
          <Reveal className="max-w-2xl">
            <p className="eyebrow eyebrow-light">Travaillons ensemble</p>
            <h2 className="mt-5 font-serif text-3xl sm:text-4xl lg:text-5xl leading-tight text-white">
              Votre prochain projet commence ici.
            </h2>
            <p className="mt-6 text-[17px] leading-relaxed text-white/75">
              Contactez CENTRAL IMMOBILIER pour discuter de votre projet en toute confiance.
            </p>
            <div className="mt-10">
              <Link to="/contact" className="btn-light group/cta">
                <span>Prendre contact</span>
                <ArrowRight size={16} className="transition-transform duration-300 group-hover/cta:translate-x-1" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}

function ValueCard({ icon: Icon, title, description }: { icon: typeof ShieldCheck; title: string; description: string }) {
  return (
    <div className="bg-white border border-sand-200 p-7 h-full">
      <div className="flex h-12 w-12 items-center justify-center bg-sand-100 text-navy-900">
        <Icon size={22} strokeWidth={1.4} />
      </div>
      <h3 className="mt-6 font-serif text-2xl text-navy-900">{title}</h3>
      <p className="mt-3 text-[15px] leading-relaxed text-sand-600">{description}</p>
    </div>
  );
}

function ServiceBlock({
  number,
  title,
  description,
  link,
  linkLabel,
}: {
  number: string;
  title: string;
  description: string;
  link: string;
  linkLabel: string;
}) {
  return (
    <div className="bg-white p-8 lg:p-10 flex flex-col h-full">
      <p className="text-[12px] font-semibold tracking-[0.16em] text-gold-500">{number}</p>
      <h3 className="mt-5 font-serif text-2xl text-navy-900">{title}</h3>
      <p className="mt-4 text-[15px] leading-relaxed text-sand-600 flex-1">{description}</p>
      <Link
        to={link}
        className="mt-8 inline-flex items-center gap-2 text-[13px] font-semibold tracking-[0.08em] uppercase text-navy-900 hover:text-navy-700 transition-colors group"
      >
        {linkLabel}
        <ArrowRight size={15} className="transition-transform duration-300 group-hover:translate-x-1" />
      </Link>
    </div>
  );
}
