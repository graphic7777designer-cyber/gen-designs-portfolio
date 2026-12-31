import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Home,
  Info,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Send,
} from 'lucide-react';
import {
  BRAND_INFO,
  SERVICES,
  buildEmailUrl,
  buildWhatsAppUrl,
  type PageId,
} from '../data/siteData';

interface ContactPageProps {
  presetService?: string;
  onNavigate: (page: PageId) => void;
  onOpenFiverrNotice: () => void;
}

interface FormValues {
  name: string;
  email: string;
  service: string;
  budget: string;
  message: string;
}

type FormErrors = Partial<Record<keyof FormValues, string>>;

const BUDGET_OPTIONS = [
  'Under $50 (Quick Task)',
  '$50 – $150',
  '$150 – $400',
  '$400+ (Full Brand Package)',
  'Discuss via WhatsApp / Email',
];

export function ContactPage({ presetService, onNavigate, onOpenFiverrNotice }: ContactPageProps) {
  const [values, setValues] = useState<FormValues>({
    name: '',
    email: '',
    service: presetService || SERVICES[0].title,
    budget: BUDGET_OPTIONS[1],
    message: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [readyToSend, setReadyToSend] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedBrief, setCopiedBrief] = useState(false);
  const [copyError, setCopyError] = useState<string | null>(null);

  useEffect(() => {
    if (presetService) {
      setValues((prev) => ({ ...prev, service: presetService }));
      setReadyToSend(false);
    }
  }, [presetService]);

  const validate = (data: FormValues): FormErrors => {
    const nextErrors: FormErrors = {};
    if (!data.name.trim() || data.name.trim().length < 2) {
      nextErrors.name = 'Please enter your full name (at least 2 characters).';
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!data.email.trim() || !emailPattern.test(data.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!data.service.trim()) {
      nextErrors.service = 'Please select a service.';
    }
    if (!data.message.trim() || data.message.trim().length < 12) {
      nextErrors.message = 'Please share a brief project description (at least 12 characters).';
    }
    return nextErrors;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validate(values);
    setErrors(validation);
    setCopyError(null);

    if (Object.keys(validation).length > 0) {
      return;
    }

    setSubmitting(true);
    window.setTimeout(() => {
      setSubmitting(false);
      setReadyToSend(true);
    }, 320);
  };

  const handleCopyEmail = async () => {
    setCopyError(null);
    try {
      await navigator.clipboard.writeText(BRAND_INFO.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      setCopyError('Clipboard access blocked. Please copy manually: ' + BRAND_INFO.email);
    }
  };

  const formatBriefText = () =>
    `Hello GEN DESIGNS! I would like to discuss a graphic design project.\n\nName: ${values.name.trim()}\nEmail: ${values.email.trim()}\nService: ${values.service}\nBudget: ${values.budget}\n\nProject Details:\n${values.message.trim()}`;

  const handleCopyBrief = async () => {
    setCopyError(null);
    try {
      await navigator.clipboard.writeText(formatBriefText());
      setCopiedBrief(true);
      window.setTimeout(() => setCopiedBrief(false), 2400);
    } catch {
      setCopyError('Could not copy automatically. Use WhatsApp or Email below to send directly.');
    }
  };

  const emailSubject = `New Graphic Design Project Inquiry — GEN DESIGNS (${values.service})`;

  return (
    <div className="mx-auto max-w-7xl px-6 pb-16 pt-10 lg:px-8 lg:pt-14">
      <button
        type="button"
        onClick={() => onNavigate('home')}
        className="mb-8 inline-flex items-center gap-1.5 text-xs font-medium text-[#98A49C] transition-colors hover:text-[#2EFF66] cursor-pointer"
      >
        <Home className="h-3.5 w-3.5" />
        <span>Back to Home</span>
      </button>

      {/* Header */}
      <section className="max-w-3xl">
        <p className="font-mono text-xs text-[#2EFF66]">Contact &amp; Inquiries</p>
        <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-[#F2F5F3] sm:text-5xl [text-wrap:balance]">
          Let&apos;s Build Something Distinct for Your Brand
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#98A49C]">
          Start with a quick message on WhatsApp, open your email client directly, or fill out the
          project brief below to generate a prefilled inquiry.
        </p>
      </section>

      <div
        id="contact-form"
        className="mt-12 grid scroll-mt-24 grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10"
      >
        {/* Direct Channels Column */}
        <div className="space-y-5 lg:col-span-5">
          {/* WhatsApp Direct Card */}
          <div className="rounded-2xl border border-[#2EFF66]/35 bg-gradient-to-br from-[#0E1E13] to-[#080C0A] p-6 gloss-sheen">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#2EFF66]/35 bg-[#2EFF66]/15">
                <MessageCircle className="h-5 w-5 text-[#2EFF66]" />
              </div>
              <div>
                <p className="font-mono text-[11px] text-[#2EFF66]">Fastest Response</p>
                <h2 className="mt-0.5 font-display text-lg font-semibold text-[#F2F5F3]">
                  WhatsApp Direct
                </h2>
                <p className="mt-1 text-sm text-[#98A49C] tabular-nums">
                  {BRAND_INFO.whatsappDisplay}
                </p>
              </div>
            </div>
            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#2EFF66] px-5 py-2.5 text-sm font-semibold text-[#050806] transition-colors hover:bg-[#52FF83]"
            >
              <MessageCircle className="h-4 w-4" />
              <span>WhatsApp Me</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>

          {/* Email Card */}
          <div className="rounded-2xl p-6 glass-panel gloss-sheen">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#2EFF66]/25 bg-[#2EFF66]/10">
                <Mail className="h-5 w-5 text-[#2EFF66]" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-[#98A49C]">Direct Email</p>
                <a
                  href={buildEmailUrl()}
                  className="block text-sm font-semibold text-[#F2F5F3] transition-colors hover:text-[#2EFF66] break-all"
                >
                  {BRAND_INFO.email}
                </a>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href={buildEmailUrl()}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-white/[0.08] px-4 py-2 text-xs font-medium text-[#F2F5F3] transition-colors hover:bg-white/[0.15]"
              >
                <Mail className="h-3.5 w-3.5 text-[#2EFF66]" />
                <span>Email Me</span>
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-[#F2F5F3] transition-colors hover:border-[#2EFF66]/50 hover:text-[#2EFF66] cursor-pointer"
              >
                {copiedEmail ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#2EFF66]" />
                    <span>Email Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Address</span>
                  </>
                )}
              </button>
            </div>
            {copyError && (
              <p className="mt-3 flex items-center gap-1.5 text-xs text-red-300">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{copyError}</span>
              </p>
            )}
          </div>

          {/* Honest Fiverr Profile Control */}
          {BRAND_INFO.fiverrProfileUrl ? (
            <a
              href={BRAND_INFO.fiverrProfileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group block rounded-2xl p-6 glass-panel glass-panel-hover gloss-sheen"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-[11px] text-[#2EFF66]">Freelance Marketplace</p>
                  <h2 className="mt-1 font-display text-lg font-semibold text-[#F2F5F3]">
                    Fiverr Profile
                  </h2>
                  <p className="mt-1.5 text-sm text-[#98A49C]">
                    Place structured orders securely on Fiverr for logo, vector, apparel, and brand
                    identity packages.
                  </p>
                </div>
                <ArrowUpRight className="h-5 w-5 shrink-0 text-[#98A49C] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#2EFF66]" />
              </div>
            </a>
          ) : (
            <button
              type="button"
              onClick={onOpenFiverrNotice}
              className="group block w-full rounded-2xl p-6 text-left glass-panel glass-panel-hover gloss-sheen cursor-pointer"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-[11px] text-[#98A49C]">
                    Editable Placeholder · Not Connected Yet
                  </p>
                  <h2 className="mt-1 font-display text-lg font-semibold text-[#F2F5F3]">
                    Fiverr Profile
                  </h2>
                  <p className="mt-1.5 text-sm text-[#98A49C]">
                    Live Fiverr link is awaiting configuration. Click for setup status and instant
                    WhatsApp / Email contact alternatives.
                  </p>
                </div>
                <ArrowUpRight className="h-5 w-5 shrink-0 text-[#98A49C] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#2EFF66]" />
              </div>
            </button>
          )}

          {/* Location */}
          <div className="flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.02] px-5 py-4 text-sm text-[#98A49C]">
            <MapPin className="h-4 w-4 shrink-0 text-[#2EFF66]" />
            <span>Based in {BRAND_INFO.location} · Serving International Clients Remotely</span>
          </div>
        </div>

        {/* Validated Project Inquiry Form */}
        <div className="rounded-3xl p-6 sm:p-8 lg:col-span-7 glass-panel gloss-sheen">
          {readyToSend ? (
            <div className="flex h-full flex-col items-start justify-center py-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#2EFF66]/40 bg-[#2EFF66]/15">
                <CheckCircle2 className="h-6 w-6 text-[#2EFF66]" />
              </div>
              <h2 className="mt-5 font-display text-2xl font-bold text-[#F2F5F3]">
                Project Brief Prepared — Choose How to Send
              </h2>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#98A49C]">
                Your brief has been validated for{' '}
                <span className="font-medium text-[#F2F5F3]">{values.service}</span>. Because no
                automated backend email server is connected yet, nothing was sent automatically.
                Use either button below to dispatch your prefilled brief directly to GEN DESIGNS:
              </p>

              <div className="mt-6 w-full space-y-1.5 rounded-xl border border-white/[0.08] bg-white/[0.03] p-4 text-xs text-[#98A49C]">
                <p>
                  <span className="text-[#F2F5F3]">Name:</span> {values.name}
                </p>
                <p>
                  <span className="text-[#F2F5F3]">Email:</span> {values.email}
                </p>
                <p>
                  <span className="text-[#F2F5F3]">Service:</span> {values.service}
                </p>
                <p>
                  <span className="text-[#F2F5F3]">Budget:</span> {values.budget}
                </p>
                <p className="pt-1 whitespace-pre-wrap">
                  <span className="text-[#F2F5F3]">Details:</span> {values.message}
                </p>
              </div>

              <div className="mt-7 flex w-full flex-wrap gap-3">
                <a
                  href={buildWhatsAppUrl(formatBriefText())}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-lg bg-[#2EFF66] px-6 py-3 text-sm font-semibold text-[#050806] transition-colors hover:bg-[#52FF83] whitespace-nowrap"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Send via WhatsApp</span>
                </a>
                <a
                  href={buildEmailUrl(emailSubject, formatBriefText())}
                  className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/[0.05] px-6 py-3 text-sm font-medium text-[#F2F5F3] transition-colors hover:border-[#2EFF66]/60 hover:text-[#2EFF66] whitespace-nowrap"
                >
                  <Mail className="h-4 w-4 text-[#2EFF66]" />
                  <span>Send via Email App</span>
                </a>
              </div>

              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleCopyBrief}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-[#F2F5F3] transition-colors hover:border-[#2EFF66]/50 cursor-pointer"
                >
                  {copiedBrief ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#2EFF66]" />
                      <span>Brief Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy Brief Text</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setReadyToSend(false)}
                  className="inline-flex min-h-[40px] items-center justify-center rounded-lg px-4 py-2 text-xs font-medium text-[#98A49C] transition-colors hover:text-[#F2F5F3] cursor-pointer"
                >
                  Edit Brief
                </button>
              </div>

              {copyError && (
                <p className="mt-3 flex items-center gap-1.5 text-xs text-red-300">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{copyError}</span>
                </p>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#F2F5F3]">
                  Start a Project Brief
                </h2>
                <p className="mt-1 text-sm text-[#98A49C]">
                  Fill in your requirements below to prepare a prefilled WhatsApp or Email inquiry.
                </p>
              </div>

              {/* Honest form dispatch notice */}
              <div className="flex items-start gap-2.5 rounded-xl border border-white/[0.08] bg-white/[0.025] p-3.5 text-xs leading-relaxed text-[#98A49C]">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2EFF66]" />
                <p>
                  No automated email API key is connected on this static site. Submitting validates
                  your brief and gives you instant one-click{' '}
                  <span className="text-[#F2F5F3]">WhatsApp</span> and{' '}
                  <span className="text-[#F2F5F3]">Email</span> send links.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-medium text-[#F2F5F3]">
                    Full Name <span className="text-[#2EFF66]">*</span>
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={values.name}
                    onChange={(e) => {
                      setValues((prev) => ({ ...prev, name: e.target.value }));
                      if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    placeholder="e.g. Tariq Ahmed"
                    aria-invalid={Boolean(errors.name)}
                    className={`mt-2 w-full rounded-xl border bg-[#080B09] px-4 py-3 text-sm text-[#F2F5F3] placeholder-[#98A49C]/50 outline-none transition-colors focus:border-[#2EFF66] focus:ring-2 focus:ring-[#2EFF66]/20 ${
                      errors.name ? 'border-red-400/70' : 'border-white/10'
                    }`}
                  />
                  {errors.name && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-300">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      <span>{errors.name}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-medium text-[#F2F5F3]"
                  >
                    Email Address <span className="text-[#2EFF66]">*</span>
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={values.email}
                    onChange={(e) => {
                      setValues((prev) => ({ ...prev, email: e.target.value }));
                      if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    placeholder="you@company.com"
                    aria-invalid={Boolean(errors.email)}
                    className={`mt-2 w-full rounded-xl border bg-[#080B09] px-4 py-3 text-sm text-[#F2F5F3] placeholder-[#98A49C]/50 outline-none transition-colors focus:border-[#2EFF66] focus:ring-2 focus:ring-[#2EFF66]/20 ${
                      errors.email ? 'border-red-400/70' : 'border-white/10'
                    }`}
                  />
                  {errors.email && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-300">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      <span>{errors.email}</span>
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-service"
                    className="block text-xs font-medium text-[#F2F5F3]"
                  >
                    Service Required
                  </label>
                  <select
                    id="contact-service"
                    value={values.service}
                    onChange={(e) => setValues((prev) => ({ ...prev, service: e.target.value }))}
                    className="mt-2 w-full rounded-xl border border-white/10 bg-[#080B09] px-4 py-3 text-sm text-[#F2F5F3] outline-none transition-colors focus:border-[#2EFF66] focus:ring-2 focus:ring-[#2EFF66]/20"
                  >
                    {SERVICES.map((svc) => (
                      <option key={svc.id} value={svc.title} className="bg-[#0B0E0C]">
                        {svc.title}
                      </option>
                    ))}
                    <option value="Custom Multi-Service Package" className="bg-[#0B0E0C]">
                      Custom Multi-Service Package
                    </option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-budget"
                    className="block text-xs font-medium text-[#F2F5F3]"
                  >
                    Project Budget
                  </label>
                  <select
                    id="contact-budget"
                    value={values.budget}
                    onChange={(e) => setValues((prev) => ({ ...prev, budget: e.target.value }))}
                    className="mt-2 w-full rounded-xl border border-white/10 bg-[#080B09] px-4 py-3 text-sm text-[#F2F5F3] outline-none transition-colors focus:border-[#2EFF66] focus:ring-2 focus:ring-[#2EFF66]/20"
                  >
                    {BUDGET_OPTIONS.map((option) => (
                      <option key={option} value={option} className="bg-[#0B0E0C]">
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-medium text-[#F2F5F3]"
                >
                  Project Details <span className="text-[#2EFF66]">*</span>
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  value={values.message}
                  onChange={(e) => {
                    setValues((prev) => ({ ...prev, message: e.target.value }));
                    if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                  }}
                  placeholder="Tell me about your brand, preferred style, required file formats, and deadline..."
                  aria-invalid={Boolean(errors.message)}
                  className={`mt-2 w-full resize-y rounded-xl border bg-[#080B09] px-4 py-3 text-sm text-[#F2F5F3] placeholder-[#98A49C]/50 outline-none transition-colors focus:border-[#2EFF66] focus:ring-2 focus:ring-[#2EFF66]/20 ${
                    errors.message ? 'border-red-400/70' : 'border-white/10'
                  }`}
                />
                {errors.message && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-300">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{errors.message}</span>
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#2EFF66] px-6 py-3 text-sm font-semibold text-[#050806] transition-all duration-150 hover:bg-[#52FF83] disabled:opacity-70 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2EFF66] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050606] cursor-pointer sm:w-auto"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Preparing Brief...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    <span>Send Message</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
