import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Home,
  KeyRound,
  CheckCircle2,
  BadgeDollarSign,
  Handshake,
  MessageSquare,
  ArrowRight,
  Plus,
  Clock,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { cn, formatDateShort, formatRelativeDate } from '@/lib/format';
import { CATEGORY_MAP, TRANSACTION_LABEL, INQUIRY_STATUS_LABEL } from '@/lib/constants';
import type { Inquiry } from '@/types';
import { PageLoader } from '@/components/ui/Spinner';
import { CountUp } from '@/components/motion/reveal';

interface Stats {
  total: number;
  forSale: number;
  forRent: number;
  available: number;
  sold: number;
  rented: number;
  newInquiries: number;
  totalInquiries: number;
}

export function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentInquiries, setRecentInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [
          totalRes,
          saleRes,
          rentRes,
          availableRes,
          soldRes,
          rentedRes,
          newInquiriesRes,
          totalInquiriesRes,
          recentRes,
        ] = await Promise.all([
          supabase.from('properties').select('id', { count: 'exact', head: true }),
          supabase.from('properties').select('id', { count: 'exact', head: true }).eq('transaction_type', 'vente'),
          supabase.from('properties').select('id', { count: 'exact', head: true }).eq('transaction_type', 'location'),
          supabase.from('properties').select('id', { count: 'exact', head: true }).eq('availability_status', 'available'),
          supabase.from('properties').select('id', { count: 'exact', head: true }).eq('availability_status', 'sold'),
          supabase.from('properties').select('id', { count: 'exact', head: true }).eq('availability_status', 'rented'),
          supabase.from('inquiries').select('id', { count: 'exact', head: true }).eq('status', 'new'),
          supabase.from('inquiries').select('id', { count: 'exact', head: true }),
          supabase
            .from('inquiries')
            .select('*, property:properties(id,title,slug)')
            .order('created_at', { ascending: false })
            .limit(5),
        ]);

        if (cancelled) return;

        // If any query failed due to missing tables, show a friendly message
        const firstError = [totalRes, saleRes, rentRes, availableRes, soldRes, rentedRes, newInquiriesRes, totalInquiriesRes]
          .map((r) => r.error)
          .find(Boolean);
        if (firstError) {
          console.error('[dashboard]', firstError);
          setError("Impossible de charger les statistiques. Vérifiez que la base de données Supabase est bien configurée.");
        }

        setStats({
          total: totalRes.count ?? 0,
          forSale: saleRes.count ?? 0,
          forRent: rentRes.count ?? 0,
          available: availableRes.count ?? 0,
          sold: soldRes.count ?? 0,
          rented: rentedRes.count ?? 0,
          newInquiries: newInquiriesRes.count ?? 0,
          totalInquiries: totalInquiriesRes.count ?? 0,
        });

        if (!recentRes.error && recentRes.data) {
          setRecentInquiries(recentRes.data as unknown as Inquiry[]);
        }
      } catch (err) {
        console.error(err);
        if (!cancelled) setError('Une erreur est survenue lors du chargement du tableau de bord.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  if (loading) return <PageLoader label="Chargement du tableau de bord…" />;

  return (
    <div className="space-y-8">
      {error && (
        <div className="border border-[#F0D2CE] bg-[#FBEAE8] px-5 py-4 text-sm text-[#8E332A] leading-relaxed">
          {error}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Total des biens"
          value={stats?.total ?? 0}
          icon={Building2}
          tone="navy"
          href="/admin/biens"
        />
        <StatCard
          label="Biens en vente"
          value={stats?.forSale ?? 0}
          icon={BadgeDollarSign}
          tone="sand"
          href="/admin/biens?transaction=vente"
        />
        <StatCard
          label="Biens en location"
          value={stats?.forRent ?? 0}
          icon={KeyRound}
          tone="sand"
          href="/admin/biens?transaction=location"
        />
        <StatCard
          label="Nouvelles demandes"
          value={stats?.newInquiries ?? 0}
          icon={MessageSquare}
          tone={stats?.newInquiries ? 'accent' : 'sand'}
          href="/admin/demandes"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MiniStat label="Disponibles" value={stats?.available ?? 0} icon={CheckCircle2} color="text-[#2E7D57]" />
        <MiniStat label="Vendus" value={stats?.sold ?? 0} icon={Handshake} color="text-[#A4553A]" />
        <MiniStat label="Loués" value={stats?.rented ?? 0} icon={Home} color="text-[#8A6A3D]" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Quick actions */}
        <div className="xl:col-span-4">
          <div className="bg-white border border-sand-200 p-6 h-full">
            <h2 className="font-serif text-2xl text-navy-900">Actions rapides</h2>
            <p className="mt-2 text-sm text-sand-600">Accédez rapidement aux tâches courantes.</p>
            <div className="mt-6 space-y-3">
              <QuickAction to="/admin/biens/nouveau" icon={Plus} label="Ajouter un bien" primary />
              <QuickAction to="/admin/biens" icon={Building2} label="Gérer les biens" />
              <QuickAction to="/admin/demandes" icon={MessageSquare} label="Voir les demandes" badge={stats?.newInquiries || undefined} />
              <QuickAction to="/admin/parametres" icon={Home} label="Paramètres du site" />
            </div>
          </div>
        </div>

        {/* Recent inquiries */}
        <div className="xl:col-span-8">
          <div className="bg-white border border-sand-200 h-full">
            <div className="flex items-center justify-between gap-4 px-6 py-5 border-b border-sand-200">
              <div>
                <h2 className="font-serif text-2xl text-navy-900">Demandes récentes</h2>
                <p className="mt-1 text-sm text-sand-600">Les derniers messages reçus depuis le site.</p>
              </div>
              <Link
                to="/admin/demandes"
                className="inline-flex items-center gap-2 text-[13px] font-semibold tracking-[0.04em] text-navy-900 hover:text-navy-700"
              >
                Tout voir
                <ArrowRight size={15} />
              </Link>
            </div>

            {recentInquiries.length === 0 ? (
              <div className="px-6 py-14 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-sand-100 text-sand-500 mb-4">
                  <MessageSquare size={22} strokeWidth={1.5} />
                </div>
                <p className="font-medium text-navy-900">Aucune demande pour le moment</p>
                <p className="mt-2 text-sm text-sand-600 max-w-sm mx-auto">
                  Les demandes envoyées depuis les formulaires du site apparaîtront ici.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-sand-100">
                {recentInquiries.map((inq) => (
                  <div key={inq.id} className="px-6 py-4 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-medium text-navy-900 truncate">{inq.full_name}</p>
                        <InquiryStatusPill status={inq.status} />
                      </div>
                      <p className="mt-1 text-sm text-sand-600 truncate">
                        {inq.property?.title ? `Bien : ${inq.property.title}` : inq.inquiry_type === 'estimation' ? 'Demande d\'estimation' : 'Demande de contact'}
                      </p>
                      <p className="mt-1 text-xs text-sand-500 line-clamp-1">{inq.message}</p>
                    </div>
                    <div className="flex-shrink-0 text-right">
                      <p className="text-xs text-sand-500 whitespace-nowrap">{formatRelativeDate(inq.created_at)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  tone,
  href,
}: {
  label: string;
  value: number;
  icon: typeof Building2;
  tone: 'navy' | 'sand' | 'accent';
  href: string;
}) {
  return (
    <Link
      to={href}
      className={cn(
        'block border p-6 transition-colors',
        tone === 'navy' && 'bg-navy-900 border-navy-900 text-white hover:bg-navy-800',
        tone === 'sand' && 'bg-white border-sand-200 text-navy-900 hover:border-sand-300',
        tone === 'accent' && 'bg-[#F8F3EA] border-[#E8DCC8] text-navy-900 hover:border-[#D9C9AA]'
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className={cn('text-[11px] font-semibold tracking-[0.16em] uppercase', tone === 'navy' ? 'text-white/60' : 'text-sand-500')}>
            {label}
          </p>
          <p className="mt-4 font-serif text-4xl leading-none"><CountUp value={value} /></p>
        </div>
        <div
          className={cn(
            'flex h-11 w-11 items-center justify-center rounded-full',
            tone === 'navy' ? 'bg-white/10 text-white' : 'bg-sand-100 text-navy-900'
          )}
        >
          <Icon size={20} strokeWidth={1.5} />
        </div>
      </div>
    </Link>
  );
}

function MiniStat({ label, value, icon: Icon, color }: { label: string; value: number; icon: typeof Building2; color: string }) {
  return (
    <div className="bg-white border border-sand-200 px-5 py-4 flex items-center gap-4">
      <div className={cn('flex h-10 w-10 items-center justify-center rounded-full bg-sand-50', color)}>
        <Icon size={18} strokeWidth={1.5} />
      </div>
      <div>
        <p className="text-xl font-semibold text-navy-900 leading-none"><CountUp value={value} /></p>
        <p className="mt-1 text-sm text-sand-600">{label}</p>
      </div>
    </div>
  );
}

function QuickAction({ to, icon: Icon, label, primary, badge }: { to: string; icon: typeof Building2; label: string; primary?: boolean; badge?: number }) {
  return (
    <Link
      to={to}
      className={cn(
        'flex items-center justify-between gap-4 px-4 py-3.5 border transition-colors',
        primary
          ? 'bg-navy-900 border-navy-900 text-white hover:bg-navy-800'
          : 'bg-white border-sand-200 text-navy-900 hover:border-sand-300 hover:bg-sand-50'
      )}
    >
      <span className="flex items-center gap-3">
        <Icon size={18} strokeWidth={1.5} />
        <span className="text-sm font-medium">{label}</span>
      </span>
      <span className="flex items-center gap-2">
        {badge ? (
          <span className={cn('inline-flex min-w-5 h-5 items-center justify-center rounded-full px-1.5 text-[10px] font-bold', primary ? 'bg-white text-navy-900' : 'bg-navy-900 text-white')}>
            {badge}
          </span>
        ) : null}
        <ArrowRight size={15} className={primary ? 'text-white/70' : 'text-sand-400'} />
      </span>
    </Link>
  );
}

function InquiryStatusPill({ status }: { status: Inquiry['status'] }) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 text-[10px] font-semibold tracking-[0.06em] uppercase rounded-[2px]',
        status === 'new' && 'bg-[#EDF3FA] text-[#2F5E8A]',
        status === 'contacted' && 'bg-[#FBF3E3] text-[#A86500]',
        status === 'completed' && 'bg-[#EDF7F1] text-[#2E7D57]'
      )}
    >
      {INQUIRY_STATUS_LABEL[status]}
    </span>
  );
}
