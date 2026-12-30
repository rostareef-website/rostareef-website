import React, { useEffect, useState } from 'react';

const QUOTE_EMAIL = 'saadmkadakol786@gmail.com';
const QUOTE_ENDPOINT = ((import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_QUOTE_ENDPOINT || '').trim();

type Props = {
  open: boolean;
  plan: string;
  currency: 'INR' | 'USD';
  onClose: () => void;
};

export default function QuoteModal({ open, plan, currency, onClose }: Props) {
  const [quoteId, setQuoteId] = useState('');
  const [client, setClient] = useState({ name: '', phone: '', company: '', email: '' });
  const [usage, setUsage] = useState({ voiceMinutes: '', metaAdsBudget: '' });
  const [copied, setCopied] = useState(false);

  const isEstimate = plan === 'Pay-As-You-Go Recharges';

  useEffect(() => {
    if (!open) return;
    setQuoteId(`RQ-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`);
    setClient({ name: '', phone: '', company: '', email: '' });
    setUsage({ voiceMinutes: '', metaAdsBudget: '' });
    setCopied(false);
  }, [open, plan]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const buildText = () => {
    const lines: string[] = [];
    lines.push('ROSTAREEF.AI — QUOTE');
    lines.push('');
    lines.push(`Quote ID: ${quoteId}`);
    lines.push(`Plan: ${plan}`);
    lines.push(`Currency: ${currency}`);
    lines.push(`Date: ${new Date().toLocaleString()}`);
    lines.push('');
    lines.push('Client Details:');
    lines.push(`  Name: ${client.name || '-'}`);
    lines.push(`  Phone: ${client.phone || '-'}`);
    lines.push(`  Company: ${client.company || '-'}`);
    lines.push(`  Email: ${client.email || '-'}`);
    if (isEstimate) {
      lines.push('');
      lines.push('Usage Estimate:');
      lines.push(`  Voice agent minutes: ${usage.voiceMinutes || '-'}`);
      lines.push(`  Meta ads budget: ${usage.metaAdsBudget || '-'}`);
    }
    lines.push('');
    lines.push('Please reply to confirm. Thank you.');
    return lines.join('\n');
  };

  const submit = () => {
    const text = buildText();
    if (QUOTE_ENDPOINT) {
      fetch(QUOTE_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quoteId, plan, currency, client, usage: isEstimate ? usage : null, text })
      }).catch(() => {});
    }
    const mailto = `mailto:${QUOTE_EMAIL}?subject=${encodeURIComponent('Quote Request: ' + plan + ' (' + quoteId + ')')}&body=${encodeURIComponent(text)}`;
    window.location.href = mailto;
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(buildText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  if (!open) return null;

  return (
    <div className="pc-modal-backdrop" onClick={onClose}>
      <div className="pc-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Quote request">
        <div className="pc-modal-head">
          <div>
            <div className="pc-modal-eyebrow">Quote Request</div>
            <h3 className="pc-modal-title">{plan}</h3>
          </div>
          <button type="button" className="pc-modal-close" onClick={onClose} aria-label="Close">×</button>
        </div>

        <div className="pc-modal-meta">
          <span>Quote ID: <strong>{quoteId}</strong></span>
          <span>Currency: <strong>{currency}</strong></span>
        </div>

        <div className="pc-modal-fields">
          <label className="pc-field">
            <span>Name</span>
            <input value={client.name} onChange={(e) => setClient({ ...client, name: e.target.value })} placeholder="Your name" />
          </label>
          <label className="pc-field">
            <span>Phone / WhatsApp</span>
            <input value={client.phone} onChange={(e) => setClient({ ...client, phone: e.target.value })} placeholder="+91 ..." />
          </label>
          <label className="pc-field">
            <span>Company</span>
            <input value={client.company} onChange={(e) => setClient({ ...client, company: e.target.value })} placeholder="Your business" />
          </label>
          <label className="pc-field">
            <span>Email</span>
            <input type="email" value={client.email} onChange={(e) => setClient({ ...client, email: e.target.value })} placeholder="you@example.com" />
          </label>
          {isEstimate && (
            <>
              <label className="pc-field">
                <span>Voice agent minutes (voice pack)</span>
                <input value={usage.voiceMinutes} onChange={(e) => setUsage({ ...usage, voiceMinutes: e.target.value })} placeholder="e.g. 500 min" />
              </label>
              <label className="pc-field">
                <span>Meta ads budget</span>
                <input value={usage.metaAdsBudget} onChange={(e) => setUsage({ ...usage, metaAdsBudget: e.target.value })} placeholder="e.g. ₹2,000 / month" />
              </label>
            </>
          )}
        </div>

        <div className="pc-modal-actions">
          <button type="button" className="pc-modal-btn pc-modal-btn-primary" onClick={submit}>
            Send Quote via Email
          </button>
          <button type="button" className="pc-modal-btn" onClick={copy}>
            {copied ? 'Copied!' : 'Copy Quote'}
          </button>
        </div>

        <p className="pc-modal-note">
          Sends to {QUOTE_EMAIL} by default{QUOTE_ENDPOINT ? ' (also submitted in background)' : ''}.
        </p>
      </div>
    </div>
  );
}
