import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowDown, Instagram, MessageCircle, Play } from 'lucide-react';
import type { BrokerConfig, PropertyItem } from '../types';
import { formatArea, formatBRL, getBrokerWhatsAppUrl, isReducedMotion } from '../lib/format';
import { BrandLogoMark } from './BrandLogo';

interface HeroProps {
  config: BrokerConfig;
  properties: PropertyItem[];
  ready: boolean;
  onExplore: () => void;
  onRequestVisit: () => void;
}

interface HeroSlide {
  url: string;
  label: string;
  sublabel: string;
}

export function Hero({ config, properties, ready, onExplore, onRequestVisit }: HeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hairlineRef = useRef<HTMLDivElement>(null);
  const logoFloatRef = useRef<HTMLDivElement>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check, { passive: true });
    return () => window.removeEventListener('resize', check);
  }, []);

  const slides: HeroSlide[] = useMemo(() => {
    const list: HeroSlide[] = [];
    const seen = new Set<string>();

    properties.forEach((p) => {
      const cover = p.capaUrl || p.fotos[0];
      const meta = [
        p.areaM2 > 0 ? formatArea(p.areaM2) : null,
        !p.sobConsulta && p.preco
          ? `${formatBRL(p.preco)}${p.finalidade === 'aluguel' ? '/mês' : ''}`
          : null,
      ]
        .filter(Boolean)
        .join(' · ');
      if (cover && !seen.has(cover)) {
        seen.add(cover);
        list.push({
          url: cover,
          label: meta ? `${p.bairro || p.cidade} · ${meta}` : p.empreendimento || p.bairro || p.cidade,
          sublabel: p.tipo,
        });
      }
    });

    properties.forEach((p) => {
      const meta = [
        p.areaM2 > 0 ? formatArea(p.areaM2) : null,
        !p.sobConsulta && p.preco
          ? `${formatBRL(p.preco)}${p.finalidade === 'aluguel' ? '/mês' : ''}`
          : null,
      ]
        .filter(Boolean)
        .join(' · ');
      const extras = p.fotos.filter((u) => u && !seen.has(u)).slice(0, 2);
      extras.forEach((url) => {
        seen.add(url);
        list.push({
          url,
          label: meta ? `${p.bairro || p.cidade} · ${meta}` : p.empreendimento || p.bairro || p.cidade,
          sublabel: p.tipo,
        });
      });
    });

    return list.slice(0, 12);
  }, [properties]);

  useEffect(() => {
    if (activeSlide >= slides.length) {
      setActiveSlide(0);
    }
  }, [slides.length, activeSlide]);

  useEffect(() => {
    if (slides.length <= 1) {
      setActiveSlide(0);
      return;
    }
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  const activeVideoUrl = isMobile
    ? config.videoEntradaMobileUrl || config.videoEntradaDesktopUrl
    : config.videoEntradaDesktopUrl || config.videoEntradaMobileUrl;

  const hasVideo = Boolean(activeVideoUrl);

  useEffect(() => {
    if (!hasVideo || !videoRef.current) return;
    const el = videoRef.current;
    el.muted = true;
    const playPromise = el.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => setAutoplayBlocked(true));
    }
  }, [hasVideo, activeVideoUrl]);

  useEffect(() => {
    if (!ready || isReducedMotion()) return;
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      const lines = section.querySelectorAll('.hero-reveal-line');
      if (lines.length > 0) {
        gsap.fromTo(
          lines,
          { yPercent: 105, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.9,
            stagger: 0.08,
            ease: 'power3.out',
          }
        );
      }

      if (hairlineRef.current) {
        gsap.fromTo(
          hairlineRef.current,
          { scaleX: 0 },
          { scaleX: 1, duration: 0.95, delay: 0.12, ease: 'expo.out' }
        );
      }

      if (logoFloatRef.current) {
        gsap.fromTo(
          logoFloatRef.current,
          { scale: 0.94, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.95, ease: 'power3.out' }
        );

        gsap.to(logoFloatRef.current, {
          y: -8,
          duration: 3.8,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }
    }, sectionRef);

    let cleanupMouse: (() => void) | undefined;
    if (window.matchMedia('(pointer: fine)').matches && logoFloatRef.current) {
      const target = logoFloatRef.current;
      const xTo = gsap.quickTo(target, 'x', { duration: 0.6, ease: 'power3.out' });
      const rotYTo = gsap.quickTo(target, 'rotationY', { duration: 0.75, ease: 'power3.out' });
      const rotXTo = gsap.quickTo(target, 'rotationX', { duration: 0.75, ease: 'power3.out' });

      const onMove = (e: MouseEvent) => {
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        xTo(nx * 20);
        rotYTo(nx * 10);
        rotXTo(-ny * 6);
      };
      window.addEventListener('mousemove', onMove, { passive: true });
      cleanupMouse = () => window.removeEventListener('mousemove', onMove);
    }

    return () => {
      cleanupMouse?.();
      ctx.revert();
    };
  }, [ready, hasVideo]);

  const handleManualPlay = () => {
    if (videoRef.current) {
      videoRef.current.muted = true;
      videoRef.current.play().then(() => setAutoplayBlocked(false)).catch(() => {});
    }
  };

  const parts = config.nome.trim().split(' ');
  const firstName = parts[0] || 'Simone';
  const restName = parts.slice(1).join(' ') || 'Morais';
  const nextSlide = slides.length > 1 ? (activeSlide + 1) % slides.length : -1;
  const prevSlide = slides.length > 1 ? (activeSlide - 1 + slides.length) % slides.length : -1;

  return (
    <section
      id="entrada"
      ref={sectionRef}
      className="relative min-h-[100svh] w-full flex flex-col justify-between pt-24 sm:pt-32 pb-8 sm:pb-12 px-5 sm:px-8 lg:px-12 overflow-hidden bg-[#FFFFFF]"
    >
      {hasVideo ? (
        <div className="absolute inset-0 z-0 overflow-hidden">
          <video
            ref={videoRef}
            src={activeVideoUrl}
            poster={config.capaEntradaUrl || undefined}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-white via-white/65 to-white/45" />
          {autoplayBlocked && (
            <button
              type="button"
              onClick={handleManualPlay}
              aria-label="Reproduzir vídeo de entrada"
              className="absolute bottom-24 right-6 z-20 inline-flex items-center gap-2 px-5 py-2.5 bg-white/90 backdrop-blur-md border border-[#B8934A] text-xs uppercase tracking-[0.14em] text-[#0F1F3A] rounded-full"
            >
              <Play className="w-3.5 h-3.5 text-[#B8934A]" />
              Reproduzir
            </button>
          )}
        </div>
      ) : slides.length > 0 ? (
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none select-none">
          {slides.map((slide, idx) => {
            const shouldMount = idx === activeSlide || idx === nextSlide || idx === prevSlide || idx === 0;
            if (!shouldMount) return null;
            const isActive = idx === activeSlide;
            return (
              <div
                key={slide.url}
                style={{
                  opacity: isActive ? 1 : 0,
                  transform: isActive
                    ? `scale(1.08) translate3d(${idx % 2 === 0 ? '-1.5%' : '1.5%'}, 0, 0)`
                    : 'scale(1.01) translate3d(0, 0, 0)',
                  transition:
                    'opacity 1500ms cubic-bezier(0.4, 0, 0.2, 1), transform 7000ms cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                }}
                className="absolute inset-0 will-change-[opacity,transform]"
              >
                <img
                  src={slide.url}
                  alt={slide.label}
                  referrerPolicy="no-referrer"
                  decoding="async"
                  loading={idx === 0 || isActive || idx === nextSlide ? 'eager' : 'lazy'}
                  fetchPriority={idx === 0 ? 'high' : 'low'}
                  className="w-full h-full object-cover"
                />
              </div>
            );
          })}
          <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/70 to-white/18" />
          <div className="absolute inset-0 bg-gradient-to-t from-white/90 via-white/18 to-white/38" />
        </div>
      ) : (
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
          <div className="absolute inset-0 light-arch-grid" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(26,58,107,0.06),transparent_58%),radial-gradient(ellipse_at_bottom_left,rgba(184,147,74,0.07),transparent_55%),linear-gradient(to_bottom,#FFFFFF,#F6F8FB,#FFFFFF)]" />
        </div>
      )}

      <div className="relative z-10 max-w-[1440px] w-full mx-auto flex-1 flex flex-col justify-center py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8 items-center">
          <div className="lg:col-span-8">
            <div className="overflow-hidden mb-4 sm:mb-6">
              <p className="hero-reveal-line label-editorial text-[#1A3A6B]">
                Simone Morais Imóveis · Compra · Venda · Locação
              </p>
            </div>

            <h1 className="font-serif-editorial font-normal text-[#0F1F3A] leading-[0.88] tracking-[-0.03em] text-[clamp(3.6rem,11.5vw,9.75rem)] [text-wrap:balance]">
              <span className="line-mask">
                <span className="hero-reveal-line inline-block">
                  {firstName}
                </span>
              </span>
              <span className="line-mask">
                <span className="hero-reveal-line inline-block italic text-[#B8934A]">
                  {restName}
                </span>
              </span>
            </h1>

            <div
              ref={hairlineRef}
              className="mt-7 sm:mt-10 h-[1px] w-full max-w-2xl bg-[#B8934A]/70 origin-left"
            />

            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-[#526075] font-medium">
              <span>Seu próximo imóvel começa aqui</span>
              <span aria-hidden="true" className="text-[#C57B27]">·</span>
              <span>{config.creci}</span>
              <span aria-hidden="true" className="text-[#C57B27]">·</span>
              <span>{config.cidadeAtuacao}</span>
            </div>

            {!hasVideo && slides.length > 0 && slides[activeSlide] && (
              <p className="mt-5 text-xs uppercase tracking-[0.14em] text-[#0F1F3A]/80 font-medium tabular-nums">
                {slides[activeSlide].sublabel} · {slides[activeSlide].label}
              </p>
            )}
          </div>

          <div
            className="lg:col-span-4 flex flex-col items-start lg:items-end justify-center"
            style={{ perspective: '900px' }}
          >
            <div ref={logoFloatRef} className="select-none">
              <BrandLogoMark
                size={isMobile ? 210 : 340}
                animateStrokes
                className="drop-shadow-[0_12px_28px_rgba(15,31,58,0.06)]"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 max-w-[1440px] w-full mx-auto pt-6 sm:pt-8 border-t border-[#E4EAF2] flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3.5">
          <a
            href={getBrokerWhatsAppUrl(
              config,
              `Olá ${config.nome}, vim pelo site e gostaria de falar sobre imóveis.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            data-magnetic="true"
            className="inline-flex items-center gap-2 px-7 sm:px-8 py-3.5 sm:py-4 bg-[#0F1F3A] text-white text-xs uppercase tracking-[0.14em] font-medium hover:bg-[#1A3A6B] transition-colors duration-200 rounded-full whitespace-nowrap"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            WhatsApp {config.telefone}
          </a>
          <button
            type="button"
            onClick={onRequestVisit}
            className="inline-flex items-center justify-center px-6 sm:px-7 py-3.5 sm:py-4 border border-[#0F1F3A]/20 bg-white text-xs uppercase tracking-[0.14em] font-medium text-[#0F1F3A] hover:border-[#B8934A] transition-colors duration-200 rounded-full whitespace-nowrap"
          >
            Solicitar atendimento
          </button>
          <a
            href={config.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 sm:px-6 py-3.5 sm:py-4 border border-[#E4EAF2] bg-[#F6F8FB] text-xs uppercase tracking-[0.12em] font-medium text-[#0F1F3A] hover:border-[#B8934A] transition-colors rounded-full whitespace-nowrap"
          >
            <Instagram className="w-3.5 h-3.5 text-[#B8934A]" />
            {config.instagram}
          </a>
        </div>

        <div className="flex items-center justify-between md:justify-end gap-4">
          {!hasVideo && slides.length > 1 && (
            <div className="flex items-center gap-1.5" role="tablist" aria-label="Fotos dos imóveis">
              {slides.map((s, idx) => (
                <button
                  key={s.url}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeSlide}
                  aria-label={`Ver foto ${idx + 1}`}
                  onClick={() => setActiveSlide(idx)}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    idx === activeSlide ? 'w-6 bg-[#B8934A]' : 'w-1.5 bg-[#0F1F3A]/20 hover:bg-[#0F1F3A]/45'
                  }`}
                />
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={onExplore}
            className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full border border-[#E4EAF2] bg-[#F6F8FB] text-xs uppercase tracking-[0.14em] text-[#526075] hover:text-[#0F1F3A] hover:border-[#B8934A] transition-colors shrink-0"
          >
            <span className="hidden sm:inline">Ver portfólio</span>
            <span className="sm:hidden">Imóveis</span>
            <ArrowDown className="w-3.5 h-3.5 text-[#B8934A]" />
          </button>
        </div>
      </div>
    </section>
  );
}
