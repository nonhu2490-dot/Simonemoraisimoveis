import { useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import type { PropertyItem } from '../types';
import { formatArea, formatBRL, isReducedMotion } from '../lib/format';
import { PhotoWatermark } from './BrandLogo';

gsap.registerPlugin(ScrollTrigger);

interface SignatureAndNeighborhoodsProps {
  properties: PropertyItem[];
  onSelectProperty: (property: PropertyItem, el: HTMLElement | null) => void;
  onSelectBairro: (bairro: string) => void;
}

export function SignatureAndNeighborhoods({
  properties,
  onSelectProperty,
  onSelectBairro,
}: SignatureAndNeighborhoodsProps) {
  const sigRef = useRef<HTMLElement>(null);
  const sigMediaRef = useRef<HTMLImageElement>(null);

  const signatureProperty = useMemo(() => {
    return (
      properties.find(
        (p) =>
          p.destaque &&
          p.precoOriginal &&
          p.preco &&
          p.precoOriginal > p.preco &&
          (p.capaUrl || p.fotos.length > 0)
      ) ||
      properties.find((p) => p.destaque && p.quartos > 0 && (p.capaUrl || p.fotos.length > 0)) ||
      properties.find((p) => p.destaque && (p.capaUrl || p.fotos.length > 0)) ||
      null
    );
  }, [properties]);

  const neighborhoods = useMemo(() => {
    const map = new Map<string, { name: string; count: number; cover: string }>();
    properties.forEach((p) => {
      const name = p.bairro.trim();
      if (!name) return;
      const existing = map.get(name.toLowerCase());
      const cover = p.capaUrl || p.fotos[0] || '';
      if (existing) {
        existing.count += 1;
        if (!existing.cover && cover) existing.cover = cover;
      } else {
        map.set(name.toLowerCase(), { name, count: 1, cover });
      }
    });
    return Array.from(map.values());
  }, [properties]);

  useEffect(() => {
    if (!signatureProperty || isReducedMotion()) return;
    const ctx = gsap.context(() => {
      if (sigMediaRef.current && sigRef.current) {
        gsap.fromTo(
          sigMediaRef.current,
          { yPercent: -8, scale: 1.12 },
          {
            yPercent: 8,
            scale: 1.04,
            ease: 'none',
            scrollTrigger: {
              trigger: sigRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.1,
            },
          }
        );
      }
    }, sigRef);
    return () => ctx.revert();
  }, [signatureProperty]);

  return (
    <>
      {signatureProperty && (
        <section
          ref={sigRef}
          className="relative py-20 sm:py-32 px-5 sm:px-8 lg:px-12 bg-white overflow-hidden"
        >
          <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7">
              <div
                data-cursor="Ver imóvel"
                onClick={(e) => onSelectProperty(signatureProperty, e.currentTarget)}
                className="relative aspect-[16/11] w-full overflow-hidden bg-[#EEF2F7] cursor-pointer rounded-2xl"
              >
                <img
                  ref={sigMediaRef}
                  src={signatureProperty.capaUrl || signatureProperty.fotos[0]}
                  alt={signatureProperty.titulo}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover will-change-transform"
                />
                <PhotoWatermark size="lg" />
              </div>
            </div>

            <div className="lg:col-span-5 space-y-6">
              <p className="label-editorial text-[#1A3A6B]">
                Destaque · {signatureProperty.tipo}
              </p>
              <h2 className="font-serif-editorial text-4xl sm:text-5xl text-[#0F1F3A] leading-[1.04]">
                {signatureProperty.titulo}
              </h2>
              <p className="text-sm text-[#526075]">
                {signatureProperty.empreendimento || signatureProperty.bairro || signatureProperty.cidade}
                {signatureProperty.areaM2 > 0 ? ` · ${formatArea(signatureProperty.areaM2)}` : ''}
              </p>
              <div>
                {signatureProperty.precoOriginal &&
                  signatureProperty.preco &&
                  signatureProperty.precoOriginal > signatureProperty.preco &&
                  !signatureProperty.sobConsulta && (
                    <p className="text-sm text-[#526075] line-through tabular-nums">
                      De {formatBRL(signatureProperty.precoOriginal)}
                    </p>
                  )}
                <p className="font-serif-editorial text-3xl text-[#B8934A] tabular-nums">
                  {formatBRL(signatureProperty.preco, signatureProperty.sobConsulta)}
                </p>
              </div>
              {signatureProperty.descricao && (
                <p className="text-sm sm:text-base text-[#526075] leading-relaxed line-clamp-4">
                  {signatureProperty.descricao}
                </p>
              )}
              <div className="pt-2 flex flex-wrap gap-4">
                <button
                  type="button"
                  onClick={() => onSelectProperty(signatureProperty, null)}
                  className="px-8 py-3.5 bg-[#0F1F3A] text-white text-xs uppercase tracking-[0.14em] font-medium hover:bg-[#1A3A6B] transition-colors rounded-full"
                >
                  Agendar visita
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {neighborhoods.length > 0 && (
        <section className="py-20 sm:py-32 px-5 sm:px-8 lg:px-12 bg-[#F6F8FB] border-t border-[#E4EAF2]">
          <div className="max-w-[1440px] mx-auto">
            <div className="mb-12 sm:mb-16">
              <p className="label-editorial text-[#1A3A6B]">Localizações</p>
              <h2 className="mt-3 font-serif-editorial text-4xl sm:text-6xl text-[#0F1F3A] leading-none">
                Bairros com <span className="italic text-[#B8934A]">imóveis publicados</span>
              </h2>
            </div>

            <div className="space-y-6">
              {neighborhoods.map((nb, idx) => (
                <div
                  key={nb.name}
                  onClick={() => onSelectBairro(nb.name)}
                  style={!isReducedMotion() ? { top: `${88 + idx * 14}px` } : undefined}
                  className="md:sticky bg-white border border-[#E4EAF2] rounded-2xl p-6 sm:p-10 grid grid-cols-1 md:grid-cols-12 gap-6 items-center cursor-pointer transition-transform duration-300 hover:border-[#B8934A] shadow-[0_1px_2px_rgba(15,31,58,0.03)]"
                >
                  <div className="md:col-span-2 font-serif-editorial text-4xl sm:text-5xl text-[#B8934A] tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </div>
                  <div className="md:col-span-6">
                    <h3 className="font-serif-editorial text-3xl sm:text-4xl text-[#0F1F3A]">
                      {nb.name}
                    </h3>
                    <p className="mt-1 text-xs text-[#526075] tabular-nums">
                      {nb.count} {nb.count === 1 ? 'imóvel publicado' : 'imóveis publicados'}
                    </p>
                  </div>
                  <div className="md:col-span-3">
                    {nb.cover && (
                      <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#EEF2F7] rounded-xl">
                        <img
                          src={nb.cover}
                          alt={nb.name}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover"
                        />
                        <PhotoWatermark size="sm" />
                      </div>
                    )}
                  </div>
                  <div className="md:col-span-1 flex md:justify-end">
                    <ArrowUpRight className="w-5 h-5 text-[#B8934A]" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
