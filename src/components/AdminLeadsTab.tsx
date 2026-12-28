import { useMemo, useState, type FormEvent } from 'react';
import { Check, Download, Mail, Phone, Search, Settings2, Trash2 } from 'lucide-react';
import type { BrokerConfig, LeadItem, LeadOrigin, LeadStatus } from '../types';
import { buildWhatsAppLink } from '../lib/format';

interface AdminLeadsTabProps {
  leads: LeadItem[];
  config: BrokerConfig;
  token: string;
  onRefresh: () => Promise<void>;
  onConfigUpdated: (cfg: BrokerConfig) => void;
}

const STATUS_LABELS: Record<LeadStatus, string> = {
  novo: 'Novo',
  em_atendimento: 'Em atendimento',
  visita_agendada: 'Visita agendada',
  convertido: 'Convertido',
  arquivado: 'Arquivado',
};

export function AdminLeadsTab({
  leads,
  config,
  token,
  onRefresh,
  onConfigUpdated,
}: AdminLeadsTabProps) {
  const [search, setSearch] = useState('');
  const [originFilter, setOriginFilter] = useState<'todos' | LeadOrigin>('todos');
  const [statusFilter, setStatusFilter] = useState<'todos' | LeadStatus>('todos');
  const [showGoogleSettings, setShowGoogleSettings] = useState(false);

  const [gaId, setGaId] = useState(config.googleAnalyticsId || '');
  const [adsId, setAdsId] = useState(config.googleAdsId || '');
  const [adsLabel, setAdsLabel] = useState(config.googleAdsConversionLabel || '');
  const [gtmId, setGtmId] = useState(config.googleTagManagerId || '');
  const [savingTags, setSavingTags] = useState(false);
  const [tagsSaved, setTagsSaved] = useState(false);

  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  const stats = useMemo(() => {
    const googleAds = leads.filter((l) => l.origem === 'Google Ads').length;
    const googleOrg = leads.filter((l) => l.origem === 'Google Orgânico').length;
    const novos = leads.filter((l) => l.status === 'novo').length;
    return {
      total: leads.length,
      googleTotal: googleAds + googleOrg,
      googleAds,
      googleOrg,
      novos,
    };
  }, [leads]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return leads.filter((l) => {
      if (originFilter !== 'todos' && l.origem !== originFilter) return false;
      if (statusFilter !== 'todos' && l.status !== statusFilter) return false;
      if (!term) return true;
      return `${l.nome} ${l.telefone} ${l.email} ${l.interesse} ${l.bairro} ${l.utmCampaign} ${l.gclid}`
        .toLowerCase()
        .includes(term);
    });
  }, [leads, search, originFilter, statusFilter]);

  const handleSaveGoogleTags = async (e: FormEvent) => {
    e.preventDefault();
    setSavingTags(true);
    setTagsSaved(false);
    try {
      const res = await fetch('/api/configuracao', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          ...config,
          googleAnalyticsId: gaId.trim(),
          googleAdsId: adsId.trim(),
          googleAdsConversionLabel: adsLabel.trim(),
          googleTagManagerId: gtmId.trim(),
        }),
      });
      if (res.ok) {
        const updated = await res.json();
        onConfigUpdated(updated);
        setTagsSaved(true);
      }
    } finally {
      setSavingTags(false);
    }
  };

  const handleStatusChange = async (lead: LeadItem, status: LeadStatus) => {
    await fetch('/api/leads', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ id: lead.id, status }),
    });
    await onRefresh();
  };

  const handleSaveNote = async (lead: LeadItem) => {
    await fetch('/api/leads', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ id: lead.id, notas: noteDraft }),
    });
    setEditingNoteId(null);
    await onRefresh();
  };

  const handleDeleteLead = async (lead: LeadItem) => {
    if (!window.confirm(`Remover o lead de "${lead.nome}"?`)) return;
    await fetch(`/api/leads?id=${encodeURIComponent(lead.id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    await onRefresh();
  };

  const handleExportCsv = () => {
    const header = [
      'Data',
      'Nome',
      'Telefone',
      'E-mail',
      'Interesse',
      'Bairro',
      'Imóvel',
      'Origem',
      'Status',
      'UTM Source',
      'UTM Medium',
      'UTM Campaign',
      'UTM Term',
      'GCLID',
      'Mensagem',
      'Notas',
    ];
    const escape = (val: string) => `"${String(val || '').replace(/"/g, '""')}"`;
    const rows = filtered.map((l) =>
      [
        new Date(l.createdAt).toLocaleString('pt-BR'),
        l.nome,
        l.telefone,
        l.email,
        l.interesse,
        l.bairro,
        l.imovelTitulo || '',
        l.origem,
        STATUS_LABELS[l.status],
        l.utmSource,
        l.utmMedium,
        l.utmCampaign,
        l.utmTerm,
        l.gclid,
        l.mensagem,
        l.notas,
      ]
        .map(escape)
        .join(',')
    );
    const csv = '\uFEFF' + [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leads-simone-morais-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const inputClass =
    'w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#E4EAF2] focus:border-[#1A3A6B] outline-none text-sm text-[#0F1F3A] rounded-xl';

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Leads captados', value: stats.total },
          { label: 'Via Google (Ads + Orgânico)', value: stats.googleTotal },
          { label: 'Google Ads (GCLID / CPC)', value: stats.googleAds },
          { label: 'Novos aguardando contato', value: stats.novos },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-[#FFFFFF] border border-[#E4EAF2] rounded-2xl p-5">
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#526075]">{kpi.label}</p>
            <p className="mt-2 font-serif-editorial text-4xl text-[#0F1F3A] tabular-nums">
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[260px]">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-[#526075] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar lead, campanha, GCLID..."
              className="w-full pl-10 pr-4 py-2.5 bg-[#FFFFFF] border border-[#E4EAF2] text-sm text-[#0F1F3A] rounded-xl"
            />
          </div>
          <select
            value={originFilter}
            onChange={(e) => setOriginFilter(e.target.value as any)}
            className="px-3.5 py-2.5 bg-[#FFFFFF] border border-[#E4EAF2] text-xs uppercase tracking-[0.12em] text-[#0F1F3A] rounded-xl"
          >
            <option value="todos">Todas as origens</option>
            <option value="Google Ads">Google Ads</option>
            <option value="Google Orgânico">Google Orgânico</option>
            <option value="Site Direto">Site Direto</option>
            <option value="Instagram">Instagram</option>
            <option value="Outro">Outro</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="px-3.5 py-2.5 bg-[#FFFFFF] border border-[#E4EAF2] text-xs uppercase tracking-[0.12em] text-[#0F1F3A] rounded-xl"
          >
            <option value="todos">Todos os status</option>
            {Object.entries(STATUS_LABELS).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setShowGoogleSettings((v) => !v)}
            className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#E4EAF2] bg-[#FFFFFF] text-xs uppercase tracking-[0.14em] text-[#0F1F3A] hover:border-[#B8934A] rounded-full"
          >
            <Settings2 className="w-3.5 h-3.5 text-[#B8934A]" />
            Tags Google (Ads / GA4)
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0F1F3A] text-[#FFFFFF] text-xs uppercase tracking-[0.14em] hover:bg-[#1A3A6B] transition-colors disabled:opacity-40 rounded-full"
          >
            <Download className="w-3.5 h-3.5" />
            Exportar CSV
          </button>
        </div>
      </div>

      {showGoogleSettings && (
        <form
          onSubmit={handleSaveGoogleTags}
          className="bg-[#FFFFFF] border border-[#B8934A]/50 rounded-2xl p-6 sm:p-8 space-y-6"
        >
          <div>
            <p className="label-editorial text-[#B8934A]">Integração Google</p>
            <h3 className="mt-1 font-serif-editorial text-2xl sm:text-3xl text-[#0F1F3A]">
              Rastreamento Google Ads, GA4 e Tag Manager
            </h3>
            <p className="mt-1 text-xs text-[#526075]">
              O site já captura automaticamente parâmetros UTM e GCLID dos cliques do Google em cada lead recebido. Informe os IDs abaixo se quiser disparar eventos também no Google Analytics / Google Ads.
            </p>
          </div>

          {tagsSaved && (
            <div className="p-3.5 border border-[#B8934A] bg-[#F6F8FB] rounded-xl text-xs text-[#0F1F3A] flex items-center gap-2">
              <Check className="w-4 h-4 text-[#B8934A]" />
              Tags do Google atualizadas e ativas no site.
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#526075] mb-1.5">
                Google Analytics 4 (ID)
              </label>
              <input
                type="text"
                value={gaId}
                onChange={(e) => setGaId(e.target.value)}
                placeholder="G-XXXXXXXXXX"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#526075] mb-1.5">
                Google Ads ID
              </label>
              <input
                type="text"
                value={adsId}
                onChange={(e) => setAdsId(e.target.value)}
                placeholder="AW-XXXXXXXXX"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#526075] mb-1.5">
                Label de Conversão Ads
              </label>
              <input
                type="text"
                value={adsLabel}
                onChange={(e) => setAdsLabel(e.target.value)}
                placeholder="AbCdEfGhIjKlMn"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#526075] mb-1.5">
                Google Tag Manager
              </label>
              <input
                type="text"
                value={gtmId}
                onChange={(e) => setGtmId(e.target.value)}
                placeholder="GTM-XXXXXXX"
                className={inputClass}
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingTags}
              className="px-7 py-3 bg-[#0F1F3A] text-[#FFFFFF] text-xs uppercase tracking-[0.18em] hover:bg-[#1A3A6B] transition-colors rounded-full"
            >
              {savingTags ? 'Salvando...' : 'Salvar tags Google'}
            </button>
          </div>
        </form>
      )}

      {filtered.length === 0 ? (
        <div className="py-16 px-6 bg-[#FFFFFF] border border-[#E4EAF2] rounded-2xl text-center space-y-3">
          <p className="font-serif-editorial text-3xl text-[#0F1F3A]">
            Nenhum lead registrado ainda
          </p>
          <p className="text-sm text-[#526075] max-w-lg mx-auto">
            Todos os contatos enviados pelos formulários do site (incluindo campanhas com UTM ou GCLID do Google) aparecem aqui automaticamente em tempo real.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((lead) => (
            <div
              key={lead.id}
              className="bg-[#FFFFFF] border border-[#E4EAF2] rounded-2xl p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#526075]">
                    <span className="font-semibold text-[#B8934A] uppercase tracking-[0.14em]">
                      {lead.origem}
                    </span>
                    <span>·</span>
                    <span className="tabular-nums">
                      {new Date(lead.createdAt).toLocaleString('pt-BR')}
                    </span>
                    {lead.bairro && (
                      <>
                        <span>·</span>
                        <span>{lead.bairro}</span>
                      </>
                    )}
                    {lead.utmCampaign && (
                      <>
                        <span>·</span>
                        <span>Campanha: {lead.utmCampaign}</span>
                      </>
                    )}
                    {lead.gclid && (
                      <>
                        <span>·</span>
                        <span className="tabular-nums">GCLID: {lead.gclid.slice(0, 14)}…</span>
                      </>
                    )}
                  </div>

                  <h3 className="font-serif-editorial text-2xl sm:text-3xl text-[#0F1F3A]">
                    {lead.nome}
                  </h3>

                  <p className="text-sm text-[#0F1F3A]/85">
                    {lead.interesse}
                    {lead.imovelTitulo ? ` — ${lead.imovelTitulo}` : ''}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-[#526075]">
                    {lead.telefone && (
                      <a
                        href={buildWhatsAppLink(
                          lead.telefone,
                          `Olá ${lead.nome}, aqui é ${config.nome}. Recebi seu contato pelo site.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 hover:text-[#0F1F3A]"
                      >
                        <Phone className="w-3.5 h-3.5 text-[#B8934A]" />
                        {lead.telefone}
                      </a>
                    )}
                    {lead.email && (
                      <a
                        href={`mailto:${lead.email}`}
                        className="inline-flex items-center gap-1.5 hover:text-[#0F1F3A]"
                      >
                        <Mail className="w-3.5 h-3.5 text-[#B8934A]" />
                        {lead.email}
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <select
                    value={lead.status}
                    onChange={(e) => handleStatusChange(lead, e.target.value as LeadStatus)}
                    className="px-4 py-2 bg-[#F6F8FB] border border-[#E4EAF2] text-xs uppercase tracking-[0.12em] text-[#0F1F3A] rounded-full"
                  >
                    {Object.entries(STATUS_LABELS).map(([k, label]) => (
                      <option key={k} value={k}>
                        {label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingNoteId(editingNoteId === lead.id ? null : lead.id);
                      setNoteDraft(lead.notas || '');
                    }}
                    className="px-4 py-2 border border-[#E4EAF2] text-xs uppercase tracking-[0.12em] text-[#0F1F3A] hover:border-[#B8934A] rounded-full"
                  >
                    Notas
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteLead(lead)}
                    aria-label="Remover lead"
                    className="p-2 border border-[#E4EAF2] text-[#526075] hover:text-[#0F1F3A] rounded-full"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {lead.mensagem && (
                <p className="text-sm text-[#526075] bg-[#F6F8FB] p-3.5 rounded-xl border border-[#E4EAF2]">
                  {lead.mensagem}
                </p>
              )}

              {lead.notas && editingNoteId !== lead.id && (
                <p className="text-xs text-[#0F1F3A] border-t border-[#E4EAF2] pt-3">
                  <span className="uppercase tracking-[0.12em] text-[#B8934A] mr-2">Nota:</span>
                  {lead.notas}
                </p>
              )}

              {editingNoteId === lead.id && (
                <div className="pt-2 space-y-2 border-t border-[#E4EAF2]">
                  <textarea
                    rows={2}
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    placeholder="Registre observações do atendimento..."
                    className={inputClass}
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingNoteId(null)}
                      className="px-4 py-2 border border-[#E4EAF2] text-xs uppercase tracking-[0.14em] text-[#526075] rounded-full"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSaveNote(lead)}
                      className="px-5 py-2 bg-[#0F1F3A] text-[#FFFFFF] text-xs uppercase tracking-[0.14em] rounded-full"
                    >
                      Salvar nota
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
