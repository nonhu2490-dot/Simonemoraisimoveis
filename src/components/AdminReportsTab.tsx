import { useMemo } from 'react';
import { Download, Printer } from 'lucide-react';
import type { AnalyticsData, DevelopmentItem, LeadItem, LeadStatus, PropertyItem } from '../types';
import { formatBRL } from '../lib/format';

interface AdminReportsTabProps {
  imoveis: PropertyItem[];
  empreendimentos: DevelopmentItem[];
  leads: LeadItem[];
  analytics: AnalyticsData;
}

const STATUS_LABELS: Record<LeadStatus, string> = {
  novo: 'Novo',
  em_atendimento: 'Em atendimento',
  visita_agendada: 'Visita agendada',
  convertido: 'Convertido',
  arquivado: 'Arquivado',
};

export function AdminReportsTab({
  imoveis,
  empreendimentos,
  leads,
  analytics,
}: AdminReportsTabProps) {
  const report = useMemo(() => {
    const publishedProps = imoveis.filter((i) => i.status === 'publicado');
    const hiddenProps = imoveis.filter((i) => i.status === 'oculto');
    const publishedDevs = empreendimentos.filter((d) => d.status === 'publicado');

    const totalVgv = publishedProps.reduce(
      (sum, p) => sum + (!p.sobConsulta && p.preco ? p.preco : 0),
      0
    );

    const totalViews = analytics.totalViews || 0;
    const conversionRate = totalViews > 0 ? ((leads.length / totalViews) * 100).toFixed(2) : '0.00';

    const originMap = new Map<string, number>();
    leads.forEach((l) => {
      originMap.set(l.origem, (originMap.get(l.origem) || 0) + 1);
    });
    const leadsByOrigin = Array.from(originMap.entries()).sort((a, b) => b[1] - a[1]);

    const statusMap = new Map<LeadStatus, number>();
    (Object.keys(STATUS_LABELS) as LeadStatus[]).forEach((s) => statusMap.set(s, 0));
    leads.forEach((l) => statusMap.set(l.status, (statusMap.get(l.status) || 0) + 1));

    const bairroLeadsMap = new Map<string, number>();
    leads.forEach((l) => {
      const b = l.bairro.trim() || 'Não informado';
      bairroLeadsMap.set(b, (bairroLeadsMap.get(b) || 0) + 1);
    });
    const leadsByBairro = Array.from(bairroLeadsMap.entries()).sort((a, b) => b[1] - a[1]);

    const portfolioBairroMap = new Map<string, { count: number; vgv: number }>();
    publishedProps.forEach((p) => {
      const b = p.bairro.trim() || p.cidade || 'Sem bairro';
      const cur = portfolioBairroMap.get(b) || { count: 0, vgv: 0 };
      cur.count += 1;
      cur.vgv += !p.sobConsulta && p.preco ? p.preco : 0;
      portfolioBairroMap.set(b, cur);
    });
    const portfolioByBairro = Array.from(portfolioBairroMap.entries()).sort(
      (a, b) => b[1].count - a[1].count
    );

    const propPerformance = imoveis
      .map((p) => ({
        id: p.id,
        titulo: p.titulo,
        bairro: p.bairro || p.cidade,
        status: p.status,
        views: analytics.propertyViews?.[p.id] || 0,
        leads: leads.filter((l) => l.imovelId === p.id).length,
      }))
      .sort((a, b) => b.views + b.leads * 5 - (a.views + a.leads * 5));

    const sourceViews = Object.entries(analytics.sourceViews || {}).sort((a, b) => b[1] - a[1]);

    const dailyEntries = Object.entries(analytics.dailyViews || {})
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-7);

    return {
      publishedProps: publishedProps.length,
      hiddenProps: hiddenProps.length,
      publishedDevs: publishedDevs.length,
      totalDevs: empreendimentos.length,
      totalVgv,
      totalViews,
      conversionRate,
      leadsByOrigin,
      statusMap,
      leadsByBairro,
      portfolioByBairro,
      propPerformance,
      sourceViews,
      dailyEntries,
    };
  }, [imoveis, empreendimentos, leads, analytics]);

  const handleExportReport = () => {
    const lines = [
      'RELATÓRIO EXECUTIVO — SIMONE MORAIS IMÓVEIS',
      `Gerado em,${new Date().toLocaleString('pt-BR')}`,
      '',
      'INDICADORES GERAIS',
      `Visualizações do site,${report.totalViews}`,
      `Total de leads,${leads.length}`,
      `Taxa de conversão,${report.conversionRate}%`,
      `Imóveis publicados,${report.publishedProps}`,
      `Imóveis ocultos,${report.hiddenProps}`,
      `Empreendimentos publicados,${report.publishedDevs}`,
      `Valor total listado (imóveis com preço),${formatBRL(report.totalVgv)}`,
      '',
      'LEADS POR ORIGEM',
      ...report.leadsByOrigin.map(([orig, count]) => `${orig},${count}`),
      '',
      'DESEMPENHO POR IMÓVEL',
      'Título,Bairro,Status,Visualizações,Leads',
      ...report.propPerformance.map(
        (p) => `"${p.titulo.replace(/"/g, '""')}","${p.bairro}",${p.status},${p.views},${p.leads}`
      ),
    ];
    const csv = '\uFEFF' + lines.join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `relatorio-simone-morais-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="label-editorial text-[#B8934A]">Inteligência Comercial</p>
          <h2 className="mt-1 font-serif-editorial text-3xl text-[#0F1F3A]">
            Relatórios completos do site e captação
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#E4EAF2] bg-[#FFFFFF] text-xs uppercase tracking-[0.14em] text-[#0F1F3A] hover:border-[#B8934A] rounded-full"
          >
            <Printer className="w-3.5 h-3.5 text-[#B8934A]" />
            Imprimir / PDF
          </button>
          <button
            type="button"
            onClick={handleExportReport}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0F1F3A] text-[#FFFFFF] text-xs uppercase tracking-[0.14em] hover:bg-[#1A3A6B] transition-colors rounded-full"
          >
            <Download className="w-3.5 h-3.5" />
            Exportar Relatório CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-[#FFFFFF] border border-[#E4EAF2] rounded-2xl p-5">
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#526075]">Visualizações do site</p>
          <p className="mt-2 font-serif-editorial text-4xl text-[#0F1F3A] tabular-nums">
            {report.totalViews}
          </p>
        </div>
        <div className="bg-[#FFFFFF] border border-[#E4EAF2] rounded-2xl p-5">
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#526075]">Total de leads</p>
          <p className="mt-2 font-serif-editorial text-4xl text-[#0F1F3A] tabular-nums">
            {leads.length}
          </p>
        </div>
        <div className="bg-[#FFFFFF] border border-[#E4EAF2] rounded-2xl p-5">
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#526075]">Conversão (Leads/Visitas)</p>
          <p className="mt-2 font-serif-editorial text-4xl text-[#B8934A] tabular-nums">
            {report.conversionRate}%
          </p>
        </div>
        <div className="bg-[#FFFFFF] border border-[#E4EAF2] rounded-2xl p-5">
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#526075]">Acervo publicado</p>
          <p className="mt-2 font-serif-editorial text-4xl text-[#0F1F3A] tabular-nums">
            {report.publishedProps + report.publishedDevs}
          </p>
          <p className="mt-1 text-xs text-[#526075] tabular-nums">
            {report.publishedProps} imóveis · {report.publishedDevs} empreendimentos
          </p>
        </div>
        <div className="bg-[#FFFFFF] border border-[#E4EAF2] rounded-2xl p-5">
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#526075]">VGV publicado</p>
          <p className="mt-2 font-serif-editorial text-3xl text-[#1A3A6B] tabular-nums">
            {report.totalVgv > 0 ? formatBRL(report.totalVgv) : 'R$ 0'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#FFFFFF] border border-[#E4EAF2] rounded-2xl p-6 space-y-5">
          <h3 className="font-serif-editorial text-2xl text-[#0F1F3A]">
            Leads por canal de origem (Google &amp; Site)
          </h3>
          {report.leadsByOrigin.length === 0 ? (
            <p className="text-sm text-[#526075]">Sem leads captados até o momento.</p>
          ) : (
            <div className="space-y-3">
              {report.leadsByOrigin.map(([origin, count]) => {
                const pct = leads.length > 0 ? Math.round((count / leads.length) * 100) : 0;
                return (
                  <div key={origin} className="space-y-1.5">
                    <div className="flex justify-between text-xs uppercase tracking-[0.12em]">
                      <span className="text-[#0F1F3A]">{origin}</span>
                      <span className="text-[#526075] tabular-nums">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full bg-[#EEF2F7] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#B8934A] rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {report.sourceViews.length > 0 && (
            <div className="pt-4 border-t border-[#E4EAF2] space-y-2">
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#526075]">
                Visitas registradas por origem
              </p>
              <div className="flex flex-wrap gap-4 text-xs text-[#0F1F3A] tabular-nums">
                {report.sourceViews.map(([src, count]) => (
                  <span key={src}>
                    {src}: <strong>{count}</strong>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="bg-[#FFFFFF] border border-[#E4EAF2] rounded-2xl p-6 space-y-5">
          <h3 className="font-serif-editorial text-2xl text-[#0F1F3A]">
            Funil de atendimento de leads
          </h3>
          <div className="space-y-3">
            {(Object.entries(STATUS_LABELS) as [LeadStatus, string][]).map(([statusKey, label]) => {
              const count = report.statusMap.get(statusKey) || 0;
              const pct = leads.length > 0 ? Math.round((count / leads.length) * 100) : 0;
              return (
                <div key={statusKey} className="space-y-1.5">
                  <div className="flex justify-between text-xs uppercase tracking-[0.12em]">
                    <span className="text-[#0F1F3A]">{label}</span>
                    <span className="text-[#526075] tabular-nums">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full bg-[#EEF2F7] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#0F1F3A] rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#FFFFFF] border border-[#E4EAF2] rounded-2xl p-6 space-y-4">
          <h3 className="font-serif-editorial text-2xl text-[#0F1F3A]">
            Distribuição por bairro
          </h3>
          {report.portfolioByBairro.length === 0 ? (
            <p className="text-sm text-[#526075]">Nenhum imóvel publicado para agrupar por bairro.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm tabular-nums">
                <thead>
                  <tr className="border-b border-[#E4EAF2] text-[11px] uppercase tracking-[0.14em] text-[#526075]">
                    <th className="py-2.5">Bairro</th>
                    <th className="py-2.5 text-right">Imóveis</th>
                    <th className="py-2.5 text-right">VGV</th>
                  </tr>
                </thead>
                <tbody>
                  {report.portfolioByBairro.map(([bairro, info]) => (
                    <tr key={bairro} className="border-b border-[#E4EAF2]">
                      <td className="py-3 text-[#0F1F3A]">{bairro}</td>
                      <td className="py-3 text-right text-[#526075]">{info.count}</td>
                      <td className="py-3 text-right font-serif-editorial text-lg text-[#1A3A6B]">
                        {info.vgv > 0 ? formatBRL(info.vgv) : 'Sob consulta'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="bg-[#FFFFFF] border border-[#E4EAF2] rounded-2xl p-6 space-y-4">
          <h3 className="font-serif-editorial text-2xl text-[#0F1F3A]">
            Desempenho por imóvel (visualizações &amp; leads)
          </h3>
          {report.propPerformance.length === 0 ? (
            <p className="text-sm text-[#526075]">Cadastre imóveis para acompanhar o desempenho individual.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm tabular-nums">
                <thead>
                  <tr className="border-b border-[#E4EAF2] text-[11px] uppercase tracking-[0.14em] text-[#526075]">
                    <th className="py-2.5">Imóvel</th>
                    <th className="py-2.5 text-right">Fichas vistas</th>
                    <th className="py-2.5 text-right">Leads</th>
                  </tr>
                </thead>
                <tbody>
                  {report.propPerformance.map((p) => (
                    <tr key={p.id} className="border-b border-[#E4EAF2]">
                      <td className="py-3">
                        <span className="text-[#0F1F3A] block">{p.titulo}</span>
                        <span className="text-xs text-[#526075]">{p.bairro}</span>
                      </td>
                      <td className="py-3 text-right text-[#526075]">{p.views}</td>
                      <td className="py-3 text-right font-semibold text-[#1A3A6B]">{p.leads}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
