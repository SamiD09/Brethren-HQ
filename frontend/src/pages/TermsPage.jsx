import { FileText, UserCheck, Ban, Shield, AlertTriangle, Scale, RefreshCw, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';

const SECTIONS = [
  { id: 'acceptance', label: 'Acceptance of Terms' },
  { id: 'eligibility', label: 'Eligibility' },
  { id: 'accounts', label: 'Account Responsibilities' },
  { id: 'user-content', label: 'User Content' },
  { id: 'acceptable-use', label: 'Acceptable Use' },
  { id: 'third-party', label: 'Third-Party Services' },
  { id: 'termination', label: 'Termination' },
  { id: 'liability', label: 'Limitation of Liability' },
  { id: 'indemnification', label: 'Indemnification' },
  { id: 'changes', label: 'Changes to Terms' },
  { id: 'contact', label: 'Contact Us' },
];

export default function TermsPage() {
  return (
    <div className="min-h-screen py-24 md:py-32">
      <div className="max-w-6xl mx-auto px-6 sm:px-8 lg:px-16">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-500/10 text-brand-400 text-xs font-semibold uppercase tracking-wider mb-6">
              <FileText className="w-3.5 h-3.5" />
              Legal
            </div>
            <h1 className="font-[family-name:var(--font-display)] text-4xl md:text-5xl font-bold text-white mb-4">
              Terms of <span className="gradient-text">Service</span>
            </h1>
            <p className="text-slate-500 text-sm">Last updated: June 17, 2026</p>
          </div>

          <div className="flex flex-col lg:flex-row gap-8">
            {/* Table of Contents */}
            <nav className="lg:w-56 shrink-0">
              <div className="lg:sticky lg:top-28 glass rounded-2xl p-4">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">On this page</p>
                <ul className="space-y-1">
                  {SECTIONS.map((s) => (
                    <li key={s.id}>
                      <a
                        href={`#${s.id}`}
                        className="block text-sm text-slate-500 hover:text-brand-400 transition-colors py-1"
                      >
                        {s.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </nav>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="glass rounded-2xl p-6 sm:p-8 space-y-10">

                <p className="text-slate-300 leading-relaxed">
                  Welcome to Brethren HQ. These Terms of Service (&quot;Terms&quot;) govern your access to and use of the Brethren HQ platform at <span className="text-white font-medium">{import.meta.env.VITE_APP_DOMAIN || 'brethrenhq.xyz'}</span> (the &quot;Service&quot;). By accessing or using the Service, you agree to be bound by these Terms.
                </p>

                {/* Section: Acceptance */}
                <section id="acceptance">
                  <SectionHeading icon={<FileText className="w-4 h-4" />} title="1. Acceptance of Terms" />
                  <div className="text-slate-300 text-sm leading-relaxed space-y-3">
                    <p>
                      By creating an account, accessing, or using Brethren HQ, you acknowledge that you have read, understood, and agree to be bound by these Terms and our{' '}
                      <Link to="/privacy" className="text-brand-400 hover:text-brand-300 transition-colors">Privacy Policy</Link>.
                    </p>
                    <p>
                      If you do not agree to these Terms, you must not access or use the Service.
                    </p>
                  </div>
                </section>

                {/* Section: Eligibility */}
                <section id="eligibility">
                  <SectionHeading icon={<UserCheck className="w-4 h-4" />} title="2. Eligibility" />
                  <div className="text-slate-300 text-sm leading-relaxed space-y-3">
                    <p>
                      You must be at least 13 years of age to use Brethren HQ. By using the Service, you represent and warrant that you meet this age requirement and have the legal capacity to enter into these Terms.
                    </p>
                  </div>
                </section>

                {/* Section: Accounts */}
                <section id="accounts">
                  <SectionHeading icon={<Shield className="w-4 h-4" />} title="3. Account Responsibilities" />
                  <div className="text-slate-300 text-sm leading-relaxed space-y-3">
                    <p>You are responsible for:</p>
                    <ul className="list-disc list-inside space-y-1 ml-4 text-slate-400">
                      <li>Maintaining the confidentiality of your account credentials</li>
                      <li>All activities that occur under your account</li>
                      <li>Notifying us immediately of any unauthorized use of your account</li>
                      <li>Ensuring your account information is accurate and up to date</li>
                    </ul>
                    <p>
                      You may not share your account credentials with others or allow multiple people to use a single account. Each account is intended for individual use only.
                    </p>
                    <p>
                      If you authenticate via a third-party provider (GitHub, Google), you are responsible for the security of those third-party accounts as well.
                    </p>
                  </div>
                </section>

                {/* Section: User Content */}
                <section id="user-content">
                  <SectionHeading icon={<FileText className="w-4 h-4" />} title="4. User Content" />
                  <div className="text-slate-300 text-sm leading-relaxed space-y-3">
                    <p>
                      You retain ownership of all content you create, upload, or display on Brethren HQ, including profiles, projects, images, and descriptions (&quot;User Content&quot;).
                    </p>
                    <p>
                      By posting User Content on Brethren HQ, you grant us a non-exclusive, worldwide, royalty-free license to host, display, and distribute your content solely for the purpose of operating and providing the Service. This license terminates when you delete your content or account.
                    </p>
                    <p>
                      You are solely responsible for your User Content. You represent that you have all necessary rights to post the content and that it does not violate any third-party rights, including intellectual property rights.
                    </p>
                  </div>
                </section>

                {/* Section: Acceptable Use */}
                <section id="acceptable-use">
                  <SectionHeading icon={<Ban className="w-4 h-4" />} title="5. Acceptable Use" />
                  <div className="text-slate-300 text-sm leading-relaxed space-y-3">
                    <p>You agree not to use Brethren HQ to:</p>
                    <ul className="list-disc list-inside space-y-1 ml-4 text-slate-400">
                      <li>Violate any applicable laws or regulations</li>
                      <li>Infringe upon the rights of others, including intellectual property rights</li>
                      <li>Upload malicious content, malware, or spam</li>
                      <li>Attempt to gain unauthorized access to other accounts or our systems</li>
                      <li>Engage in harassment, bullying, or hate speech</li>
                      <li>Impersonate another person or entity</li>
                      <li>Use the Service for any commercial purpose without our written consent</li>
                      <li>Interfere with or disrupt the Service or servers</li>
                      <li>Scrape, crawl, or use automated tools to access the Service without permission</li>
                      <li>Circumvent any rate limiting or security measures</li>
                    </ul>
                    <p>
                      We reserve the right to suspend or terminate accounts that violate these guidelines.
                    </p>
                  </div>
                </section>

                {/* Section: Third-Party Services */}
                <section id="third-party">
                  <SectionHeading icon={<AlertTriangle className="w-4 h-4" />} title="6. Third-Party Services" />
                  <div className="text-slate-300 text-sm leading-relaxed space-y-3">
                    <p>
                      Brethren HQ integrates with third-party services including GitHub, Google, Figma, and Cloudinary. Your use of these services is governed by their respective terms of service and privacy policies.
                    </p>
                    <p>
                      We are not responsible for the availability, accuracy, or practices of third-party services. By connecting a third-party account, you authorize us to access and store information from that service as described in our Privacy Policy.
                    </p>
                    <p>
                      Third-party services may change their APIs or terms at any time, which could affect features on Brethren HQ. We will do our best to adapt to such changes but cannot guarantee uninterrupted functionality.
                    </p>
                  </div>
                </section>

                {/* Section: Termination */}
                <section id="termination">
                  <SectionHeading icon={<Ban className="w-4 h-4" />} title="7. Termination" />
                  <div className="text-slate-300 text-sm leading-relaxed space-y-3">
                    <p>
                      You may delete your account at any time from your profile settings. When you delete your account, your personal data will be removed within 30 days as described in our Privacy Policy.
                    </p>
                    <p>
                      We reserve the right to suspend or terminate your access to the Service at our sole discretion, without prior notice, for conduct that we believe violates these Terms or is harmful to other users, us, or third parties.
                    </p>
                    <p>
                      Upon termination, your right to use the Service ceases immediately. We will make your data available for export for a reasonable period following termination.
                    </p>
                  </div>
                </section>

                {/* Section: Limitation of Liability */}
                <section id="liability">
                  <SectionHeading icon={<Scale className="w-4 h-4" />} title="8. Limitation of Liability" />
                  <div className="text-slate-300 text-sm leading-relaxed space-y-3">
                    <p>
                      Brethren HQ is provided &quot;as is&quot; and &quot;as available&quot; without warranties of any kind, whether express or implied, including but not limited to implied warranties of merchantability, fitness for a particular purpose, and non-infringement.
                    </p>
                    <p>
                      To the maximum extent permitted by law, we shall not be liable for any indirect, incidental, special, consequential, or punitive damages, or any loss of profits or revenues, whether incurred directly or indirectly, or any loss of data, use, goodwill, or other intangible losses resulting from:
                    </p>
                    <ul className="list-disc list-inside space-y-1 ml-4 text-slate-400">
                      <li>Your use of or inability to use the Service</li>
                      <li>Any unauthorized access to or alteration of your data</li>
                      <li>Any third-party conduct or content on the Service</li>
                      <li>Any interruptions, suspensions, or discontinuance of the Service</li>
                    </ul>
                  </div>
                </section>

                {/* Section: Indemnification */}
                <section id="indemnification">
                  <SectionHeading icon={<Shield className="w-4 h-4" />} title="9. Indemnification" />
                  <div className="text-slate-300 text-sm leading-relaxed space-y-3">
                    <p>
                      You agree to indemnify, defend, and hold harmless Brethren HQ and its operators from and against any claims, liabilities, damages, losses, and expenses (including reasonable legal fees) arising from your use of the Service, your violation of these Terms, or your violation of any rights of another party.
                    </p>
                  </div>
                </section>

                {/* Section: Changes */}
                <section id="changes">
                  <SectionHeading icon={<RefreshCw className="w-4 h-4" />} title="10. Changes to Terms" />
                  <div className="text-slate-300 text-sm leading-relaxed space-y-3">
                    <p>
                      We reserve the right to modify these Terms at any time. We will notify you of any material changes by posting the updated Terms on this page and updating the &quot;Last updated&quot; date. Your continued use of the Service after changes are posted constitutes your acceptance of the updated Terms.
                    </p>
                    <p>
                      We encourage you to review these Terms periodically for any changes.
                    </p>
                  </div>
                </section>

                {/* Section: Contact */}
                <section id="contact">
                  <SectionHeading icon={<Mail className="w-4 h-4" />} title="11. Contact Us" />
                  <div className="text-slate-300 text-sm leading-relaxed space-y-3">
                    <p>
                      If you have any questions about these Terms of Service, please contact us at:
                    </p>
                    <div className="mt-4 p-4 rounded-xl bg-surface-800/50 border border-white/5">
                      <p className="text-white font-medium">Brethren HQ</p>
                      <a href="mailto:akwevagbesamuel@gmail.com" className="text-brand-400 hover:text-brand-300 transition-colors">
                        akwevagbesamuel@gmail.com
                      </a>
                    </div>
                  </div>
                </section>

              </div>

              {/* Back link */}
              <div className="mt-6 text-center">
                <Link to="/" className="text-sm text-slate-500 hover:text-brand-400 transition-colors">
                  &larr; Back to Brethren HQ
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SectionHeading({ icon, title }) {
  return (
    <h2 className="flex items-center gap-2 text-lg font-bold text-white mb-3">
      <span className="text-brand-400">{icon}</span>
      {title}
    </h2>
  );
}
