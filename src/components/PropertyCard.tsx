import { useRef, useState } from 'react';
import { Play } from 'lucide-react';
import type { PropertyItem } from '../types';
import { formatArea, formatBRL, getYouTubeEmbedUrl } from '../lib/format';
import { PhotoWatermark } from './BrandLogo';

interface PropertyCardProps {
  property: PropertyItem;
  index: number;
  onSelect: (property: PropertyItem, el: HTMLElement | null) => void;
}

export function PropertyCard({ property, index, onSelect }: PropertyCardProps) {
  const mediaWrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hovered, setHovered] = useState(false);
  const [imgError, setImgError] = useState(false);

  const coverUrl = property.capaUrl || property.fotos[0] || '';
  const isYouTubeVideo = Boolean(getYouTubeEmbedUrl(property.videoUrl));
  const hasDirectVideo = Boolean(property.videoUrl) && !isYouTubeVideo;
  const hasDiscount =
    !property.sobConsulta &&
    Boolean(property.precoOriginal && property.preco && property.precoOriginal > property.preco);

  const handleMouseEnter = () => {
    setHovered(true);
    if (videoRef.current && hasDirectVideo) {
      videoRef.current.currentTime = 0;
      videoRef.current.muted = true;
      videoRef.current.play().catch(() => {});
    }
  };

  const handleMouseLeave = () => {
    setHovered(false);
    if (videoRef.current) {
      videoRef.current.pause();
    }
  };

  const specs = [
    property.areaM2 > 0 ? formatArea(property.areaM2) : null,
    property.quartos > 0 ? `${property.quartos} ${property.quartos === 1 ? 'quarto' : 'quartos'}` : null,
    property.suites > 0 ? `${property.suites} ${property.suites === 1 ? 'suíte' : 'suítes'}` : null,
    property.vagas > 0 ? `${property.vagas} ${property.vagas === 1 ? 'vaga' : 'vagas'}` : null,
  ].filter(Boolean);

  return (
    <article
      className="group cursor-pointer flex flex-col"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={() => onSelect(property, mediaWrapRef.current)}
    >
      <div
        ref={mediaWrapRef}
        data-cursor="Ver imóvel"
        className="relative aspect-[4/5] w-full overflow-hidden bg-[#EEF2F7] border border-[#E4EAF2] rounded-2xl transition-transform duration-300 ease-out group-hover:-translate-y-1"
      >
        {coverUrl && !imgError ? (
          <>
            <img
              src={coverUrl}
              alt={property.titulo}
              referrerPolicy="no-referrer"
              loading="lazy"
              decoding="async"
              onError={() => setImgError(true)}
              className={`w-full h-full object-cover transition-transform duration-500 ease-out ${
                hovered ? 'scale-[1.04]' : 'scale-100'
              }`}
            />
            <PhotoWatermark size="md" />
          </>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#EEF2F7] via-[#F6F8FB] to-[#FFFFFF]">
            <span className="font-serif-editorial text-4xl text-[#B8934A] tabular-nums">
              {String(index + 1).padStart(2, '0')}
            </span>
            <span className="mt-3 label-editorial text-[#0F1F3A]">
              {property.bairro || property.cidade}
            </span>
            <span className="mt-2 text-xs text-[#526075]">
              Galeria sob consulta
            </span>
          </div>
        )}

        {hasDirectVideo && (
          <video
            ref={videoRef}
            src={property.videoUrl}
            muted
            loop
            playsInline
            preload="none"
            className={`hidden md:block absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
              hovered ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          />
        )}

        <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between gap-2 pointer-events-none">
          <span className="px-3 py-1 rounded-full bg-[#FFFFFF]/92 backdrop-blur-sm border border-[#E4EAF2]/70 text-[10px] uppercase tracking-[0.14em] text-[#0F1F3A] font-medium">
            {property.tipo}
          </span>
          <div className="flex items-center gap-1.5">
            {hasDiscount && (
              <span className="px-3 py-1 rounded-full bg-[#B8934A] text-[10px] uppercase tracking-[0.12em] text-[#FFFFFF] font-semibold">
                Oportunidade
              </span>
            )}
            {property.videoUrl && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#0F1F3A]/85 text-[10px] uppercase tracking-[0.12em] text-[#FFFFFF]">
                <Play className="w-2.5 h-2.5 fill-current" />
                Vídeo
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="pt-4 sm:pt-5 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-4">
          <span className="label-editorial text-[#526075] truncate">
            {property.empreendimento || property.bairro || property.cidade}
            {property.cidade ? ` · ${property.cidade.replace(' - SP', '/SP')}` : ''}
          </span>
          {(property.codigo || property.isSample) && (
            <span className="text-[11px] tracking-[0.12em] text-[#526075] tabular-nums shrink-0">
              {[property.isSample ? 'Demonstração' : null, property.codigo ? `Cód. ${property.codigo}` : null]
                .filter(Boolean)
                .join(' · ')}
            </span>
          )}
        </div>

        <h3 className="font-serif-editorial text-2xl sm:text-[1.65rem] leading-[1.16] text-[#0F1F3A] group-hover:text-[#1A3A6B] transition-colors duration-200 line-clamp-2">
          {property.titulo}
        </h3>

        <div className="mt-1 pt-3 border-t border-[#E4EAF2] flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex flex-col">
            {hasDiscount && (
              <span className="text-xs text-[#526075] line-through tabular-nums">
                De {formatBRL(property.precoOriginal)}
              </span>
            )}
            <span className="font-serif-editorial text-xl sm:text-2xl text-[#1A3A6B] tabular-nums">
              {formatBRL(property.preco, property.sobConsulta)}
            </span>
          </div>
          {specs.length > 0 && (
            <span className="text-xs text-[#526075] tabular-nums">
              {specs.join(' · ')}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
