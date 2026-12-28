import { useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { DevelopmentItem, PropertyItem } from '../types';
import { formatArea, formatBRL } from '../lib/format';
import { PhotoWatermark } from './BrandLogo';

export type FeaturedEntry =
  | { kind: 'imovel'; item: PropertyItem }
  | { kind: 'empreendimento'; item: DevelopmentItem };

interface FeaturedCollectionProps {
  items: FeaturedEntry[];
  onSelectProperty: (item: PropertyItem, el: HTMLElement | null) => void;
  onSelectDevelopment: (item: DevelopmentItem, el: HTMLElement | null) => void;
}

export function FeaturedCollection({
  items,
  onSelectProperty,
  onSelectDevelopment,
}: FeaturedCollectionProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  if (items.length === 0) return null;

  const updateProgress = () => {
    const el = scrollerRef.current;
    if (!el) return;
    const max = Math.max(1, el.scrollWidth - el.clientWidth);
    setProgress(Math.min(1, Math.max(0, el.scrollLeft / max)));
  };

  const scrollByCard = (dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const amount = Math.round(el.clientWidth * 0.72) * dir;
    el.scrollBy({ left: amount, behavior: 'smooth' });
  };

  return (
    <section
      id="colecao"
      className="relative py-16 sm:py-24 bg-[#F6F8FB] border-b border-[#E4EAF2] overflow-hidden cv-auto"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 mb-8 sm:mb-12 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div>
          <p className="label-editorial text-[#1A3A6B]">Oportunidades</p>
          <h2 className="mt-2 font-serif-editorial text-4xl sm:text-6xl text-[#0F1F3A] leading-none">
            Seleção em <span className="italic text-[#B8934A]">destaque</span>
          </h2>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden md:block w-44">
            <div className="h-[1px] w-full bg-[#E4EAF2] overflow-hidden">
              <div
                className="h-full w-full bg-[#B8934A] origin-left transition-transform duration-150"
                style={{ transform: `scaleX(${Math.max(0.18, progress)})` }}
              />
            </div>
            <p className="mt-2 text-xs text-[#526075] tabular-nums">
              {items.length} {items.length === 1 ? 'destaque' : 'destaques'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollByCard(-1)}
              aria-label="Anterior"
              className="p-2.5 rounded-full border border-[#E4EAF2] bg-white text-[#0F1F3A] hover:border-[#B8934A] transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard(1)}
              aria-label="Próximo"
              className="p-2.5 rounded-full border border-[#E4EAF2] bg-white text-[#0F1F3A] hover:border-[#B8934A] transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={scrollerRef}
        onScroll={updateProgress}
        className="flex gap-6 sm:gap-8 px-5 sm:px-8 lg:px-12 overflow-x-auto snap-x snap-mandatory pb-4 no-scrollbar"
      >
        {items.map((entry, idx) => {
          const isProp = entry.kind === 'imovel';
          const title = isProp ? entry.item.titulo : entry.item.nome;
          const cover = entry.item.capaUrl || entry.item.fotos[0] || '';
          const neighborhood = entry.item.bairro || entry.item.cidade;
          const priceLabel = isProp
            ? formatBRL(entry.item.preco, entry.item.sobConsulta)
            : entry.item.tipologias.length > 0
              ? (() => {
                  const prices = entry.item.tipologias
                    .map((t) => t.precoAPartir)
                    .filter((p): p is number => typeof p === 'number' && p > 0);
                  return prices.length > 0
                    ? `A partir de ${formatBRL(Math.min(...prices))}`
                    : 'Sob consulta';
                })()
              : 'Sob consulta';

          return (
            <article
              key={`${entry.kind}-${entry.item.id}`}
              data-cursor="Ver imóvel"
              onClick={(e) => {
                const mediaEl = e.currentTarget.querySelector('.featured-media') as HTMLElement | null;
                if (isProp) {
                  onSelectProperty(entry.item, mediaEl);
                } else {
                  onSelectDevelopment(entry.item, mediaEl);
                }
              }}
              className="snap-start shrink-0 w-[82vw] sm:w-[56vw] md:w-[40vw] lg:w-[32vw] cursor-pointer group"
            >
              <div className="featured-media relative aspect-[4/5] w-full overflow-hidden bg-[#EEF2F7] rounded-2xl">
                {cover ? (
                  <>
                    <img
                      src={cover}
                      alt={title}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />
                    <PhotoWatermark size="md" />
                  </>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#EEF2F7] via-[#F6F8FB] to-white">
                    <span className="font-serif-editorial text-5xl text-[#B8934A] tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="mt-3 label-editorial text-[#0F1F3A]">{neighborhood}</span>
                    <span className="mt-2 text-xs text-[#526075]">Galeria sob consulta</span>
                  </div>
                )}
              </div>

              <div className="pt-4 sm:pt-5 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-[#526075]">
                    {String(idx + 1).padStart(2, '0')} · {isProp ? entry.item.tipo : 'Empreendimento'} · {neighborhood}
                  </p>
                  <h3 className="mt-1.5 font-serif-editorial text-2xl sm:text-3xl text-[#0F1F3A] group-hover:text-[#1A3A6B] transition-colors line-clamp-2">
                    {title}
                  </h3>
                  {isProp &&
                    entry.item.precoOriginal &&
                    entry.item.preco &&
                    entry.item.precoOriginal > entry.item.preco &&
                    !entry.item.sobConsulta && (
                      <p className="mt-1 text-xs text-[#526075] line-through tabular-nums">
                        De {formatBRL(entry.item.precoOriginal)}
                      </p>
                    )}
                  <p className="mt-1 font-serif-editorial text-xl text-[#B8934A] tabular-nums">
                    {priceLabel}
                    {isProp && entry.item.areaM2 > 0 ? ` · ${formatArea(entry.item.areaM2)}` : ''}
                  </p>
                </div>
                <ArrowUpRight className="w-5 h-5 text-[#B8934A] shrink-0 mt-2 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
