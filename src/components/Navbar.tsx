import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { BrokerConfig } from '../types';
import { getBrokerWhatsAppUrl } from '../lib/format';
import { BrandLogoMark } from './BrandLogo';

interface NavbarProps {
  config: BrokerConfig;
  hasFeatured: boolean;
  hasDevelopments: boolean;
  onNavigateSection: (id: string) => void;
}

export function Navbar({ config, hasFeatured, hasDevelopments, onNavigateSection }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0);
      setScrolled(y > 40);
      if (y > 180 && y > lastY + 8) {
        setHidden(true);
      } else if (y < lastY - 8 || y < 120) {
        setHidden(false);
      }
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const links = [
    ...(hasFeatured ? [{ id: 'colecao', label: 'Destaques' }] : []),
    { id: 'portfolio', label: 'Imóveis' },
    ...(hasDevelopments ? [{ id: 'empreendimentos', label: 'Lançamentos' }] : []),
    { id: 'sobre', label: 'Sobre' },
    { id: 'visita', label: 'Contato' },
  ].slice(0, 5);

  const handleLink = (id: string) => {
    setMobileOpen(false);
    onNavigateSection(id);
  };

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
          hidden ? '-translate-y-full' : 'translate-y-0'
        } ${
          scrolled
            ? 'bg-white/95 backdrop-blur-md border-b border-[#E4EAF2]'
            : 'bg-white/80 backdrop-blur-sm border-b border-transparent'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 h-18 sm:h-20 flex items-center justify-between gap-8">
          <a
            href="#entrada"
            onClick={(e) => {
              e.preventDefault();
              handleLink('entrada');
            }}
            className="inline-flex items-center gap-2.5 font-serif-editorial text-2xl sm:text-[1.7rem] tracking-tight text-[#0F1F3A] whitespace-nowrap shrink-0"
          >
            <BrandLogoMark size={48} className="shrink-0" />
            <span>{config.nome}</span>
          </a>

          <nav className="hidden md:flex items-center gap-7 lg:gap-9" aria-label="Navegação principal">
            {links.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLink(item.id);
                }}
                className="rolling-link gold-underline text-xs uppercase tracking-[0.14em] text-[#526075] hover:text-[#0F1F3A] whitespace-nowrap shrink-0 py-1 font-medium"
              >
                <span className="rolling-link-inner">
                  <span>{item.label}</span>
                  <span className="rolling-link-clone text-[#0F1F3A]" aria-hidden="true">
                    {item.label}
                  </span>
                </span>
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href={getBrokerWhatsAppUrl(
                config,
                `Olá ${config.nome}, vim pelo site e gostaria de atendimento sobre imóveis.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center justify-center px-6 py-2.5 text-xs uppercase tracking-[0.14em] font-medium bg-[#0F1F3A] text-white hover:bg-[#1A3A6B] transition-colors duration-200 rounded-full whitespace-nowrap shrink-0"
            >
              Fale Comigo
            </a>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
              className="md:hidden p-2.5 text-[#0F1F3A] border border-[#E4EAF2] bg-white rounded-full"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
        {scrolled && (
          <div className="h-[1px] w-full bg-[#E4EAF2] overflow-hidden">
            <div
              className="h-full bg-[#B8934A] origin-left transition-transform duration-150"
              style={{ transform: `scaleX(${scrollProgress})` }}
            />
          </div>
        )}
      </header>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-white pt-24 px-6 pb-8 flex flex-col justify-between md:hidden">
          <nav className="flex flex-col gap-5">
            {links.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLink(item.id)}
                className="flex items-baseline justify-between py-3 border-b border-[#E4EAF2] text-left"
              >
                <span className="font-serif-editorial text-3xl text-[#0F1F3A]">{item.label}</span>
                <span className="font-serif-editorial text-xl text-[#B8934A] tabular-nums">
                  {String(idx + 1).padStart(2, '0')}
                </span>
              </button>
            ))}
          </nav>
          <div className="space-y-4">
            <a
              href={getBrokerWhatsAppUrl(
                config,
                `Olá ${config.nome}, vim pelo site e gostaria de atendimento.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3.5 px-6 flex items-center justify-center bg-[#0F1F3A] text-white text-xs uppercase tracking-[0.16em] rounded-full"
            >
              WhatsApp {config.telefone}
            </a>
            <p className="text-xs text-[#526075] text-center tracking-[0.14em] uppercase">
              {config.creci} · {config.cidadeAtuacao}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
