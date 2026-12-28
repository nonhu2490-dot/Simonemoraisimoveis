import { useMemo, useState } from 'react';
import { Instagram, MessageCircle, Search, SlidersHorizontal, X } from 'lucide-react';
import type { BrokerConfig, PropertyItem } from '../types';
import { getBrokerWhatsAppUrl } from '../lib/format';
import { PropertyCard } from './PropertyCard';

interface PortfolioSectionProps {
  config: BrokerConfig;
  properties: PropertyItem[];
  selectedBairro: string;
  onChangeBairro: (bairro: string) => void;
  onSelectProperty: (property: PropertyItem, el: HTMLElement | null) => void;
}

export function PortfolioSection({
  config,
  properties,
  selectedBairro,
  onChangeBairro,
  onSelectProperty,
}: PortfolioSectionProps) {
  const [search, setSearch] = useState('');
  const [selectedTipo, setSelectedTipo] = useState<string>('todos');
  const [quartosMin, setQuartosMin] = useState<string>('todos');
  const [faixaPreco, setFaixaPreco] = useState<string>('todas');
  const [ordenacao, setOrdenacao] = useState<'padrao' | 'menor-preco' | 'maior-preco' | 'maior-area'>('padrao');

  const categoriasDisponiveis = useMemo(() => {
    const map = new Map<string, number>();
    properties.forEach((p) => {
      const tipo = (p.tipo || 'Outros').trim();
      map.set(tipo, (map.get(tipo) || 0) + 1);
    });
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0], 'pt-BR'));
  }, [properties]);

  const bairrosDisponiveis = useMemo(() => {
    const set = new Set<string>();
    properties.forEach((p) => {
      if (p.bairro?.trim()) set.add(p.bairro.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [properties]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    const list = properties.filter((p) => {
      if (selectedTipo !== 'todos' && (p.tipo || 'Outros').trim().toLowerCase() !== selectedTipo.toLowerCase()) {
        return false;
      }
      if (selectedBairro !== 'todos' && p.bairro.trim().toLowerCase() !== selectedBairro.toLowerCase()) {
        return false;
      }
      if (quartosMin !== 'todos' && p.quartos < Number(quartosMin)) {
        return false;
      }
      if (faixaPreco !== 'todas') {
        if (faixaPreco === 'sob-consulta') {
          if (!p.sobConsulta && p.preco && p.preco > 0) return false;
        } else {
          const val = p.preco || 0;
          if (p.sobConsulta || val <= 0) return false;
          if (faixaPreco === 'ate-500k' && val > 500000) return false;
          if (faixaPreco === '500k-1m' && (val < 500000 || val > 1000000)) return false;
          if (faixaPreco === 'acima-1m' && val < 1000000) return false;
        }
      }
      if (term) {
        const hay = `${p.titulo} ${p.bairro} ${p.cidade} ${p.tipo} ${p.codigo} ${p.empreendimento || ''} ${p.endereco || ''} ${p.descricao}`.toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    });

    if (ordenacao === 'menor-preco') {
      return [...list].sort((a, b) => (a.preco ?? Number.MAX_SAFE_INTEGER) - (b.preco ?? Number.MAX_SAFE_INTEGER));
    }
    if (ordenacao === 'maior-preco') {
      return [...list].sort((a, b) => (b.preco ?? 0) - (a.preco ?? 0));
    }
    if (ordenacao === 'maior-area') {
      return [...list].sort((a, b) => b.areaM2 - a.areaM2);
    }
    return [...list].sort((a, b) => a.ordem - b.ordem);
  }, [properties, selectedTipo, selectedBairro, quartosMin, faixaPreco, search, ordenacao]);

  const hasFiltersActive =
    search.trim() !== '' ||
    selectedTipo !== 'todos' ||
    selectedBairro !== 'todos' ||
    quartosMin !== 'todos' ||
    faixaPreco !== 'todas';

  const resetFilters = () => {
    setSearch('');
    setSelectedTipo('todos');
    onChangeBairro('todos');
    setQuartosMin('todos');
    setFaixaPreco('todas');
    setOrdenacao('padrao');
  };

  return (
    <section
      id="portfolio"
      className="py-20 sm:py-32 px-5 sm:px-8 lg:px-12 bg-white"
    >
      <div className="max-w-[1440px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-10 sm:pb-12 border-b border-[#E4EAF2]">
          <div className="lg:col-span-7">
            <p className="label-editorial text-[#1A3A6B]">Compra · Venda · Locação</p>
            <h2 className="mt-3 font-serif-editorial font-normal text-[#0F1F3A] leading-[0.96] text-[clamp(2.5rem,5vw,4.75rem)]">
              Portfólio de <span className="italic text-[#B8934A]">imóveis</span>
            </h2>
          </div>
          <div className="lg:col-span-5 lg:text-right">
            <p className="text-sm text-[#526075] tabular-nums">
              {properties.length === 0
                ? `Oportunidades atualizadas diretamente por ${config.nome} em ${config.cidadeAtuacao}.`
                : `${filtered.length} ${filtered.length === 1 ? 'imóvel encontrado' : 'imóveis disponíveis'}`}
            </p>
          </div>
        </div>

        {properties.length > 0 && (
          <>
            <div className="pt-7 flex flex-wrap items-center gap-2.5" role="tablist" aria-label="Categorias de imóveis">
              <button
                type="button"
                role="tab"
                aria-selected={selectedTipo === 'todos'}
                onClick={() => setSelectedTipo('todos')}
                className={`px-5 py-2.5 text-xs uppercase tracking-[0.12em] font-medium rounded-full transition-colors ${
                  selectedTipo === 'todos'
                    ? 'bg-[#0F1F3A] text-white'
                    : 'bg-[#F6F8FB] border border-[#E4EAF2] text-[#526075] hover:border-[#B8934A] hover:text-[#0F1F3A]'
                }`}
              >
                Todos ({properties.length})
              </button>
              {categoriasDisponiveis.map(([tipo, count]) => (
                <button
                  key={tipo}
                  type="button"
                  role="tab"
                  aria-selected={selectedTipo === tipo}
                  onClick={() => setSelectedTipo(tipo)}
                  className={`px-5 py-2.5 text-xs uppercase tracking-[0.12em] font-medium rounded-full transition-colors ${
                    selectedTipo === tipo
                      ? 'bg-[#0F1F3A] text-white'
                      : 'bg-[#F6F8FB] border border-[#E4EAF2] text-[#526075] hover:border-[#B8934A] hover:text-[#0F1F3A]'
                  }`}
                >
                  {tipo} ({count})
                </button>
              ))}
            </div>

            <div className="py-6 border-b border-[#E4EAF2] grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              <div className="md:col-span-4 relative">
                <Search className="w-4 h-4 text-[#526075] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar por condomínio, bairro, código..."
                  aria-label="Buscar imóveis"
                  className="w-full pl-10 pr-4 py-3 bg-[#F6F8FB] border border-[#E4EAF2] focus:border-[#1A3A6B] outline-none text-sm text-[#0F1F3A] placeholder:text-[#526075] rounded-xl"
                />
              </div>

              <div className="md:col-span-8 flex flex-wrap items-center gap-2.5 sm:gap-3 md:justify-end">
                <span className="hidden xl:inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.12em] text-[#526075] mr-1">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#B8934A]" />
                  Filtrar
                </span>

                <select
                  value={selectedBairro}
                  onChange={(e) => onChangeBairro(e.target.value)}
                  aria-label="Filtrar por bairro"
                  className="px-3.5 py-3 bg-[#F6F8FB] border border-[#E4EAF2] focus:border-[#1A3A6B] outline-none text-xs uppercase tracking-[0.1em] text-[#0F1F3A] rounded-xl"
                >
                  <option value="todos">Todos os bairros</option>
                  {bairrosDisponiveis.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>

                <select
                  value={quartosMin}
                  onChange={(e) => setQuartosMin(e.target.value)}
                  aria-label="Filtrar por quantidade de quartos"
                  className="px-3.5 py-3 bg-[#F6F8FB] border border-[#E4EAF2] focus:border-[#1A3A6B] outline-none text-xs uppercase tracking-[0.1em] text-[#0F1F3A] rounded-xl"
                >
                  <option value="todos">Quartos</option>
                  <option value="2">2+ quartos</option>
                  <option value="3">3+ quartos</option>
                  <option value="4">4+ quartos</option>
                </select>

                <select
                  value={faixaPreco}
                  onChange={(e) => setFaixaPreco(e.target.value)}
                  aria-label="Filtrar por faixa de preço"
                  className="px-3.5 py-3 bg-[#F6F8FB] border border-[#E4EAF2] focus:border-[#1A3A6B] outline-none text-xs uppercase tracking-[0.1em] text-[#0F1F3A] rounded-xl"
                >
                  <option value="todas">Faixa de valor</option>
                  <option value="ate-500k">Até R$ 500 mil</option>
                  <option value="500k-1m">R$ 500 mil a R$ 1M</option>
                  <option value="acima-1m">Acima de R$ 1 milhão</option>
                  <option value="sob-consulta">Sob consulta</option>
                </select>

                <select
                  value={ordenacao}
                  onChange={(e) => setOrdenacao(e.target.value as any)}
                  aria-label="Ordenar imóveis"
                  className="px-3.5 py-3 bg-[#F6F8FB] border border-[#E4EAF2] focus:border-[#1A3A6B] outline-none text-xs uppercase tracking-[0.1em] text-[#0F1F3A] rounded-xl"
                >
                  <option value="padrao">Ordem em destaque</option>
                  <option value="menor-preco">Menor preço</option>
                  <option value="maior-preco">Maior preço</option>
                  <option value="maior-area">Maior área</option>
                </select>

                {hasFiltersActive && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs uppercase tracking-[0.12em] text-[#526075] hover:text-[#0F1F3A] rounded-full border border-[#E4EAF2] bg-[#F6F8FB]"
                  >
                    <X className="w-3.5 h-3.5" />
                    Limpar
                  </button>
                )}
              </div>
            </div>
          </>
        )}

        {properties.length === 0 ? (
          <div className="py-16 sm:py-24 px-6 sm:px-12 mt-10 bg-[#F6F8FB] border border-[#E4EAF2] rounded-2xl text-center">
            <p className="label-editorial text-[#1A3A6B]">Atendimento Direto · {config.cidadeAtuacao}</p>
            <h3 className="mt-4 font-serif-editorial text-3xl sm:text-5xl text-[#0F1F3A] [text-wrap:balance]">
              Consulte as oportunidades <span className="italic text-[#B8934A]">disponíveis</span> agora
            </h3>
            <p className="mt-5 text-sm sm:text-base text-[#526075] max-w-xl mx-auto leading-relaxed">
              O catálogo online está sendo atualizado com novos imóveis para compra, venda e locação em {config.cidadeAtuacao}. Fale direto com {config.nome} pelo WhatsApp ou acompanhe os lançamentos e entregas no Instagram.
            </p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
              <a
                href={getBrokerWhatsAppUrl(
                  config,
                  `Olá ${config.nome}, vim pelo site e gostaria de conhecer os imóveis disponíveis em ${config.cidadeAtuacao}.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#0F1F3A] text-white text-xs uppercase tracking-[0.14em] font-medium hover:bg-[#1A3A6B] transition-colors rounded-full"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp {config.telefone}
              </a>
              <a
                href={config.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-8 py-3.5 border border-[#E4EAF2] bg-white text-xs uppercase tracking-[0.14em] font-medium text-[#0F1F3A] hover:border-[#B8934A] transition-colors rounded-full"
              >
                <Instagram className="w-4 h-4 text-[#B8934A]" />
                {config.instagram}
              </a>
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center border border-[#E4EAF2] bg-[#F6F8FB] rounded-2xl mt-10 px-6">
            <p className="font-serif-editorial text-3xl text-[#0F1F3A]">
              Nenhum imóvel encontrado para esta busca
            </p>
            <p className="mt-3 text-sm text-[#526075]">
              Ajuste os filtros aplicados para visualizar todos os imóveis publicados.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 px-7 py-3 border border-[#0F1F3A] text-xs uppercase tracking-[0.14em] text-[#0F1F3A] hover:bg-[#0F1F3A] hover:text-white transition-colors rounded-full"
            >
              Mostrar todos os imóveis
            </button>
          </div>
        ) : (
          <div className="mt-10 sm:mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12 sm:gap-y-16">
            {filtered.map((property, idx) => (
              <PropertyCard
                key={property.id}
                property={property}
                index={idx}
                onSelect={onSelectProperty}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
