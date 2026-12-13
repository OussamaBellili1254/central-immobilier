import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MessageCircle, Search, ExternalLink, Clock, Inbox } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Inquiry, InquiryStatus } from '@/types';
import { formatDateShort, formatRelativeDate, getTelLink, getMailtoLink, getWhatsAppLink, cn } from '@/lib/format';
import { INQUIRY_STATUS_LABEL } from '@/lib/constants';
import { PageLoader } from '@/components/ui/Spinner';
import { useToast } from '@/components/ui/Toast';

const STATUS_OPTIONS: { value: '' | InquiryStatus; label: string }[] = [
  { value: '', label: 'Tous les statuts' },
  { value: 'new', label: 'Nouveau' },
  { value: 'contacted', label: 'Contacté' },
  { value: 'completed', label: 'Clôturé' },
];

export function AdminInquiriesPage() {
  const { showToast } = useToast();
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'' | InquiryStatus>('');
  const [q, setQ] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchInquiries = async () => {
    setLoading(true);
    setError(null);
    try {
      let query = supabase
        .from('inquiries')
        .select('*, property:properties(id,title,slug)')
        .order('created_at', { ascending: false });

      if (statusFilter) query = query.eq('status', statusFilter);

      const { data, error: fetchError } = await query;
      if (fetchError) throw fetchError;
      setInquiries((data as unknown as Inquiry[]) || []);
    } catch (err) {
      console.error(err);
      setError('Impossible de charger les demandes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInquiries();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return inquiries;
    return inquiries.filter((i) => {
      return (
        i.full_name.toLowerCase().includes(term) ||
        i.phone.toLowerCase().includes(term) ||
        (i.email || '').toLowerCase().includes(term) ||
        i.message.toLowerCase().includes(term) ||
        (i.property?.title || '').toLowerCase().includes(term)
      );
    });
  }, [inquiries, q]);

  const counts = useMemo(() => {
    return {
      all: inquiries.length,
      new: inquiries.filter((i) => i.status === 'new').length,
      contacted: inquiries.filter((i) => i.status === 'contacted').length,
      completed: inquiries.filter((i) => i.status === 'completed').length,
    };
  }, [inquiries]);

  const updateStatus = async (id: string, status: InquiryStatus) => {
    setUpdatingId(id);
    try {
      const { error: updateError } = await supabase
        .from('inquiries')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', id);
      if (updateError) throw updateError;
      setInquiries((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
      showToast('Statut mis à jour.', 'success');
    } catch (err) {
      console.error(err);
      showToast('La mise à jour a échoué.', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatusSummary label="Total" value={counts.all} active={statusFilter === ''} onClick={() => setStatusFilter('')} />
        <StatusSummary label="Nouveaux" value={counts.new} active={statusFilter === 'new'} onClick={() => setStatusFilter('new')} tone="blue" />
        <StatusSummary label="Contactés" value={counts.contacted} active={statusFilter === 'contacted'} onClick={() => setStatusFilter('contacted')} tone="amber" />
        <StatusSummary label="Clôturés" value={counts.completed} active={statusFilter === 'completed'} onClick={() => setStatusFilter('completed')} tone="green" />
      </div>

      <div className="bg-white border border-sand-200 p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_220px]">
          <div className="relative">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sand-400" />
            <input
              type="text"
              className="input-field pl-10"
              placeholder="Rechercher par nom, téléphone, message..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <select className="input-field" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as '' | InquiryStatus)}>
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="border border-[#F0D2CE] bg-[#FBEAE8] px-5 py-4 text-sm text-[#8E332A] leading-relaxed">
          {error}
        </div>
      )}

      {loading ? (
        <PageLoader label="Chargement des demandes…" />
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-sand-200 px-6 py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sand-100 text-navy-900 mb-5">
            <Inbox size={24} strokeWidth={1.5} />
          </div>
          <h2 className="font-serif text-2xl text-navy-900">Aucune demande</h2>
          <p className="mt-3 text-sand-600 max-w-md mx-auto">
            {q || statusFilter ? 'Aucune demande ne correspond à ces critères.' : 'Les demandes reçues depuis le site apparaîtront ici.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((inq) => (
            <InquiryCard
              key={inq.id}
              inquiry={inq}
              busy={updatingId === inq.id}
              onStatusChange={(s) => updateStatus(inq.id, s)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function InquiryCard({
  inquiry,
  busy,
  onStatusChange,
}: {
  inquiry: Inquiry;
  busy: boolean;
  onStatusChange: (status: InquiryStatus) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const inq = inquiry;
  const property = inq.property as { id: string; title: string; slug: string } | null | undefined;

  return (
    <div className={cn('bg-white border border-sand-200', busy && 'opacity-60')}>
      <div className="p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <StatusPill status={inq.status} />
              <span className="text-[11px] tracking-[0.06em] uppercase text-sand-500">
                {inquiryTypeLabel(inq.inquiry_type)}
              </span>
              {inq.status === 'new' && <span className="h-2 w-2 rounded-full bg-[#3B7DDD]" />}
            </div>
            <h3 className="font-serif text-xl sm:text-2xl text-navy-900">{inq.full_name}</h3>
            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm text-sand-600">
              <a href={getTelLink(inq.phone)} className="inline-flex items-center gap-2 hover:text-navy-900">
                <Phone size={14} className="text-sand-400" />
                {inq.phone}
              </a>
              {inq.email && (
                <a href={getMailtoLink(inq.email)} className="inline-flex items-center gap-2 hover:text-navy-900 break-all">
                  <Mail size={14} className="text-sand-400 flex-shrink-0" />
                  {inq.email}
                </a>
              )}
              <span className="inline-flex items-center gap-2">
                <Clock size={14} className="text-sand-400" />
                {formatDateShort(inq.created_at)} <span className="text-sand-400">·</span> {formatRelativeDate(inq.created_at)}
              </span>
            </div>

            {property && (
              <div className="mt-3">
                <Link
                  to={`/admin/biens/${property.id}/modifier`}
                  className="inline-flex items-center gap-2 text-sm text-navy-900 underline underline-offset-4 decoration-sand-300 hover:decoration-navy-900"
                >
                  Bien concerné : {property.title}
                  <ExternalLink size={13} />
                </Link>
              </div>
            )}
          </div>

          <div className="flex-shrink-0 w-full lg:w-[220px]">
            <label className="block text-[11px] font-semibold tracking-[0.1em] uppercase text-sand-500 mb-2">Statut</label>
            <select
              className="input-field"
              value={inq.status}
              onChange={(e) => onStatusChange(e.target.value as InquiryStatus)}
              disabled={busy}
            >
              <option value="new">Nouveau</option>
              <option value="contacted">Contacté</option>
              <option value="completed">Clôturé</option>
            </select>
          </div>
        </div>

        <div className="mt-5 border-t border-sand-100 pt-5">
          <p className={cn('text-[15px] leading-relaxed text-sand-700 whitespace-pre-line', !expanded && 'line-clamp-3')}>
            {inq.message}
          </p>
          {inq.message.length > 180 && (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="mt-2 text-sm font-medium text-navy-900 underline underline-offset-4"
            >
              {expanded ? 'Réduire' : 'Lire tout'}
            </button>
          )}
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <a href={getTelLink(inq.phone)} className="inline-flex items-center gap-2 px-4 py-2.5 border border-sand-200 bg-white text-sm text-navy-900 hover:bg-sand-50 min-h-[44px]">
            <Phone size={15} />
            Appeler
          </a>
          <a
            href={getWhatsAppLink(inq.phone, `Bonjour ${inq.full_name}, je vous contacte suite à votre demande envoyée à CENTRAL IMMOBILIER.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-sand-200 bg-white text-sm text-navy-900 hover:bg-sand-50 min-h-[44px]"
          >
            <MessageCircle size={15} />
            WhatsApp
          </a>
          {inq.email && (
            <a href={getMailtoLink(inq.email, 'Suite à votre demande — CENTRAL IMMOBILIER')} className="inline-flex items-center gap-2 px-4 py-2.5 border border-sand-200 bg-white text-sm text-navy-900 hover:bg-sand-50 min-h-[44px]">
              <Mail size={15} />
              E-mail
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

function StatusPill({ status }: { status: InquiryStatus }) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-1 text-[10px] font-semibold tracking-[0.08em] uppercase rounded-[2px]',
        status === 'new' && 'bg-[#EDF3FA] text-[#2F5E8A]',
        status === 'contacted' && 'bg-[#FBF3E3] text-[#A86500]',
        status === 'completed' && 'bg-[#EDF7F1] text-[#2E7D57]'
      )}
    >
      {INQUIRY_STATUS_LABEL[status]}
    </span>
  );
}

function StatusSummary({
  label,
  value,
  active,
  onClick,
  tone,
}: {
  label: string;
  value: number;
  active: boolean;
  onClick: () => void;
  tone?: 'blue' | 'amber' | 'green';
}) {
  const dot =
    tone === 'blue' ? 'bg-[#3B7DDD]' : tone === 'amber' ? 'bg-[#D49A2A]' : tone === 'green' ? 'bg-[#3F8A5B]' : 'bg-navy-900';
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'text-left bg-white border px-4 py-4 transition-colors',
        active ? 'border-navy-900' : 'border-sand-200 hover:border-sand-300'
      )}
    >
      <div className="flex items-center gap-2">
        <span className={cn('h-2 w-2 rounded-full', dot)} />
        <span className="text-[11px] font-semibold tracking-[0.1em] uppercase text-sand-500">{label}</span>
      </div>
      <p className="mt-3 font-serif text-3xl text-navy-900">{value}</p>
    </button>
  );
}

function inquiryTypeLabel(type: Inquiry['inquiry_type']): string {
  switch (type) {
    case 'visit': return 'Demande de visite';
    case 'estimation': return 'Estimation / prise en charge';
    case 'general': return 'Demande générale';
    case 'contact':
    default: return 'Demande de contact';
  }
}
