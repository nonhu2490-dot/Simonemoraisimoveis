import { ArrowUpRight } from 'lucide-react';
import type { BrokerConfig, DevelopmentItem } from '../types';
import { formatArea, formatBRL, getBrokerWhatsAppUrl } from '../lib/format';
import { PhotoWatermark } from './BrandLogo';

interface DevelopmentsSectionProps {
  config: BrokerConfig;
  developments: DevelopmentItem[];
  onSelectDevelopment: (dev: DevelopmentItem, el: HTMLElement | null) => void;
}

export function DevelopmentsSection({
  config,
  developments,
  onSelectDevelopment,
}: DevelopmentsSectionProps) {
  return (
    <section
      id="empreendimentos"
      className="py-20 sm:py-32 px-5 sm:px-8 lg:px-12 bg-[#F6F8FB] border-y border-[#E4EAF2]"
    >
      <div className="max-w-[1440px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-10 sm:pb-14 border-b border-[#E4EAF2]">
          <div className="lg:col-span-7">
            <p className="label-editorial text-[#1A3A6B]">Lançamentos e Prontos</p>
            <h2 className="mt-3 font-serif-editorial font-normal text-[#0F1F3A] leading-[0.96] text-[clamp(2.5rem,5vw,4.75rem)]">
              Empreendimentos em <span className="italic text-[#C57B27]">destaque</span>
            </h2>
          </div>
          <div className="lg:col-span-5 lg:text-right">
            <p className="text-sm text-[#526075] tabular-nums">
              {developments.length === 0
                ? 'Novas oportunidades e lançamentos sob consulta.'
                : `${developments.length} ${
                    developments.length === 1 ? 'empreendimento publicado' : 'empreendimentos publicados'
                  }`}
            </p>
          </div>
        </div>

        {developments.length === 0 ? (
          <div className="mt-10 py-14 px-6 sm:px-12 bg-white border border-[#E4EAF2] rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <p className="label-editorial text-[#526075]">Atendimento Exclusivo</p>
              <h3 className="mt-2 font-serif-editorial text-2xl sm:text-4xl text-[#0F1F3A]">
                Condomínios e oportunidades em seleção
              </h3>
              <p className="mt-2 text-sm text-[#526075] max-w-xl leading-relaxed">
                Consulte {config.nome} para receber opções de compra, venda e locação nos melhores bairros de {config.cidadeAtuacao}.
              </p>
            </div>
            <a
              href={getBrokerWhatsAppUrl(
                config,
                `Olá ${config.nome}, gostaria de consultar lançamentos e condomínios em ${config.cidadeAtuacao}.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-3.5 bg-[#0F1F3A] text-white text-xs uppercase tracking-[0.14em] font-medium hover:bg-[#1A3A6B] transition-colors rounded-full whitespace-nowrap self-start md:self-center"
            >
              Consultar no WhatsApp
            </a>
          </div>
        ) : (
          <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12">
            {developments.map((dev, idx) => {
              const cover = dev.capaUrl || dev.fotos[0] || '';
              const minPrice = dev.tipologias
                .map((t) => t.precoAPartir)
                .filter((p): p is number => typeof p === 'number' && p > 0);
              const priceText =
                minPrice.length > 0
                  ? `A partir de ${formatBRL(Math.min(...minPrice))}`
                  : 'Valores sob consulta';
              const areas = dev.tipologias.map((t) => t.areaM2).filter((a) => a > 0);
              const areaRange =
                areas.length > 0
                  ? areas.length === 1 || Math.min(...areas) === Math.max(...areas)
                    ? formatArea(areas[0])
                    : `${Math.min(...areas)} a ${Math.max(...areas)} m²`
                  : null;

              return (
                <article
                  key={dev.id}
                  onClick={(e) => {
                    const mediaEl = e.currentTarget.querySelector('.dev-media') as HTMLElement | null;
                    onSelectDevelopment(dev, mediaEl);
                  }}
                  className="group cursor-pointer bg-white border border-[#E4EAF2] rounded-2xl p-5 sm:p-7 transition-colors hover:border-[#B8934A]"
                >
                  <div
                    data-cursor="Ver empreendimento"
                    className="dev-media relative aspect-[16/10] w-full overflow-hidden bg-[#EEF2F7] rounded-xl"
                  >
                    {cover ? (
                      <>
                        <img
                          src={cover}
                          alt={dev.nome}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                        />
                        <PhotoWatermark size="md" />
                      </>
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                        <span className="font-serif-editorial text-4xl text-[#B8934A] tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="mt-2 text-xs text-[#526075]">{dev.bairro}</span>
                      </div>
                    )}
                  </div>

                  <div className="pt-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#526075]">
                      <span>
                        {dev.bairro || dev.cidade} · {dev.statusObra}
                      </span>
                      {dev.entregaPrevista && (
                        <span className="tabular-nums">Entrega: {dev.entregaPrevista}</span>
                      )}
                    </div>

                    <div className="mt-3 flex items-start justify-between gap-4">
                      <div>
                        <h3 className="font-serif-editorial text-3xl text-[#0F1F3A] group-hover:text-[#1A3A6B] transition-colors">
                          {dev.nome}
                        </h3>
                        {dev.construtora && (
                          <p className="mt-1 text-xs uppercase tracking-[0.12em] text-[#526075]">
                            {dev.construtora}
                          </p>
                        )}
                      </div>
                      <ArrowUpRight className="w-5 h-5 text-[#B8934A] shrink-0 mt-1" />
                    </div>

                    <div className="mt-5 pt-4 border-t border-[#E4EAF2] flex flex-wrap items-baseline justify-between gap-3">
                      <span className="font-serif-editorial text-xl text-[#B8934A] tabular-nums">
                        {priceText}
                      </span>
                      <span className="text-xs text-[#526075] tabular-nums">
                        {dev.tipologias.length}{' '}
                        {dev.tipologias.length === 1 ? 'tipologia' : 'tipologias'}
                        {areaRange ? ` · ${areaRange}` : ''}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
