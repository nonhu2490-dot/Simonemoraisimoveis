import { useState, type FormEvent } from 'react';
import { ArrowUp, Check, ExternalLink, Instagram, Mail, MapPin, Phone, Send } from 'lucide-react';
import type { BrokerConfig } from '../types';
import { getBrokerWhatsAppUrl } from '../lib/format';
import { submitSiteLead } from '../lib/api';
import { fireGoogleLeadConversion } from '../lib/tracking';
import { BrandLogoMark } from './BrandLogo';

interface AboutAndFooterProps {
  config: BrokerConfig;
  onOpenAdmin: () => void;
}

export function AboutAndFooter({ config, onOpenAdmin }: AboutAndFooterProps) {
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [objective, setObjective] = useState('Compra de imóvel');
  const [region, setRegion] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedOk, setSubmittedOk] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const bioLines = config.biografia
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const linkBio = config.linkBio || '';
  const hasNonWhatsAppBioLink =
    Boolean(linkBio) && !linkBio.toLowerCase().includes('wa.me');

  const handleLeadSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setSubmittedOk(false);

    if (!clientName.trim() || (!clientPhone.trim() && !clientEmail.trim())) {
      setSubmitError('Informe seu nome e pelo menos telefone ou e-mail.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitSiteLead({
        nome: clientName.trim(),
        telefone: clientPhone.trim(),
        email: clientEmail.trim(),
        interesse: objective,
        bairro: region,
        mensagem: notes.trim(),
      });
      if (!res.ok) {
        setSubmitError(res.error || 'Não foi possível enviar.');
        return;
      }

      fireGoogleLeadConversion(config, objective);
      setSubmittedOk(true);
      setClientName('');
      setClientPhone('');
      setClientEmail('');
      setNotes('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section
        id="sobre"
        className="py-24 sm:py-36 lg:py-44 px-5 sm:px-8 lg:px-12 bg-[#FFFFFF] border-t border-[#E4EAF2]"
      >
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-5">
            {config.fotoCorretorUrl ? (
              <div className="relative w-full bg-[#F6F8FB] border border-[#E4EAF2] overflow-hidden rounded-2xl shadow-[0_14px_40px_rgba(15,31,58,0.06)]">
                <img
                  src={config.fotoCorretorUrl}
                  alt={config.nome}
                  referrerPolicy="no-referrer"
                  className="w-full h-auto block object-cover object-top"
                />
                <div className="absolute inset-0 film-grain opacity-20 pointer-events-none" />
              </div>
            ) : (
              <div className="relative w-full bg-[#F6F8FB] border border-[#E4EAF2] rounded-2xl p-8 sm:p-12 flex flex-col items-center justify-center text-center space-y-8 shadow-[0_14px_40px_rgba(15,31,58,0.05)]">
                <BrandLogoMark size={220} />
                <p className="text-xs uppercase tracking-[0.2em] text-[#C57B27] font-medium">
                  Seu próximo imóvel começa aqui
                </p>
                <div className="w-full pt-6 border-t border-[#E4EAF2] grid grid-cols-3 gap-4">
                  <div>
                    <p className="font-serif-editorial text-2xl sm:text-3xl text-[#0F1F3A]">
                      Venda
                    </p>
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#526075] mt-1">
                      compra segura
                    </p>
                  </div>
                  <div>
                    <p className="font-serif-editorial text-2xl sm:text-3xl text-[#1A3A6B]">
                      Locação
                    </p>
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#526075] mt-1">
                      gestão ágil
                    </p>
                  </div>
                  <div>
                    <p className="font-serif-editorial text-2xl sm:text-3xl text-[#0F1F3A] tabular-nums">
                      11391-F
                    </p>
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#526075] mt-1">
                      CRECI ativo
                    </p>
                  </div>
                </div>
                {config.endereco && (
                  <p className="inline-flex items-start gap-2 text-xs text-[#526075] leading-relaxed max-w-xs">
                    <MapPin className="w-3.5 h-3.5 text-[#B8934A] shrink-0 mt-0.5" />
                    <span>{config.endereco}</span>
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="lg:col-span-7 space-y-8">
            <div>
              <p className="label-editorial text-[#C57B27]">Corretora de Imóveis · {config.cidadeAtuacao}</p>
              <h2 className="mt-3 font-serif-editorial text-4xl sm:text-6xl text-[#0F1F3A] leading-[0.98] [text-wrap:balance]">
                {config.nomeExibicao || config.nome}
              </h2>
            </div>

            <div className="py-6 border-y border-[#E4EAF2] space-y-2.5">
              {bioLines.map((line, i) => (
                <p
                  key={i}
                  className={
                    i === 0
                      ? 'font-serif-editorial text-2xl sm:text-3xl text-[#0F1F3A]'
                      : 'text-sm sm:text-base text-[#526075]'
                  }
                >
                  {line}
                </p>
              ))}
              {hasNonWhatsAppBioLink && (
                <a
                  href={linkBio}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 pt-2 text-sm font-medium text-[#1A3A6B] hover:text-[#B8934A] transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  {linkBio.replace(/^https?:\/\//, '')}
                </a>
              )}
            </div>

            {config.categoriasDestaque.length > 0 && (
              <div>
                <p className="label-editorial text-[#526075] mb-3">Destaques do Perfil</p>
                <p className="text-sm sm:text-base text-[#0F1F3A] leading-relaxed">
                  {config.categoriasDestaque.join(' · ')}
                </p>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href={getBrokerWhatsAppUrl(
                  config,
                  `Olá ${config.nome}, gostaria de conversar sobre imóveis em ${config.cidadeAtuacao}.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-8 py-3.5 bg-[#0F1F3A] text-[#FFFFFF] text-xs uppercase tracking-[0.18em] hover:bg-[#1A3A6B] transition-colors rounded-full"
              >
                <Phone className="w-3.5 h-3.5" />
                WhatsApp {config.telefone}
              </a>
              <a
                href={config.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-8 py-3.5 border border-[#E4EAF2] bg-[#F6F8FB] text-xs uppercase tracking-[0.18em] text-[#0F1F3A] hover:border-[#B8934A] transition-colors rounded-full"
              >
                <Instagram className="w-3.5 h-3.5 text-[#B8934A]" />
                {config.instagram}
              </a>
              {config.email && (
                <a
                  href={`mailto:${config.email}`}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 border border-[#E4EAF2] bg-[#F6F8FB] text-xs uppercase tracking-[0.16em] text-[#0F1F3A] hover:border-[#B8934A] transition-colors rounded-full"
                >
                  <Mail className="w-3.5 h-3.5 text-[#B8934A]" />
                  {config.email}
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      <section
        id="visita"
        className="py-24 sm:py-36 px-5 sm:px-8 lg:px-12 bg-[#F6F8FB] border-t border-[#E4EAF2]"
      >
        <div className="max-w-[1440px] mx-auto space-y-16">
          <div className="max-w-2xl">
            <p className="label-editorial text-[#B8934A]">Atendimento Direto</p>
            <h2 className="mt-3 font-serif-editorial text-4xl sm:text-6xl text-[#0F1F3A] leading-none [text-wrap:balance]">
              Visita <span className="italic text-[#1A3A6B]">exclusiva</span> em três passos
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-12 border-t border-[#E4EAF2] pt-10">
            {[
              {
                num: '01',
                title: 'Escolha o imóvel',
                desc: 'Explore o catálogo publicado ou solicite opções compatíveis com o seu perfil.',
              },
              {
                num: '02',
                title: `Fale com ${config.nome}`,
                desc: `Contato direto pelo WhatsApp ${config.telefone}${config.telefoneComercial ? ` ou ${config.telefoneComercial}` : ''}, ou pelo formulário abaixo.`,
              },
              {
                num: '03',
                title: 'Visita agendada com atenção',
                desc: 'Apresentação presencial acompanhada com transparência, foco no seu objetivo e total agilidade.',
              },
            ].map((step) => (
              <div key={step.num} className="space-y-4">
                <span className="font-serif-editorial text-5xl sm:text-6xl text-[#B8934A] block tabular-nums">
                  {step.num}
                </span>
                <h3 className="font-serif-editorial text-2xl sm:text-3xl text-[#0F1F3A]">
                  {step.title}
                </h3>
                <p className="text-sm sm:text-base text-[#526075] leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleLeadSubmit}
            className="bg-[#FFFFFF] border border-[#E4EAF2] rounded-2xl p-6 sm:p-10 grid grid-cols-1 md:grid-cols-12 gap-5 items-end shadow-[0_14px_40px_rgba(15,31,58,0.04)]"
          >
            <div className="md:col-span-12 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="label-editorial text-[#B8934A]">Fale Comigo</p>
                <h3 className="mt-2 font-serif-editorial text-3xl sm:text-4xl text-[#0F1F3A]">
                  Solicite uma visita ou atendimento personalizado
                </h3>
              </div>
            </div>

            {submitError && (
              <div className="md:col-span-12 p-4 border border-[#B8934A] bg-[#F6F8FB] rounded-xl text-sm text-[#0F1F3A]">
                {submitError}
              </div>
            )}

            {submittedOk && (
              <div className="md:col-span-12 p-4 border border-[#B8934A] bg-[#F6F8FB] rounded-xl text-sm text-[#0F1F3A] flex items-center gap-2.5">
                <Check className="w-4 h-4 text-[#B8934A] shrink-0" />
                Solicitação registrada com sucesso. {config.nome} entrará em contato em breve.
              </div>
            )}

            <div className="md:col-span-4">
              <label className="block text-xs uppercase tracking-[0.14em] text-[#526075] mb-1.5">
                Seu nome *
              </label>
              <input
                type="text"
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Nome completo"
                className="w-full px-4 py-3 bg-[#F6F8FB] border border-[#E4EAF2] focus:border-[#1A3A6B] outline-none text-sm text-[#0F1F3A] placeholder:text-[#526075]/70 rounded-xl"
              />
            </div>

            <div className="md:col-span-4">
              <label className="block text-xs uppercase tracking-[0.14em] text-[#526075] mb-1.5">
                Telefone / WhatsApp *
              </label>
              <input
                type="tel"
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                placeholder="(83) 99999-9999"
                className="w-full px-4 py-3 bg-[#F6F8FB] border border-[#E4EAF2] focus:border-[#1A3A6B] outline-none text-sm text-[#0F1F3A] placeholder:text-[#526075]/70 rounded-xl"
              />
            </div>

            <div className="md:col-span-4">
              <label className="block text-xs uppercase tracking-[0.14em] text-[#526075] mb-1.5">
                E-mail
              </label>
              <input
                type="email"
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                placeholder="seu@email.com"
                className="w-full px-4 py-3 bg-[#F6F8FB] border border-[#E4EAF2] focus:border-[#1A3A6B] outline-none text-sm text-[#0F1F3A] placeholder:text-[#526075]/70 rounded-xl"
              />
            </div>

            <div className="md:col-span-4">
              <label className="block text-xs uppercase tracking-[0.14em] text-[#526075] mb-1.5">
                Finalidade
              </label>
              <select
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                className="w-full px-4 py-3 bg-[#F6F8FB] border border-[#E4EAF2] focus:border-[#1A3A6B] outline-none text-sm text-[#0F1F3A] rounded-xl"
              >
                <option value="Compra de imóvel">Compra de imóvel</option>
                <option value="Venda de imóvel">Venda de imóvel</option>
                <option value="Locação">Locação</option>
                <option value="Avaliação / Consultoria">Avaliação / Consultoria</option>
              </select>
            </div>

            <div className="md:col-span-4">
              <label className="block text-xs uppercase tracking-[0.14em] text-[#526075] mb-1.5">
                Bairro / Região preferida
              </label>
              <input
                type="text"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                placeholder="Ex: Bairro, cidade ou região desejada"
                className="w-full px-4 py-3 bg-[#F6F8FB] border border-[#E4EAF2] focus:border-[#1A3A6B] outline-none text-sm text-[#0F1F3A] placeholder:text-[#526075]/70 rounded-xl"
              />
            </div>

            <div className="md:col-span-4">
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 px-6 bg-[#0F1F3A] text-[#FFFFFF] text-xs uppercase tracking-[0.18em] hover:bg-[#1A3A6B] transition-colors disabled:opacity-50 rounded-full inline-flex items-center justify-center gap-2"
              >
                <Send className="w-3.5 h-3.5" />
                {submitting ? 'Enviando...' : 'Enviar solicitação'}
              </button>
            </div>

            <div className="md:col-span-12">
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Preferência de metragem, quartos, faixa de valor ou melhor horário para contato..."
                className="w-full px-4 py-3 bg-[#F6F8FB] border border-[#E4EAF2] focus:border-[#1A3A6B] outline-none text-sm text-[#0F1F3A] placeholder:text-[#526075]/70 rounded-xl"
              />
            </div>
          </form>
        </div>
      </section>

      <section className="py-24 sm:py-36 px-5 sm:px-8 lg:px-12 bg-gradient-to-b from-[#FFFFFF] to-[#EEF2F7] border-t border-[#E4EAF2] text-center">
        <div className="max-w-3xl mx-auto">
          <p className="label-editorial text-[#B8934A]">Atendimento Direto · {config.cidadeAtuacao}</p>
          <h2 className="mt-4 font-serif-editorial text-4xl sm:text-6xl lg:text-7xl text-[#0F1F3A] leading-[0.98] [text-wrap:balance]">
            Agende uma conversa com <span className="italic text-[#1A3A6B]">{config.nome}</span>
          </h2>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <a
              href={getBrokerWhatsAppUrl(
                config,
                `Olá ${config.nome}, gostaria de agendar uma visita em ${config.cidadeAtuacao}.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-4 bg-[#0F1F3A] text-[#FFFFFF] text-xs uppercase tracking-[0.18em] hover:bg-[#1A3A6B] transition-colors rounded-full"
            >
              WhatsApp {config.telefone}
            </a>
            <a
              href={config.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-4 border border-[#E4EAF2] bg-[#FFFFFF] text-xs uppercase tracking-[0.18em] text-[#0F1F3A] hover:border-[#B8934A] transition-colors rounded-full"
            >
              {config.instagram}
            </a>
          </div>
        </div>
      </section>

      <footer className="bg-[#FFFFFF] border-t border-[#E4EAF2] py-12 px-5 sm:px-8 lg:px-12">
        <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <BrandLogoMark size={52} className="shrink-0" />
            <div>
              <p className="font-serif-editorial text-2xl text-[#0F1F3A]">{config.nome}</p>
              <p className="mt-0.5 text-xs uppercase tracking-[0.16em] text-[#526075]">
                {config.creci} · {config.cidadeAtuacao}
              </p>
              {config.endereco && (
                <p className="mt-1 text-[11px] text-[#526075]">{config.endereco}</p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs uppercase tracking-[0.16em] text-[#526075]">
            <a
              href={getBrokerWhatsAppUrl(
                config,
                `Olá ${config.nome}, vim pelo site e gostaria de atendimento.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#0F1F3A] transition-colors"
            >
              WhatsApp {config.telefone}
            </a>
            <a
              href={config.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#0F1F3A] transition-colors"
            >
              {config.instagram}
            </a>
            {hasNonWhatsAppBioLink && (
              <a
                href={config.linkBio}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#0F1F3A] transition-colors"
              >
                Link da Bio
              </a>
            )}
            <button
              type="button"
              onClick={onOpenAdmin}
              className="px-4 py-2 rounded-full border border-[#E4EAF2] bg-[#F6F8FB] hover:border-[#B8934A] hover:text-[#0F1F3A] transition-colors"
            >
              Admin
            </button>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-label="Voltar ao topo"
              className="p-2.5 rounded-full border border-[#E4EAF2] bg-[#F6F8FB] hover:border-[#B8934A] hover:text-[#0F1F3A] transition-colors"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </footer>
    </>
  );
}
