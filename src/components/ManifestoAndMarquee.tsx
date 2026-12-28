import type { BrokerConfig } from '../types';

interface ManifestoAndMarqueeProps {
  config: BrokerConfig;
}

export function ManifestoAndMarquee({ config }: ManifestoAndMarqueeProps) {
  const marqueeItems = [
    'Simone Morais Imóveis',
    'Compra · Venda · Locação',
    'CRECI 11391-F',
    'Seu Próximo Imóvel Começa Aqui',
  ];

  const pillars = [
    {
      num: '01',
      title: 'Avaliação de Mercado',
      desc: `Análise criteriosa do valor real de cada imóvel em ${config.cidadeAtuacao} para garantir uma compra segura ou uma venda competitiva.`,
    },
    {
      num: '02',
      title: 'Segurança Jurídica',
      desc: 'Conferência completa de documentação, matrícula, certidões e contratos — tranquilidade do primeiro contato até a escritura.',
    },
    {
      num: '03',
      title: 'Venda e Locação',
      desc: 'Atendimento direto e transparente com compradores, proprietários e locatários, da visita inicial à entrega das chaves.',
    },
  ];

  const services = [
    {
      index: '01.',
      title: 'Venda de Imóveis',
      desc: 'Atendimento próximo para encontrar a casa ou apartamento ideal para a sua família ou investimento.',
    },
    {
      index: '02.',
      title: 'Alugados',
      desc: 'Gestão clara e ágil para locação de imóveis, com acompanhamento contratual do início às chaves.',
    },
    {
      index: '03.',
      title: 'Vendidos',
      desc: 'Histórico comprovado de negociações concluídas e clientes satisfeitos realizando o sonho do imóvel próprio.',
    },
    {
      index: '04.',
      title: 'Atendimento Direto',
      desc: 'Fale diretamente com Simone Morais pelo WhatsApp ou Instagram com respostas rápidas e objetivas.',
    },
  ];

  return (
    <>
      <section className="relative py-20 sm:py-32 px-5 sm:px-8 lg:px-12 bg-[#F6F8FB] border-t border-[#E4EAF2] cv-auto">
        <div className="max-w-[1440px] mx-auto space-y-16 sm:space-y-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-3 space-y-2">
              <p className="label-editorial text-[#1A3A6B]">Atuação</p>
              <p className="text-sm text-[#526075]">{config.creci}</p>
              <p className="text-sm text-[#526075]">{config.cidadeAtuacao}</p>
            </div>

            <div className="lg:col-span-9">
              <h2 className="font-serif-editorial font-normal text-[#0F1F3A] leading-[1.06] tracking-[-0.02em] text-[clamp(2.15rem,5vw,4.5rem)] [text-wrap:balance]">
                Seu próximo imóvel começa aqui, com atendimento próximo e transparente.
              </h2>

              <div className="mt-8 sm:mt-12 pt-8 border-t border-[#E4EAF2] flex flex-wrap items-center justify-between gap-6">
                <p className="text-sm sm:text-base text-[#526075] max-w-xl leading-relaxed">
                  Compra, venda e locação com dedicação em cada etapa — da primeira conversa até a entrega das chaves.
                </p>
                <span className="font-serif-editorial italic text-2xl text-[#C57B27]">
                  Simone Morais Imóveis
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {pillars.map((pillar) => (
              <div
                key={pillar.num}
                className="bg-white border border-[#E4EAF2] rounded-2xl p-7 sm:p-8 space-y-3 hover:border-[#C57B27]/70 transition-colors"
              >
                <span className="font-serif-editorial text-4xl sm:text-5xl text-[#0F1F3A] tabular-nums block">
                  {pillar.num}
                </span>
                <h3 className="font-serif-editorial text-2xl sm:text-3xl text-[#1A3A6B]">
                  {pillar.title}
                </h3>
                <p className="text-sm text-[#526075] leading-relaxed">{pillar.desc}</p>
              </div>
            ))}
          </div>

          <div className="pt-8 border-t border-[#E4EAF2] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {services.map((srv) => (
              <div key={srv.index} className="space-y-2.5">
                <span className="font-serif-editorial text-xl text-[#C57B27] tabular-nums">
                  {srv.index}
                </span>
                <h3 className="font-serif-editorial text-2xl text-[#0F1F3A]">
                  {srv.title}
                </h3>
                <p className="text-sm text-[#526075] leading-relaxed">{srv.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div
        aria-hidden="true"
        className="py-7 sm:py-9 border-y border-[#E4EAF2] bg-white overflow-hidden select-none"
      >
        <div className="marquee-track flex w-max items-center whitespace-nowrap">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center">
              {marqueeItems.map((item, idx) => (
                <span key={`${dup}-${idx}`} className="flex items-center">
                  <span className="font-serif-editorial marquee-hollow text-[clamp(2.2rem,5vw,4.5rem)] leading-none px-6 sm:px-10 tracking-tight">
                    {item}
                  </span>
                  <span className="text-[#C57B27] text-xl">·</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
