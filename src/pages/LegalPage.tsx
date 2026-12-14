import React, { useState } from 'react';
import { CheckCircle2, FileText, Mail, Send, ShieldAlert } from 'lucide-react';
import { Button3D } from '../components/Button3D';
import { Layout } from '../components/Layout';

export type LegalPageKind = 'terms' | 'privacy' | 'dmca' | 'contact';

interface LegalPageProps {
  kind: LegalPageKind;
}

const LEGAL_CONTENT: Record<
  Exclude<LegalPageKind, 'contact'>,
  {
    title: string;
    subtitle: string;
    updated: string;
    sections: { heading: string; body: string }[];
  }
> = {
  terms: {
    title: 'Terms of Service',
    subtitle: 'Guidelines governing access to the HaxScripts directory and community tools.',
    updated: 'Effective January 2026',
    sections: [
      {
        heading: '1. Informational Directory Purpose',
        body: 'HaxScripts operates strictly as a community catalog indexing publicly submitted Luau scripts and executor compatibility notes. Users assume full responsibility for how scripts are executed inside third-party games.',
      },
      {
        heading: '2. Acceptable Conduct',
        body: 'Submitting obfuscated malware, credential stealers, or misleading download links is strictly prohibited and results in immediate removal from partner and community directories.',
      },
      {
        heading: '3. Third-Party Links & Executors',
        body: 'External executor domains listed in the directory are owned by their respective maintainers. Always verify official URLs before downloading any software.',
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    subtitle: 'How HaxScripts handles local preferences and basic site usage.',
    updated: 'Effective January 2026',
    sections: [
      {
        heading: '1. Minimal Data Collection',
        body: 'In this frontend release, HaxScripts stores no personal accounts, tracking cookies, or server-side analytics profiles. Filter selections and preview edits stay strictly in your browser session.',
      },
      {
        heading: '2. External Services',
        body: 'When you navigate to external partner channels such as Discord or YouTube, those platforms operate under their own respective privacy policies.',
      },
      {
        heading: '3. Inquiries',
        body: 'Questions regarding privacy practices can be submitted directly via our Contact page.',
      },
    ],
  },
  dmca: {
    title: 'DMCA Takedown Policy',
    subtitle: 'Procedure for reporting copyrighted code or visual assets for prompt removal.',
    updated: 'Effective January 2026',
    sections: [
      {
        heading: '1. Copyright Respect',
        body: 'HaxScripts respects the intellectual property rights of creators, script authors, and game studios. If you believe content listed on the directory infringes your rights, notify us promptly.',
      },
      {
        heading: '2. Required Takedown Details',
        body: 'Include the specific script URL slug, proof of ownership or original repository link, and a direct contact email so our moderation team can review and resolve the request within 48 hours.',
      },
    ],
  },
};

export function LegalPage({ kind }: LegalPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Partnership Inquiry');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  if (kind === 'contact') {
    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!name.trim() || !email.includes('@') || message.trim().length < 8) {
        setError('Please enter your name, a valid email address, and a brief message.');
        return;
      }
      setError('');
      setSubmitted(true);
    };

    return (
      <Layout>
        <div className="mx-auto max-w-3xl px-4 pt-12 pb-20 sm:px-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#25304D] bg-[#131826] px-3.5 py-1 text-xs font-semibold text-[#93C5FD]">
            <Mail className="h-3.5 w-3.5 text-[#60A5FA]" aria-hidden="true" />
            <span>Support &amp; Partnerships</span>
          </div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Contact HaxScripts
          </h1>
          <p className="mt-2 text-sm text-[#94A3B8]">
            Submit partner applications, broken script reports, or moderation questions.
          </p>

          <div className="mt-8 rounded-2xl border border-[#25304D] bg-[#131826] p-6 sm:p-8">
            {submitted ? (
              <div className="py-6 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-[#10B981]" aria-hidden="true" />
                <h2 className="mt-4 text-xl font-bold text-white">Message Received</h2>
                <p className="mt-2 text-sm text-[#94A3B8]">
                  Thanks, {name}. Your preview message regarding{' '}
                  <span className="font-semibold text-white">{topic}</span> has been recorded.
                </p>
                <div className="mt-6">
                  <Button3D
                    variant="secondary"
                    size="md"
                    onClick={() => {
                      setSubmitted(false);
                      setName('');
                      setEmail('');
                      setMessage('');
                    }}
                  >
                    Send Another Message
                  </Button3D>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="rounded-lg border border-[#EF4444]/40 bg-[#2A1215] px-4 py-2.5 text-xs font-medium text-[#FCA5A5]">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="block text-xs font-semibold text-[#CBD5E1]">
                      Display Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Vyntrix"
                      className="mt-1.5 w-full rounded-lg border border-[#2F3B5C] bg-[#1A2136] px-3.5 py-2.5 text-sm text-white placeholder-[#64748B] focus:border-[#4361EE] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="block text-xs font-semibold text-[#CBD5E1]">
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="creator@haxscripts.dev"
                      className="mt-1.5 w-full rounded-lg border border-[#2F3B5C] bg-[#1A2136] px-3.5 py-2.5 text-sm text-white placeholder-[#64748B] focus:border-[#4361EE] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-topic" className="block text-xs font-semibold text-[#CBD5E1]">
                    Topic
                  </label>
                  <select
                    id="contact-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#2F3B5C] bg-[#1A2136] px-3.5 py-2.5 text-sm text-white focus:border-[#4361EE] focus:outline-none"
                  >
                    <option>Partnership Inquiry</option>
                    <option>Report Outdated Script</option>
                    <option>DMCA / Removal Request</option>
                    <option>General Feedback</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-xs font-semibold text-[#CBD5E1]">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share details about your script, executor, or inquiry..."
                    className="mt-1.5 w-full rounded-lg border border-[#2F3B5C] bg-[#1A2136] px-3.5 py-2.5 text-sm text-white placeholder-[#64748B] focus:border-[#4361EE] focus:outline-none"
                  />
                </div>

                <div className="pt-2">
                  <Button3D type="submit" variant="primary" size="md">
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>Send Message</span>
                  </Button3D>
                </div>
              </form>
            )}
          </div>
        </div>
      </Layout>
    );
  }

  const content = LEGAL_CONTENT[kind];

  return (
    <Layout>
      <div className="mx-auto max-w-3xl px-4 pt-12 pb-20 sm:px-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#25304D] bg-[#131826] px-3.5 py-1 text-xs font-semibold text-[#93C5FD]">
          {kind === 'dmca' ? (
            <ShieldAlert className="h-3.5 w-3.5 text-[#F59E0B]" aria-hidden="true" />
          ) : (
            <FileText className="h-3.5 w-3.5 text-[#60A5FA]" aria-hidden="true" />
          )}
          <span>{content.updated}</span>
        </div>

        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          {content.title}
        </h1>
        <p className="mt-2 text-sm text-[#94A3B8]">{content.subtitle}</p>

        <div className="mt-8 space-y-5">
          {content.sections.map((section) => (
            <section
              key={section.heading}
              className="rounded-2xl border border-[#25304D] bg-[#131826] p-6"
            >
              <h2 className="text-lg font-bold text-white">{section.heading}</h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#94A3B8]">{section.body}</p>
            </section>
          ))}
        </div>
      </div>
    </Layout>
  );
}
