import React, { useState, useRef, useEffect } from 'react';
import QuoteModal from './QuoteModal';
import {
  ArrowRight, ArrowUpRight, CalendarCheck, Check, FileText, Globe, LayoutDashboard, ListChecks, Megaphone, MessageCircle, Phone, Share2, ShieldCheck, Sparkles, UserPlus, X, Zap
} from 'lucide-react';

const R_ICON = '/rostareef-mark.png';

/* Presentation video config from environment (optional at build time) */
const ENV = ((import.meta as unknown as { env?: Record<string, string | undefined> }).env) ?? {};
const PRESENTATION_URL = (ENV.VITE_PRESENTATION_VIDEO_URL || '').trim() || '/launch.mp4';
const PRESENTATION_POSTER = (ENV.VITE_PRESENTATION_VIDEO_POSTER || '').trim() || R_ICON;
const PRESENTATION_IS_EMBED = /youtube\.com|youtu\.be|vimeo\.com/i.test(PRESENTATION_URL);

const QUOTE_EMAIL = 'saadmkadakol786@gmail.com';
const QUOTE_ENDPOINT = (ENV.VITE_QUOTE_ENDPOINT || '').trim();

function toEmbedUrl(url: string, autoplay: boolean): string {
  const ytMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/i);
  if (ytMatch) {
    return `https://www.youtube.com/embed/${ytMatch[1]}${autoplay ? '?autoplay=1&rel=0' : '?rel=0'}`;
  }
  const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  if (vimeoMatch) {
    return `https://player.vimeo.com/video/${vimeoMatch[1]}${autoplay ? '?autoplay=1' : ''}`;
  }
  return url;
}

/* Inbound channels, in the exact required order */
const CHANNELS = [
  { Icon: Megaphone, label: 'Google/Meta Ads', tone: 'pink' },
  { Icon: Share2, label: 'Social Media Comments', tone: 'violet' },
  { Icon: FileText, label: 'Forms', tone: 'cyan' },
  { Icon: Globe, label: 'Website Forms', tone: 'purple' },
  { Icon: Phone, label: 'Voice Calls', tone: 'green' },
  { Icon: MessageCircle, label: 'WhatsApp Enquiry', tone: 'green' }
];

/* Desktop flow geometry, measured from the real DOM with ResizeObserver */
type FlowGeom = {
  w: number;
  h: number;
  inCurves: string[];
  outCurves: string[];
  inPorts: { x: number; y: number }[];
  outPorts: { x: number; y: number }[];
};

/* Mobile connector paths: inbound ↓ engine */
const IN_X_MOBILE = [
  'M 10 0 C 10 28 45 22 50 48',
  'M 26 0 C 26 28 47 23 50 48',
  'M 42 0 C 42 28 49 24 50 48',
  'M 58 0 C 58 28 51 24 50 48',
  'M 74 0 C 74 28 53 23 50 48',
  'M 90 0 C 90 28 55 22 50 48'
];

/* Mobile connector paths: engine ↓ outcomes */
const OUT_X_MOBILE = [
  'M 50 0 C 50 26 16 22 12 48',
  'M 50 0 C 50 28 36 24 34 48',
  'M 50 0 C 50 28 64 24 66 48',
  'M 50 0 C 50 26 84 22 88 48'
];

/* Rare photoshoot camera-flash starbursts: 2 left, 2 center, 2 right on calm 8s-16s cycles */
const FLASHES = [
  { left: '12%', top: '22%', size: '190px', dur: '9.5s', delay: '0.6s' },
  { left: '24%', top: '70%', size: '150px', dur: '13s', delay: '6.4s' },
  { left: '46%', top: '16%', size: '170px', dur: '11s', delay: '3.1s' },
  { left: '56%', top: '80%', size: '140px', dur: '15.5s', delay: '10.2s' },
  { left: '76%', top: '28%', size: '200px', dur: '8.5s', delay: '4.6s' },
  { left: '88%', top: '68%', size: '150px', dur: '14.5s', delay: '12.1s' }
];

/* Sleek comets: 11 total, 3-4 per zone, pinpoint heads (2.5px-4px), slim tails (110px-190px) */
const COMETS = [
  { left: '-3%', top: '20%', len: '150px', h: '2.4px', head: '3px', angle: '-32deg', dur: '8.5s', delay: '1.2s' },
  { left: '12%', top: '58%', len: '180px', h: '2.8px', head: '3.4px', angle: '-36deg', dur: '11.5s', delay: '6.8s' },
  { left: '26%', top: '82%', len: '120px', h: '2.2px', head: '2.6px', angle: '-39deg', dur: '13.5s', delay: '10.4s' },
  { left: '34%', top: '14%', len: '190px', h: '3px', head: '3.8px', angle: '-31deg', dur: '9.5s', delay: '3.4s' },
  { left: '45%', top: '42%', len: '140px', h: '2.4px', head: '3px', angle: '-35deg', dur: '12.5s', delay: '8.2s' },
  { left: '55%', top: '68%', len: '170px', h: '2.6px', head: '3.2px', angle: '-38deg', dur: '7.5s', delay: '4.6s' },
  { left: '63%', top: '88%', len: '110px', h: '2.2px', head: '2.5px', angle: '-40deg', dur: '14.5s', delay: '12.6s' },
  { left: '70%', top: '24%', len: '160px', h: '2.6px', head: '3.2px', angle: '-33deg', dur: '10.5s', delay: '2.2s' },
  { left: '82%', top: '52%', len: '185px', h: '3px', head: '4px', angle: '-37deg', dur: '6.5s', delay: '5.8s' },
  { left: '102%', top: '16%', len: '145px', h: '2.4px', head: '3px', angle: '-30deg', dur: '8s', delay: '13.2s' }
];

/* One crisp 4-point star sparkle, used on the logo R */
const StarSparkle = () => (
  <svg className="lockup-star" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M12 0 C12.8 7 17 11.2 24 12 C17 12.8 12.8 17 12 24 C11.2 17 7 12.8 0 12 C7 11.2 11.2 7 12 0 Z" />
  </svg>
);

export default function App() {
  const [activeModal, setActiveModal] = useState(false);
  const [pvStarted, setPvStarted] = useState(false);
  const [pvError, setPvError] = useState(false);
  const pvVideoRef = useRef<HTMLVideoElement>(null);

  const startPresentation = () => {
    if (!PRESENTATION_URL || pvError) return;
    if (PRESENTATION_IS_EMBED) {
      setPvStarted(true);
      return;
    }
    const v = pvVideoRef.current;
    setPvStarted(true);
    if (v) {
      v.play().catch(() => {});
    }
  };
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formData, setFormData] = useState({ name: '', phone: '', company: '' });

  // Pricing section state
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR');

  // Quote modal state
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [quotePlan, setQuotePlan] = useState<string>('');
  const [quoteId, setQuoteId] = useState<string>('');
  const [quoteClient, setQuoteClient] = useState({ name: '', phone: '', company: '', email: '' });
  const [quoteUsage, setQuoteUsage] = useState({ voiceMinutes: '', metaAdsBudget: '' });
  const [quoteCopied, setQuoteCopied] = useState(false);

  const openQuoteModal = (plan: string) => {
    setQuotePlan(plan);
    setQuoteId(`RQ-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`);
    setQuoteClient({ name: '', phone: '', company: '', email: '' });
    setQuoteUsage({ voiceMinutes: '', metaAdsBudget: '' });
    setQuoteCopied(false);
    setQuoteOpen(true);
  };

  const isEstimatePlan = quotePlan === 'Estimate Usage' || quotePlan === 'Pay-As-You-Go Recharges';

  const buildQuoteText = () => {
    const lines: string[] = [];
    lines.push('ROSTAREEF.AI — QUOTE');
    lines.push('');
    lines.push(`Quote ID: ${quoteId}`);
    lines.push(`Plan: ${quotePlan}`);
    lines.push(`Currency: ${currency}`);
    lines.push(`Date: ${new Date().toLocaleString()}`);
    lines.push('');
    lines.push('Client Details:');
    lines.push(`  Name: ${quoteClient.name || '-'}`);
    lines.push(`  Phone: ${quoteClient.phone || '-'}`);
    lines.push(`  Company: ${quoteClient.company || '-'}`);
    lines.push(`  Email: ${quoteClient.email || '-'}`);
    if (isEstimatePlan) {
      lines.push('');
      lines.push('Usage Estimate:');
      lines.push(`  Voice agent minutes: ${quoteUsage.voiceMinutes || '-'}`);
      lines.push(`  Meta ads budget: ${quoteUsage.metaAdsBudget || '-'}`);
    }
    lines.push('');
    lines.push('Please reply to confirm. Thank you.');
    return lines.join('\n');
  };

  const submitQuote = () => {
    const text = buildQuoteText();
    // optional background submission
    if (QUOTE_ENDPOINT) {
      fetch(QUOTE_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quoteId, plan: quotePlan, currency, client: quoteClient, usage: isEstimatePlan ? quoteUsage : null, text })
      }).catch(() => {});
    }
    const mailto = `mailto:${QUOTE_EMAIL}?subject=${encodeURIComponent('Quote Request: ' + quotePlan + ' (' + quoteId + ')')}&body=${encodeURIComponent(text)}`;
    window.location.href = mailto;
  };

  const copyQuote = async () => {
    try {
      await navigator.clipboard.writeText(buildQuoteText());
      setQuoteCopied(true);
      setTimeout(() => setQuoteCopied(false), 2000);
    } catch {
      setQuoteCopied(false);
    }
  };

  // AI Core flow diagram: measured connector geometry
  const stageRef = useRef<HTMLDivElement>(null);
  const [flow, setFlow] = useState<FlowGeom | null>(null);

  // Autonomous Workforce section entrance animation
  const workforceRef = useRef<HTMLElement>(null);
  const [workforceIn, setWorkforceIn] = useState(false);

  useEffect(() => {
    const el = workforceRef.current;
    if (!el || workforceIn) return;
    if (typeof IntersectionObserver === 'undefined') {
      setWorkforceIn(true);
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setWorkforceIn(true);
          io.disconnect();
        }
      });
    }, { threshold: 0.18 });
    io.observe(el);
    return () => io.disconnect();
  }, [workforceIn]);

  // What We Offer section entrance animation
  const offerRef = useRef<HTMLElement>(null);
  const [offerIn, setOfferIn] = useState(false);

  useEffect(() => {
    const el = offerRef.current;
    if (!el || offerIn) return;
    if (typeof IntersectionObserver === 'undefined') {
      setOfferIn(true);
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setOfferIn(true);
          io.disconnect();
        }
      });
    }, { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, [offerIn]);

  // Measure the diagram and build curves that start at each card anchor
  // and end on distinct ports of the AI Core outer ring.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    let raf = 0;
    const measure = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const desktop = window.matchMedia('(min-width: 1000px)').matches;
        const orb = stage.querySelector<HTMLElement>('.aw-orb');
        const chans = Array.from(stage.querySelectorAll<HTMLElement>('.aw-col-in .aw-channel'));
        const outs = Array.from(stage.querySelectorAll<HTMLElement>('.aw-col-out .aw-outcome'));
        if (!desktop || !orb || chans.length === 0 || outs.length === 0) {
          setFlow(null);
          return;
        }
        const s = stage.getBoundingClientRect();
        const o = orb.getBoundingClientRect();
        if (s.width < 200 || o.width < 10) return;
        const cx = o.left - s.left + o.width / 2;
        const cy = o.top - s.top + o.height / 2;
        const R = o.width / 2 + 24; // outer ring boundary of the AI Core
        const spread = (i: number, n: number) => (-52 + (n > 1 ? (104 * i) / (n - 1) : 0)) * (Math.PI / 180);
        const inPorts = chans.map((_, i) => {
          const a = spread(i, chans.length);
          return { x: cx - R * Math.cos(a), y: cy + R * Math.sin(a) };
        });
        const outPorts = outs.map((_, i) => {
          const a = spread(i, outs.length);
          return { x: cx + R * Math.cos(a), y: cy + R * Math.sin(a) };
        });
        const inCurves = chans.map((el, i) => {
          const r = el.getBoundingClientRect();
          const sx = r.right - s.left;
          const sy = r.top - s.top + r.height / 2;
          const ex = inPorts[i].x;
          const ey = inPorts[i].y;
          const dx = Math.max(24, ex - sx);
          return `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${(sx + dx * 0.5).toFixed(1)} ${sy.toFixed(1)}, ${(ex - dx * 0.4).toFixed(1)} ${ey.toFixed(1)}, ${ex.toFixed(1)} ${ey.toFixed(1)}`;
        });
        const outCurves = outs.map((el, i) => {
          const r = el.getBoundingClientRect();
          const sx = outPorts[i].x;
          const sy = outPorts[i].y;
          const ex = r.left - s.left;
          const ey = r.top - s.top + r.height / 2;
          const dx = Math.max(24, ex - sx);
          return `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${(sx + dx * 0.5).toFixed(1)} ${sy.toFixed(1)}, ${(ex - dx * 0.4).toFixed(1)} ${ey.toFixed(1)}, ${ex.toFixed(1)} ${ey.toFixed(1)}`;
        });
        setFlow({ w: Math.round(s.width), h: Math.round(s.height), inCurves, outCurves, inPorts, outPorts });
      });
    };

    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    const orb = stage.querySelector<HTMLElement>('.aw-orb');
    if (orb) ro.observe(orb);
    stage.querySelectorAll<HTMLElement>('.aw-channel, .aw-outcome, .aw-engine').forEach((el) => ro.observe(el));
    const mq = window.matchMedia('(min-width: 1000px)');
    mq.addEventListener('change', measure);
    window.addEventListener('resize', measure);
    measure();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mq.removeEventListener('change', measure);
      window.removeEventListener('resize', measure);
    };
  }, []);

  return (
    <div className="site-root text-[#f4f2ee] selection:bg-purple-500/30 font-['Geist',sans-serif]">

      {/* GLOBAL CONTINUOUS ANIMATED BACKGROUND */}
      {/* Fixed flash layer at z-0: rare camera-flash starbursts; content sits at z-10 */}
      <div className="site-bg fixed inset-0 z-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <div className="flash-field">
          {FLASHES.map((f, i) => (
            <span
              key={`burst-${i}`}
              className="starburst"
              style={{
                left: f.left,
                top: f.top,
                ['--size' as string]: f.size,
                animationDuration: f.dur,
                animationDelay: f.delay
              }}
            >
              <span className="sb-core" />
              <span className="sb-spike sb-spike-h" />
              <span className="sb-spike sb-spike-v" />
              <span className="sb-spike sb-spike-d1" />
              <span className="sb-spike sb-spike-d2" />
            </span>
          ))}
          {COMETS.map((c, i) => (
            <span
              key={`comet-${i}`}
              className="comet"
              style={{
                left: c.left,
                top: c.top,
                ['--len' as string]: c.len,
                ['--h' as string]: c.h,
                ['--head' as string]: c.head,
                ['--angle' as string]: c.angle,
                animationDuration: c.dur,
                animationDelay: c.delay
              }}
            />
          ))}
        </div>
      </div>

      {/* TOP NAVIGATION: one clean row, fixed so it never pushes content */}
      <header className="site-header fixed top-0 left-0 right-0 z-50">
        <div className="w-full max-w-7xl mx-auto px-6 md:px-10 h-16 flex items-center justify-between gap-4">
          {/* Zero-gap lockup: mark is the R, text tucks tight (+20% size) */}
          <a href="#" className="header-lockup shrink-0" role="img" aria-label="ROSTAREEF.AI">
            <span className="header-lockup-mark-wrap">
              <img
                src={R_ICON}
                alt=""
                aria-hidden="true"
                width={40}
                height={40}
                className="header-lockup-mark"
              />
              <StarSparkle />
            </span>
            <span className="header-lockup-word" aria-hidden="true">
              <span className="header-lockup-rostar">ROSTAREEF</span>
              <span className="header-lockup-ai">.AI</span>
            </span>
          </a>
          <nav className="hidden md:flex flex-1 items-center justify-center gap-7 lg:gap-10 text-sm font-medium text-white/85 hero-text-shadow">
            <a href="#solution" className="hover:text-white transition whitespace-nowrap">How It Works</a>
            <a href="#offer" className="hover:text-white transition whitespace-nowrap">What We Offer</a>
          </nav>
          <button
            type="button"
            onClick={() => setActiveModal(true)}
            className="shrink-0 px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-medium bg-gradient-to-r from-indigo-600 via-purple-600 to-amber-500 hover:opacity-95 transition shadow-[0_0_22px_rgba(168,85,247,0.45)] text-white whitespace-nowrap"
          >
            Book a Free Demo
          </button>
        </div>
      </header>

      <main className="site-main">

      {/* HERO SECTION */}
      <section className="hero-section relative text-center px-6 sm:px-8 md:px-12 lg:px-16">
        <div className="hero-ambient" aria-hidden="true" />
        <div className="relative z-10 w-full max-w-5xl mx-auto flex flex-col items-center gap-4">
          {/* Centered hero stack: integrated lockup + tagline */}
          <div className="hero-stack">
            <h1 className="sr-only">ROSTAREEF.AI</h1>
            <div className="hero-lockup" role="img" aria-label="ROSTAREEF.AI">
              <span className="hero-lockup-mark-wrap">
                <img
                  src={R_ICON}
                  alt=""
                  aria-hidden="true"
                  width={640}
                  height={640}
                  fetchPriority="high"
                  className="hero-lockup-mark select-none"
                />
                <StarSparkle />
              </span>
              <span className="hero-lockup-word" aria-hidden="true">
                <span className="hero-lockup-rostar">OSTAREEF</span>
                <span className="hero-lockup-ai">.AI</span>
              </span>
            </div>

            <p className="hero-subheadline">
              <span className="hero-subheadline-text">
                YOUR BUSINESS. ON AUTOPILOT.
              </span>
            </p>
          </div>

          {/* One demo button lives in the navbar; hero keeps a single quiet link */}
          <div className="flex flex-wrap gap-3 justify-center">
            <a
              href="#offer"
              className="px-7 sm:px-8 py-3.5 rounded-full text-sm sm:text-base font-medium bg-white/10 hover:bg-white/15 transition backdrop-blur-md border border-white/25 hover:border-white/45 shadow-lg hover:shadow-[0_0_24px_rgba(168,85,247,0.35)] text-white inline-flex items-center gap-2"
            >
              SEE WHAT YOU GET <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>

      {/* PRESENTATION VIDEO – immediately after the hero */}
      <section id="presentation-video" className="pv-section">
        <div className="pv-inner">
          <span className="pv-eyebrow">WATCH HOW IT WORKS</span>
          <h2 className="pv-headline">See How Rostareef AI Works in 60 Seconds</h2>
          <p className="pv-sub">Watch this quick video to see how we reply to every call, chat, and lead for you.</p>

          <div className="pv-frame mx-auto w-full max-w-5xl">
            {pvError ? (
              <div className="pv-fallback">
                <img className="pv-poster" src={PRESENTATION_POSTER} alt="Rostareef AI" />
                <div className="pv-overlay pv-overlay-idle">
                  <span className="pv-overlay-text">Video is not available right now</span>
                </div>
              </div>
            ) : PRESENTATION_IS_EMBED ? (
              pvStarted ? (
                <iframe
                  className="pv-media"
                  src={toEmbedUrl(PRESENTATION_URL, true)}
                  title="See How Rostareef AI Works in 60 Seconds"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              ) : (
                <img className="pv-poster" src={PRESENTATION_POSTER} alt="Rostareef AI video preview" />
              )
            ) : (
              <video
                ref={pvVideoRef}
                className="pv-media"
                src={PRESENTATION_URL}
                poster={PRESENTATION_POSTER}
                controls
                playsInline
                preload="metadata"
                onPlay={() => setPvStarted(true)}
                onError={() => { setPvError(true); setPvStarted(false); }}
              />
            )}

            {!pvStarted && !pvError && (
              <button
                type="button"
                className="pv-overlay"
                onClick={startPresentation}
                aria-label="Play the Rostareef AI video"
              >
                <span className="pv-play" aria-hidden="true">
                  <span className="pv-play-ring" />
                  <svg viewBox="0 0 24 24" focusable="false">
                    <path d="M8 5.5v13l11-6.5z" />
                  </svg>
                </span>
                <span className="pv-overlay-text">PLAY VIDEO</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setActiveModal(true)}
            className="pv-cta"
          >
            BOOK A FREE DEMO →
          </button>
        </div>
      </section>

      {/* WORKFORCE – MEET YOUR AI WORKFORCE */}
      <section
        id="solution"
        ref={workforceRef}
        className={`aw-section${workforceIn ? ' is-in' : ''}`}
      >
        <div className="aw-inner">
          <div className="aw-copy">
            <span className="aw-eyebrow">YOUR AI TEAM</span>

            <h2 className="aw-headline">
              <span className="aw-line" style={{ ['--d' as string]: '0.05s' }}><span>MEET YOUR</span></span>
              <span className="aw-line" style={{ ['--d' as string]: '0.17s' }}><span>AI WORKFORCE</span></span>
            </h2>

            <div className="aw-actions">
              <button
                type="button"
                onClick={() => setActiveModal(true)}
                className="aw-btn aw-btn-primary"
              >
                <span>Book a Free Demo</span>
                <span className="aw-chip"><ArrowUpRight className="w-4 h-4" /></span>
              </button>
              <a href="#offer" className="aw-btn aw-btn-ghost">See What You Get</a>
            </div>

            <div className="aw-badge">
              <span className="aw-ring" aria-hidden="true" />
              <span>Rostareef AI answers, follows up and books. You do less work.</span>
            </div>
          </div>

          {/* 3-PART FLOW DIAGRAM: leads in → Rostareef AI → results out */}
          <div className="aw-diagram">
            <p className="aw-diagram-top">ROSTAREEF AI CORE PROCESSOR</p>

            <div className="aw-diagram-stage" ref={stageRef}>
              {/* LEFT – WHERE LEADS COME FROM */}
              <div className="aw-col aw-col-in">
                <div className="aw-col-head">
                  <h3>WHERE LEADS COME FROM</h3>
                  <p>All in one place</p>
                </div>
                <div className="aw-channels">
                  {CHANNELS.map(({ Icon, label, tone }, i) => (
                    <span key={label} className={`aw-channel aw-tone-${tone}`} style={{ ['--i' as string]: String(i) }}>
                      <Icon className="aw-channel-icon" aria-hidden="true" />
                      <span className="aw-channel-label">{label}</span>
                      <i className="aw-channel-dot" aria-hidden="true" />
                    </span>
                  ))}
                </div>
              </div>

              {/* Mobile connector: lead sources ↓ engine */}
              <svg className="aw-conn-v aw-conn-v-in" viewBox="0 0 100 48" preserveAspectRatio="none" aria-hidden="true" focusable="false">
                {IN_X_MOBILE.map((d, i) => (
                  <React.Fragment key={`in-m-${i}`}>
                    <path className="aw-track" d={d} />
                    <path className="aw-trail aw-trail-in" pathLength={1} d={d} style={{ animationDelay: `${i * 0.3}s` }} />
                  </React.Fragment>
                ))}
              </svg>

              {/* CENTER – ROSTAREEF AI */}
              <div className="aw-engine">
                <div className="aw-col-head aw-engine-head">
                  <h3>ROSTAREEF AI</h3>
                  <p>Reads, replies and books</p>
                </div>
                <div className="aw-orb">
                  <span className="aw-orb-orbit aw-orb-orbit-1" aria-hidden="true" />
                  <span className="aw-orb-orbit aw-orb-orbit-2" aria-hidden="true" />
                  <span className="aw-orb-ring aw-orb-ring-1" aria-hidden="true" />
                  <span className="aw-orb-ring aw-orb-ring-2" aria-hidden="true" />
                  <span className="aw-orb-core">
                    <svg className="aw-shield" viewBox="0 0 64 72" aria-hidden="true" focusable="false">
                      <path d="M32 3 L58 12 V34 C58 50 46 62 32 69 C18 62 6 50 6 34 V12 Z" />
                    </svg>
                    <img src={R_ICON} alt="ROSTAREEF.AI" width={96} height={96} />
                  </span>
                </div>
                <span className="aw-engine-label">ROSTAREEF AI CORE PROCESSOR</span>
                <ul className="aw-notes">
                  <li className="aw-note aw-note-a">REPLIES IN SECONDS</li>
                  <li className="aw-note aw-note-b">ASKS WHAT THEY NEED</li>
                  <li className="aw-note aw-note-c">TALKS LIKE A PERSON</li>
                </ul>
              </div>

              {/* Mobile connector: engine ↓ results */}
              <svg className="aw-conn-v aw-conn-v-out" viewBox="0 0 100 48" preserveAspectRatio="none" aria-hidden="true" focusable="false">
                {OUT_X_MOBILE.map((d, i) => (
                  <React.Fragment key={`out-m-${i}`}>
                    <path className="aw-track" d={d} />
                    <path className="aw-trail aw-trail-out" pathLength={1} d={d} style={{ animationDelay: `${i * 0.3}s` }} />
                  </React.Fragment>
                ))}
              </svg>

              {/* RIGHT – WHAT YOU GET */}
              <div className="aw-col aw-col-out">
                <div className="aw-col-head">
                  <h3>WHAT YOU GET</h3>
                  <p>Done for you</p>
                </div>
                <div className="aw-outcomes">
                  {[
                    { Icon: Zap, title: 'Every lead gets an answer', desc: 'In under 30 seconds' },
                    { Icon: UserPlus, title: 'You know what they need', desc: 'Price and timing, saved' },
                    { Icon: CalendarCheck, title: 'Visit or call booked', desc: 'Saved to your calendar' },
                    { Icon: LayoutDashboard, title: 'One simple lead list', desc: 'Shows who to call next' }
                  ].map(({ Icon, title, desc }, i) => (
                    <div key={title} className="aw-outcome" style={{ ['--i' as string]: String(i) }}>
                      <span className="aw-outcome-icon"><Icon aria-hidden="true" /></span>
                      <span className="aw-outcome-copy">
                        <strong>{title}</strong>
                        <span>{desc}</span>
                      </span>
                      <span className="aw-done"><Check aria-hidden="true" /> Done</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Desktop light trails: measured curves, card anchor → core ring port, core ring port → card anchor */}
              {flow && (
                <svg
                  className="aw-flow"
                  viewBox={`0 0 ${flow.w} ${flow.h}`}
                  width={flow.w}
                  height={flow.h}
                  aria-hidden="true"
                  focusable="false"
                >
                  <defs>
                    <filter id="awGlowIn" x="-40%" y="-40%" width="180%" height="180%">
                      <feGaussianBlur stdDeviation="2.4" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                    <filter id="awGlowOut" x="-40%" y="-40%" width="180%" height="180%">
                      <feGaussianBlur stdDeviation="2.4" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>

                  <g filter="url(#awGlowIn)">
                    {flow.inCurves.map((d, i) => (
                      <React.Fragment key={`flow-in-${i}`}>
                        <path className="aw-track aw-track-in" d={d} />
                        <path className="aw-trail aw-trail-in" pathLength={1} d={d} style={{ animationDelay: `${i * 0.3}s` }} />
                      </React.Fragment>
                    ))}
                  </g>

                  <g filter="url(#awGlowOut)">
                    {flow.outCurves.map((d, i) => (
                      <React.Fragment key={`flow-out-${i}`}>
                        <path className="aw-track aw-track-out" d={d} />
                        <path className="aw-trail aw-trail-out" pathLength={1} d={d} style={{ animationDelay: `${i * 0.3}s` }} />
                      </React.Fragment>
                    ))}
                  </g>

                  {flow.inPorts.map((p, i) => (
                    <React.Fragment key={`port-in-${i}`}>
                      <circle className="aw-port aw-port-in" cx={p.x} cy={p.y} r={4.4} />
                      <circle className="aw-pulse aw-pulse-in" cx={p.x} cy={p.y} r={3} style={{ animationDelay: `${i * 0.3}s` }} />
                    </React.Fragment>
                  ))}
                  {flow.outPorts.map((p, i) => (
                    <React.Fragment key={`port-out-${i}`}>
                      <circle className="aw-port aw-port-out" cx={p.x} cy={p.y} r={4.4} />
                      <circle className="aw-pulse aw-pulse-out" cx={p.x} cy={p.y} r={3} style={{ animationDelay: `${i * 0.3}s` }} />
                    </React.Fragment>
                  ))}
                </svg>
              )}
            </div>

            <p className="aw-diagram-caption">NEW LEAD → ROSTAREEF AI → BOOKED VISIT</p>
          </div>
        </div>
      </section>

      {/* WHAT WE OFFER – full scope, plain words */}
      <section
        id="offer"
        ref={offerRef}
        className={`wo-section${offerIn ? ' is-in' : ''}`}
      >
        <div className="wo-inner">
          <div className="wo-head">
            <span className="wo-eyebrow">WHAT WE OFFER</span>
            <h2 className="wo-headline">
              <span className="wo-line"><span>DONE FOR YOU.</span></span>{' '}
              <span className="wo-line wo-line-accent"><span>LIVE IN DAYS.</span></span>
            </h2>
          </div>

          <div className="wo-grid">
            {[
              { Icon: Zap, title: 'Instant Replies on Calls, Chats & Ads', tag: 'No copying by hand' },
              { Icon: ListChecks, title: 'One Simple Lead List', tag: 'Who to call next' },
              { Icon: ShieldCheck, title: 'Safe, Fast Websites', tag: 'Works on any phone' },
              { Icon: CalendarCheck, title: 'Voice & Chat Booking', tag: 'Books visits for you' },
              { Icon: Sparkles, title: 'Setup, AI Ads & Managed Care', tag: 'We run it for you' }
            ].map(({ Icon, title, tag }, i) => (
              <article key={title} className="wo-tile" style={{ ['--i' as string]: String(i) }}>
                <div className="wo-tile-visual" aria-hidden="true">
                  <span className="wo-tile-orbit" />
                  <span className="wo-tile-orbit wo-tile-orbit-2" />
                  <span className="wo-tile-orb">
                    <Icon className="wo-tile-icon" />
                  </span>
                  <span className="wo-tile-scan" />
                </div>
                <h3 className="wo-tile-title">{title}</h3>
                <span className="wo-tile-tag">{tag}</span>
              </article>
            ))}
          </div>

          <ul className="wo-services">
            {[
              { name: 'AI Ads', line: 'Ads that answer back' },
              { name: 'Custom Theme-Based Websites', line: 'Never average, never boring' },
              { name: 'AI Receptionist', line: 'Every call answered' },
              { name: 'AI Sales Caller', line: 'Follows up for you' },
              { name: 'Custom AI Automation', line: 'Built around your business' }
            ].map(({ name, line }) => (
              <li key={name} className="wo-service">
                <strong>{name}</strong>
                <span>{line}</span>
              </li>
            ))}
          </ul>

          <p className="wo-closing text-center max-w-4xl mx-auto px-6 mt-12 md:mt-16 text-2xl md:text-4xl font-semibold tracking-tight leading-snug text-balance bg-transparent">
            <span className="wo-closing-muted text-white/80">No more manual work. </span>
            <span className="wo-closing-accent">AI turns leads into buyers. </span>
            <span className="wo-closing-strong text-white">You just close the deal.</span>
          </p>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="pc-section">
        <div className="pc-inner">
          <span className="pc-badge">Pricing</span>
          <h2 className="pc-headline">Clear pricing plans that scale with you.</h2>

          <div className="pc-toggle" role="group" aria-label="Currency">
            <button type="button" className={currency === 'INR' ? 'is-active' : ''} onClick={() => setCurrency('INR')}>INR (₹)</button>
            <button type="button" className={currency === 'USD' ? 'is-active' : ''} onClick={() => setCurrency('USD')}>USD ($)</button>
          </div>

          <div className="pc-grid">
            {[
              {
                name: '3-Month Launch Package',
                bestValue: true,
                cardClass: 'pc-card-featured',
                cta: 'Get Started',
                inr: { price: '₹5,000', period: '/mo', strike: '₹12,000/mo', sub: null },
                usd: { price: '$200', period: '/mo', strike: '$480/mo', sub: null },
                features: ['Customised website design', 'Unified AI dashboard', 'Customer engagement automation', 'Social media handling']
              },
              {
                name: 'Hosting & Domain',
                bestValue: false,
                cardClass: 'pc-card-a',
                cta: 'Hosting Details',
                inr: { price: '₹8,000–₹10,000', period: '/yr', strike: null, sub: 'Annual renewal' },
                usd: { price: '$160–$200', period: '/yr', strike: null, sub: 'Annual renewal' },
                features: currency === 'INR'
                  ? [<>VPS hosting: <span className="pc-highlight">₹8,000–₹10,000 / year</span></>, <>Domain: ₹1,000 <span className="pc-highlight">every 3 years</span></>, 'Direct provider billing & ownership']
                  : [<>VPS hosting: <span className="pc-highlight">$160–$200 / year</span></>, <>Domain: $20 <span className="pc-highlight">every 3 years</span></>, 'Direct provider billing & ownership']
              },
              {
                name: 'Pay-As-You-Go Recharges',
                bestValue: false,
                cardClass: 'pc-card-b',
                cta: 'Estimate Usage',
                inr: { price: 'From ₹3,000', period: '/mo', strike: null, sub: 'Pay as you go' },
                usd: { price: 'From $120', period: '/mo', strike: null, sub: 'Pay as you go' },
                features: currency === 'INR'
                  ? ['Voice agents: 500 min / ₹1,000 (pay as you go)', 'AI video ads (>10s): Pay as you go', 'Meta ads recharge: ₹2,000 / month min (pay as you go)']
                  : ['Voice agents: 500 min / $40 (pay as you go)', 'AI video ads (>10s): Pay as you go', 'Meta ads recharge: $80 / month min (pay as you go)']
              }
            ].map((plan, i) => {
              const d = currency === 'INR' ? plan.inr : plan.usd;
              const onMove = (e: React.MouseEvent<HTMLElement>) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                e.currentTarget.style.setProperty('--x', `${x}px`);
                e.currentTarget.style.setProperty('--y', `${y}px`);
              };
              return (
                <article key={plan.name} className={`pc-card ${plan.cardClass}`} onMouseMove={onMove}>
                  <div className="pc-card-inner">
                    <div className="pc-card-head">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                        <h3 className="pc-plan-name">{plan.name}</h3>
                        {plan.bestValue && <span className="pc-best-value">Best Value</span>}
                      </div>
                      <div className="pc-price-row">
                        <span className="pc-price">{d.price}</span>
                        <span className="pc-period">{d.period}</span>
                        {d.strike && <span className="pc-strike">{d.strike}</span>}
                      </div>
                      {d.sub && <span className="pc-sublabel">{d.sub}</span>}
                    </div>
                    <ul className="pc-features">
                      {plan.features.map((f, fi) => (
                        <li key={fi} className="pc-feature">
                          <span className="pc-check"><Check aria-hidden="true" /></span>
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                    <button type="button" className="pc-cta" onClick={() => openQuoteModal(plan.name)}>
                      <span className="pc-cta-line">{plan.cta}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          <p className="pc-footnote">
            The launch fee is billed monthly for the first 3 months before moving to value-based pricing. VPS renews annually. The domain renews once <span className="pc-highlight">every 3 years</span>.
          </p>
        </div>
      </section>

      <QuoteModal open={quoteOpen} plan={quotePlan} currency={currency} onClose={() => setQuoteOpen(false)} />

      </main>

      {/* FOOTER */}
      <footer>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-white/75">
          <a href="#" className="flex items-center gap-2.5">
            <span className="w-8 h-8 shrink-0 flex items-center justify-center">
              <img
                src={R_ICON}
                alt="ROSTAREEF.AI"
                width={32}
                height={32}
                className="w-full h-full object-contain drop-shadow-[0_0_8px_rgba(168,85,247,0.45)]"
              />
            </span>
            <span className="font-semibold tracking-wide text-white/95 hero-text-shadow">ROSTAREEF.AI</span>
          </a>
          <div className="hero-text-shadow">All rights reserved.</div>
          <button
            onClick={() => setActiveModal(true)}
            className="px-4 py-2 rounded-full text-xs font-medium bg-white/10 hover:bg-white/20 text-white transition border border-white/20"
          >
            Book a Free Demo
          </button>
        </div>
      </footer>

      {/* CONSULTATION MODAL */}
      {activeModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md p-6 sm:p-8 rounded-3xl bg-[#090416] border border-white/25 relative shadow-2xl">
            <button
              onClick={() => { setActiveModal(false); setFormSubmitted(false); }}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/5 hover:bg-white/15 flex items-center justify-center text-white/70 transition"
            >
              <X className="w-4 h-4" />
            </button>

            {!formSubmitted ? (
              <div>
                <h3 className="text-2xl font-normal font-['General_Sans',sans-serif] mb-2">Book Your Free Demo</h3>
                <p className="text-sm text-white/75 mb-5">See how Rostareef AI answers and books leads for you.</p>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setFormSubmitted(true);
                  }}
                  className="flex flex-col gap-3.5"
                >
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-white/80">Full Name</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Your name"
                      className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/15 text-sm text-white outline-none focus:border-purple-500"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-white/80">WhatsApp or Phone</label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+971 50 000 0000"
                      className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/15 text-sm text-white outline-none focus:border-purple-500"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-white/80">Company Name</label>
                    <input
                      type="text"
                      value={formData.company}
                      onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                      placeholder="Your business name"
                      className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/15 text-sm text-white outline-none focus:border-purple-500"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3.5 mt-1 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-amber-500 text-white font-medium text-sm shadow-lg hover:opacity-95 transition"
                  >
                    Confirm Demo Request
                  </button>
                </form>
              </div>
            ) : (
              <div className="text-center py-6">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                  <Check className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-normal font-['General_Sans',sans-serif] mb-2">Request Received</h3>
                <p className="text-sm text-white/85 mb-5">Thank you, {formData.name}. Our team will call you soon.</p>
                <button
                  onClick={() => { setActiveModal(false); setFormSubmitted(false); setFormData({ name: '', phone: '', company: '' }); }}
                  className="px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 text-white text-sm font-medium transition border border-white/20"
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
