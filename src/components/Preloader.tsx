import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { isReducedMotion } from '../lib/format';

interface PreloaderProps {
  onComplete: () => void;
}

/**
 * 7-second free-standing cinematic architectural intro in pure light:
 * 1) Draws a contemporary two-story residence stroke-by-stroke (no box/circle/card)
 * 2) Illuminates sunlit glass & reflecting pool in soft sapphire-champagne tones
 * 3) Writes "Simone Morais" in live stroke-to-ink calligraphy
 * 4) Sweeps bright daylight shimmer and parts cleanly at 7.0s
 */
export function Preloader({ onComplete }: PreloaderProps) {
  const [done, setDone] = useState(false);
  const [percent, setPercent] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const topCurtainRef = useRef<HTMLDivElement>(null);
  const bottomCurtainRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sweepRef = useRef<HTMLDivElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const finishIntro = () => {
    setDone(true);
    onComplete();
  };

  useEffect(() => {
    if (isReducedMotion()) {
      finishIntro();
      return;
    }

    const counter = { val: 0 };
    const ctx = gsap.context(() => {
      const root = containerRef.current;
      if (!root) return;

      const houseStrokes = root.querySelectorAll('.arch-draw') as NodeListOf<SVGGeometryElement>;
      houseStrokes.forEach((el) => {
        const len = typeof el.getTotalLength === 'function' ? el.getTotalLength() : 320;
        gsap.set(el, { strokeDasharray: len, strokeDashoffset: len });
      });

      const guideLines = root.querySelectorAll('.arch-guide');
      const warmFills = root.querySelectorAll('.arch-glow');
      const poolFills = root.querySelectorAll('.arch-pool');
      const nameStrokes = root.querySelectorAll('.name-write');
      const nameFills = root.querySelectorAll('.name-fill');
      const penLine = root.querySelector('.pen-underline') as SVGGeometryElement | null;

      if (penLine && typeof penLine.getTotalLength === 'function') {
        const penLen = penLine.getTotalLength();
        gsap.set(penLine, { strokeDasharray: penLen, strokeDashoffset: penLen });
      }

      gsap.set(guideLines, { opacity: 0 });
      gsap.set(warmFills, { opacity: 0 });
      gsap.set(poolFills, { opacity: 0 });
      gsap.set(nameStrokes, { strokeDasharray: 460, strokeDashoffset: 460, opacity: 1 });
      gsap.set(nameFills, { opacity: 0 });
      gsap.set(subtitleRef.current, { opacity: 0, y: 10 });

      const tl = gsap.timeline({
        onComplete: finishIntro,
      });
      timelineRef.current = tl;

      tl.to(
        guideLines,
        { opacity: 1, duration: 0.65, stagger: 0.04, ease: 'power2.out' },
        0
      );

      tl.to(
        houseStrokes,
        {
          strokeDashoffset: 0,
          duration: 1.8,
          stagger: 0.045,
          ease: 'power2.inOut',
        },
        0.15
      );

      tl.to(
        warmFills,
        { opacity: 1, duration: 1.35, stagger: 0.12, ease: 'power2.out' },
        2.65
      );
      tl.to(
        poolFills,
        { opacity: 1, duration: 1.2, ease: 'power2.out' },
        2.85
      );

      tl.to(
        nameStrokes,
        {
          strokeDashoffset: 0,
          duration: 1.9,
          stagger: 0.18,
          ease: 'power2.inOut',
        },
        2.55
      );
      tl.to(
        nameFills,
        {
          opacity: 1,
          duration: 0.95,
          stagger: 0.14,
          ease: 'power2.out',
        },
        3.95
      );

      if (penLine) {
        tl.to(
          penLine,
          { strokeDashoffset: 0, duration: 1.05, ease: 'power3.inOut' },
          4.1
        );
      }

      tl.to(
        subtitleRef.current,
        { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' },
        4.5
      );

      if (sweepRef.current) {
        tl.fromTo(
          sweepRef.current,
          { xPercent: -120, opacity: 0 },
          { xPercent: 210, opacity: 0.72, duration: 1.2, ease: 'power2.inOut' },
          4.85
        );
      }

      tl.to(
        counter,
        {
          val: 100,
          duration: 6.0,
          ease: 'power1.inOut',
          onUpdate: () => setPercent(Math.round(counter.val)),
        },
        0.05
      );
      if (progressRef.current) {
        tl.fromTo(
          progressRef.current,
          { scaleX: 0 },
          { scaleX: 1, duration: 6.0, ease: 'power1.inOut' },
          0.05
        );
      }

      tl.to(
        [stageRef.current, '.preloader-meta'],
        { opacity: 0, y: -14, duration: 0.35, ease: 'power2.in' },
        5.95
      );

      tl.to(
        topCurtainRef.current,
        { yPercent: -100, duration: 0.75, ease: 'power4.out' },
        6.25
      );
      tl.to(
        bottomCurtainRef.current,
        { yPercent: 100, duration: 0.75, ease: 'power4.out' },
        6.25
      );
    }, containerRef);

    const guard = window.setTimeout(() => {
      finishIntro();
    }, 7300);

    return () => {
      window.clearTimeout(guard);
      ctx.revert();
    };
  }, []);

  if (done) return null;

  return (
    <div
      ref={containerRef}
      aria-label="Introdução Simone Morais"
      className="fixed inset-0 z-[90] select-none overflow-hidden"
    >
      <div ref={topCurtainRef} className="absolute inset-x-0 top-0 h-1/2 bg-[#FFFFFF]" />
      <div ref={bottomCurtainRef} className="absolute inset-x-0 bottom-0 h-1/2 bg-[#FFFFFF]" />

      {/* Subtle bright daylight radial glow */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(26,58,107,0.06),transparent_60%)]" />

      <div className="relative z-10 h-full w-full flex flex-col items-center justify-center px-4 sm:px-8">
        <div
          ref={stageRef}
          className="relative w-full max-w-[980px] flex flex-col items-center justify-center overflow-hidden"
        >
          <div
            ref={sweepRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-44 bg-gradient-to-r from-transparent via-white/90 to-transparent opacity-0 -skew-x-12 z-20"
          />

          <svg
            viewBox="0 0 880 280"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full max-w-[780px] h-auto overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="sm-daylight-glass" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#1A3A6B" stopOpacity="0.16" />
                <stop offset="55%" stopColor="#C57B27" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#EEF2F7" stopOpacity="0.22" />
              </linearGradient>
              <linearGradient id="sm-pool-water" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#1A3A6B" stopOpacity="0.18" />
                <stop offset="55%" stopColor="#6082B6" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#C57B27" stopOpacity="0.08" />
              </linearGradient>
            </defs>

            <rect className="arch-glow" x="278" y="80" width="234" height="74" fill="url(#sm-daylight-glass)" />
            <rect className="arch-glow" x="278" y="160" width="234" height="68" fill="url(#sm-daylight-glass)" />
            <rect className="arch-glow" x="524" y="80" width="150" height="74" fill="url(#sm-daylight-glass)" />
            <rect className="arch-glow" x="536" y="162" width="112" height="66" fill="url(#sm-daylight-glass)" />
            <rect className="arch-glow" x="152" y="162" width="106" height="66" fill="#EEF2F7" fillOpacity="0.7" />

            <polygon className="arch-pool" points="180,236 690,236 646,262 224,262" fill="url(#sm-pool-water)" />

            <line className="arch-guide" x1="40" y1="228" x2="840" y2="228" stroke="#B8934A" strokeOpacity="0.35" strokeWidth="0.7" />
            <line className="arch-guide" x1="64" y1="74" x2="816" y2="74" stroke="#1A3A6B" strokeOpacity="0.14" strokeWidth="0.6" strokeDasharray="3 5" />
            <line className="arch-guide" x1="64" y1="156" x2="816" y2="156" stroke="#1A3A6B" strokeOpacity="0.14" strokeWidth="0.6" strokeDasharray="3 5" />
            <text className="arch-guide" x="54" y="71" fill="#526075" fontSize="8" fontFamily="Manrope, sans-serif" letterSpacing="0.14em">+6.80</text>
            <text className="arch-guide" x="54" y="153" fill="#526075" fontSize="8" fontFamily="Manrope, sans-serif" letterSpacing="0.14em">+3.40</text>
            <text className="arch-guide" x="54" y="224" fill="#526075" fontSize="8" fontFamily="Manrope, sans-serif" letterSpacing="0.14em">+0.00</text>

            <line className="arch-draw" x1="20" y1="228" x2="860" y2="228" stroke="#0F1F3A" strokeWidth="1.35" />

            <path className="arch-draw" d="M236 66 H706 V78 H236 Z" stroke="#0F1F3A" strokeWidth="1.6" strokeLinejoin="miter" />
            <line className="arch-draw" x1="248" y1="72" x2="698" y2="72" stroke="#B8934A" strokeWidth="0.95" />

            <path className="arch-draw" d="M312 66 V54 H582 V66" stroke="#0F1F3A" strokeWidth="1.05" />
            <line className="arch-draw" x1="360" y1="54" x2="360" y2="66" stroke="#B8934A" strokeWidth="0.7" />
            <line className="arch-draw" x1="510" y1="54" x2="510" y2="66" stroke="#B8934A" strokeWidth="0.7" />

            <line className="arch-draw" x1="274" y1="78" x2="274" y2="228" stroke="#0F1F3A" strokeWidth="1.5" />
            <line className="arch-draw" x1="516" y1="78" x2="516" y2="228" stroke="#0F1F3A" strokeWidth="1.5" />
            <line className="arch-draw" x1="680" y1="78" x2="680" y2="228" stroke="#0F1F3A" strokeWidth="1.5" />

            <path className="arch-draw" d="M262 152 H702 V160 H262 Z" stroke="#0F1F3A" strokeWidth="1.35" />
            <line className="arch-draw" x1="274" y1="156" x2="680" y2="156" stroke="#B8934A" strokeWidth="0.85" />

            <path className="arch-draw" d="M126 146 H274 V228 H126 Z" stroke="#0F1F3A" strokeWidth="1.45" />
            <line className="arch-draw" x1="118" y1="146" x2="274" y2="146" stroke="#B8934A" strokeWidth="1.05" />
            <rect className="arch-draw" x="150" y="162" width="108" height="66" stroke="#0F1F3A" strokeWidth="1.05" />
            <line className="arch-draw" x1="168" y1="162" x2="168" y2="228" stroke="#526075" strokeWidth="0.6" />
            <line className="arch-draw" x1="186" y1="162" x2="186" y2="228" stroke="#526075" strokeWidth="0.6" />
            <line className="arch-draw" x1="204" y1="162" x2="204" y2="228" stroke="#526075" strokeWidth="0.6" />
            <line className="arch-draw" x1="222" y1="162" x2="222" y2="228" stroke="#526075" strokeWidth="0.6" />
            <line className="arch-draw" x1="240" y1="162" x2="240" y2="228" stroke="#526075" strokeWidth="0.6" />

            <line className="arch-draw" x1="334" y1="78" x2="334" y2="228" stroke="#0F1F3A" strokeWidth="0.85" />
            <line className="arch-draw" x1="394" y1="78" x2="394" y2="228" stroke="#0F1F3A" strokeWidth="0.85" />
            <line className="arch-draw" x1="454" y1="78" x2="454" y2="228" stroke="#0F1F3A" strokeWidth="0.85" />

            <path className="arch-draw" d="M294 228 L314 212 L334 212 L354 196 L374 196 L394 180 L414 180 L434 164 L454 164" stroke="#B8934A" strokeWidth="0.95" />

            <line className="arch-draw" x1="516" y1="138" x2="680" y2="138" stroke="#B8934A" strokeWidth="0.9" />
            <line className="arch-draw" x1="566" y1="78" x2="566" y2="152" stroke="#0F1F3A" strokeWidth="0.8" />
            <line className="arch-draw" x1="622" y1="78" x2="622" y2="152" stroke="#0F1F3A" strokeWidth="0.8" />

            <line className="arch-draw" x1="696" y1="78" x2="696" y2="228" stroke="#B8934A" strokeWidth="0.75" />
            <line className="arch-draw" x1="704" y1="78" x2="704" y2="228" stroke="#B8934A" strokeWidth="0.75" />
            <line className="arch-draw" x1="712" y1="78" x2="712" y2="228" stroke="#B8934A" strokeWidth="0.75" />
            <path className="arch-draw" d="M680 152 H724 V228 H680" stroke="#0F1F3A" strokeWidth="1.2" />

            <rect className="arch-draw" x="536" y="162" width="112" height="66" stroke="#0F1F3A" strokeWidth="1.0" />
            <line className="arch-draw" x1="573" y1="162" x2="573" y2="228" stroke="#0F1F3A" strokeWidth="0.75" />
            <line className="arch-draw" x1="611" y1="162" x2="611" y2="228" stroke="#0F1F3A" strokeWidth="0.75" />

            <polygon className="arch-draw" points="180,236 690,236 646,262 224,262" stroke="#1A3A6B" strokeWidth="1.15" />
            <line className="arch-draw" x1="254" y1="246" x2="368" y2="246" stroke="#B8934A" strokeOpacity="0.65" strokeWidth="0.75" />
            <line className="arch-draw" x1="422" y1="252" x2="578" y2="252" stroke="#B8934A" strokeOpacity="0.55" strokeWidth="0.75" />

            <path className="arch-draw" d="M96 228 V162 M96 178 C80 166 78 148 96 132 C114 148 112 166 96 178 Z" stroke="#0F1F3A" strokeWidth="1.0" />
            <path className="arch-draw" d="M768 228 V152 M768 164 C752 150 750 130 768 114 C786 130 784 150 768 164 Z" stroke="#0F1F3A" strokeWidth="1.0" />
            <path className="arch-draw" d="M798 228 V182 M798 188 C786 178 786 164 798 152 C810 164 810 178 798 188 Z" stroke="#B8934A" strokeWidth="0.9" />
          </svg>

          <svg
            viewBox="0 0 920 128"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="mt-1 sm:mt-2 w-full max-w-[820px] h-auto overflow-visible"
            aria-label="Simone Morais"
          >
            <text
              x="460"
              y="88"
              textAnchor="middle"
              fill="none"
              stroke="#0F1F3A"
              strokeWidth="1.25"
              className="name-write"
              style={{
                fontFamily: "'Cormorant Garamond', Georgia, serif",
                fontWeight: 400,
                fontSize: '96px',
                letterSpacing: '-0.025em',
              }}
            >
              <tspan>Simone </tspan>
              <tspan fontStyle="italic" stroke="#C57B27">Morais</tspan>
            </text>

            <text
              x="460"
              y="88"
              textAnchor="middle"
              className="name-fill"
              style={{
                fontFamily: "'Cormorant Garamond', Georgia, serif",
                fontWeight: 400,
                fontSize: '96px',
                letterSpacing: '-0.025em',
              }}
            >
              <tspan fill="#0F1F3A">Simone </tspan>
              <tspan fontStyle="italic" fill="#C57B27">Morais</tspan>
            </text>

            <path
              className="pen-underline"
              d="M198 110 Q460 118 722 108"
              stroke="#C57B27"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </svg>

          <p
            ref={subtitleRef}
            className="mt-2 sm:mt-3 label-editorial text-[#526075] text-center px-4"
          >
            Corretora de Imóveis · Compra · Venda · Locação · CRECI: 11391-F
          </p>
        </div>

        <div className="preloader-meta mt-8 sm:mt-10 flex flex-col items-center gap-5 w-60 sm:w-80">
          <div className="w-full">
            <div className="h-[1px] w-full bg-[#E4EAF2] overflow-hidden">
              <div
                ref={progressRef}
                className="h-full w-full bg-[#C57B27] origin-left"
                style={{ transform: 'scaleX(0)' }}
              />
            </div>
            <div className="mt-2.5 flex items-center justify-between text-[10px] uppercase tracking-[0.16em] text-[#526075] tabular-nums">
              <span>Seu próximo imóvel</span>
              <span>{String(percent).padStart(3, '0')}%</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              timelineRef.current?.kill();
              finishIntro();
            }}
            className="px-5 py-2 rounded-full border border-[#E4EAF2] bg-[#F6F8FB] text-[10px] uppercase tracking-[0.14em] text-[#526075] hover:text-[#0F1F3A] hover:border-[#B8934A] transition-colors"
          >
            Pular introdução
          </button>
        </div>
      </div>
    </div>
  );
}
