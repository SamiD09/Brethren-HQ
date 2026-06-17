import { Shield, Eye, Database, Lock, UserCheck, Mail, Cookie, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';

const SECTIONS = [
  { id: 'info-we-collect', label: 'Information We Collect' },
  { id: 'how-we-use', label: 'How We Use Your Data' },
  { id: 'oauth', label: 'OAuth & Third-Party Login' },
  { id: 'data-storage', label: 'Data Storage & Security' },
  { id: 'data-retention', label: 'Data Retention' },
  { id: 'your-rights', label: 'Your Rights' },
  { id: 'cookies', label: 'Cookies' },
  { id: 'children', label: 'Children\'s Privacy' },
  { id: 'changes', label: 'Changes to This Policy' },
  { id: 'contact', label: 'Contact Us' },
];

export default function PrivacyPage() {
  return (
    <div className="min-h-screen py-24 md:py-32">
      <div className="max-w-6xl mx-auto px-6 sm:px-8 lg:px-16">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-500/10 text-brand-400 text-xs font-semibold uppercase tracking-wider mb-6">
              <Shield className="w-3.5 h-3.5" />
              Legal
            </div>
            <h1 className="font-[family-name:var(--font-display)] text-4xl md:text-5xl font-bold text-white mb-4">
              Privacy <span className="gradient-text">Policy</span>
            </h1>
            <p className="text-slate-500 text-sm">Last updated: June 17, 2026</p>
          </div>

          <div className="flex flex-col lg:flex-row gap-8">
            {/* Table of Contents — sidebar on desktop */}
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
                  Brethren HQ (&quot;we,&quot; &quot;our,&quot; or &quot;us&quot;) is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our platform at <span className="text-white font-medium">{import.meta.env.VITE_APP_DOMAIN || 'brethrenhq.xyz'}</span>.
                </p>

                {/* Section: Information We Collect */}
                <section id="info-we-collect">
                  <SectionHeading icon={<Database className="w-4 h-4" />} title="Information We Collect" />
                  <div className="space-y-3 text-slate-300 text-sm leading-relaxed">
                    <p>We collect information you provide directly and information generated through your use of the platform:</p>
                    <SubHeading>Account Information</SubHeading>
                    <ul className="list-disc list-inside space-y-1 ml-4 text-slate-400">
                      <li>Username and email address</li>
                      <li>Profile information (bio, avatar, skills, contact info)</li>
                      <li>Password (stored securely using industry-standard hashing)</li>
                    </ul>
                    <SubHeading>OAuth Provider Data</SubHeading>
                    <ul className="list-disc list-inside space-y-1 ml-4 text-slate-400">
                      <li><strong>GitHub:</strong> Username, email, avatar, public repositories</li>
                      <li><strong>Google:</strong> Name, email, profile picture</li>
                      <li><strong>Figma:</strong> Handle, email, avatar, file metadata (when you connect your Figma account)</li>
                    </ul>
                    <SubHeading>Project Data</SubHeading>
                    <ul className="list-disc list-inside space-y-1 ml-4 text-slate-400">
                      <li>Projects you create (titles, descriptions, URLs, technologies)</li>
                      <li>Uploaded images (avatars, thumbnails) stored via Cloudinary</li>
                    </ul>
                    <SubHeading>Usage Data</SubHeading>
                    <ul className="list-disc list-inside space-y-1 ml-4 text-slate-400">
                      <li>Pages visited and actions taken on the platform</li>
                      <li>IP address and browser type (for security and rate limiting)</li>
                    </ul>
                  </div>
                </section>

                {/* Section: How We Use Your Data */}
                <section id="how-we-use">
                  <SectionHeading icon={<Eye className="w-4 h-4" />} title="How We Use Your Data" />
                  <div className="space-y-2 text-slate-300 text-sm leading-relaxed">
                    <ul className="list-disc list-inside space-y-1 ml-4 text-slate-400">
                      <li>To provide and maintain the Brethren HQ platform</li>
                      <li>To authenticate your account and manage your sessions</li>
                      <li>To display your profile and projects to other users (if your profile is public)</li>
                      <li>To fetch and display project previews (screenshots and OG images from your demo URLs)</li>
                      <li>To sync data from connected services (GitHub repos, Figma files)</li>
                      <li>To send important account-related communications</li>
                      <li>To detect and prevent fraud, abuse, and security incidents</li>
                      <li>To improve our platform and user experience</li>
                    </ul>
                  </div>
                </section>

                {/* Section: OAuth */}
                <section id="oauth">
                  <SectionHeading icon={<UserCheck className="w-4 h-4" />} title="OAuth & Third-Party Login" />
                  <div className="space-y-3 text-slate-300 text-sm leading-relaxed">
                    <p>
                      Brethren HQ allows you to sign in using third-party OAuth providers. When you authenticate with GitHub or Google, we receive basic profile information (name, email, avatar) from those providers. We do not receive your password from these services.
                    </p>
                    <p>
                      When you connect your Figma account, we store an access token that allows us to fetch your Figma files and projects. This token is stored securely and can be revoked at any time from your settings.
                    </p>
                    <p>
                      We encourage you to review the privacy policies of these third-party providers:
                    </p>
                    <ul className="list-disc list-inside space-y-1 ml-4 text-slate-400">
                      <li><a href="https://github.com/privacy" target="_blank" rel="noreferrer" className="text-brand-400 hover:text-brand-300 transition-colors">GitHub Privacy Policy</a></li>
                      <li><a href="https://policies.google.com/privacy" target="_blank" rel="noreferrer" className="text-brand-400 hover:text-brand-300 transition-colors">Google Privacy Policy</a></li>
                      <li><a href="https://www.figma.com/privacy/" target="_blank" rel="noreferrer" className="text-brand-400 hover:text-brand-300 transition-colors">Figma Privacy Policy</a></li>
                    </ul>
                  </div>
                </section>

                {/* Section: Data Storage & Security */}
                <section id="data-storage">
                  <SectionHeading icon={<Lock className="w-4 h-4" />} title="Data Storage & Security" />
                  <div className="space-y-3 text-slate-300 text-sm leading-relaxed">
                    <p>
                      Your data is stored securely using industry-standard practices. We use encrypted connections (HTTPS) for all data in transit. Passwords are hashed using bcrypt before storage. OAuth tokens are encrypted at rest.
                    </p>
                    <p>
                      Our infrastructure is hosted on Vercel (application) and Neon (database), both of which maintain SOC 2 compliance and follow security best practices.
                    </p>
                    <p>
                      While we implement robust security measures, no method of electronic transmission or storage is 100% secure. We cannot guarantee absolute security but will promptly notify you in the event of a data breach.
                    </p>
                  </div>
                </section>

                {/* Section: Data Retention */}
                <section id="data-retention">
                  <SectionHeading icon={<RefreshCw className="w-4 h-4" />} title="Data Retention" />
                  <div className="space-y-3 text-slate-300 text-sm leading-relaxed">
                    <p>
                      We retain your account information for as long as your account is active. If you delete your account, we will remove your personal data within 30 days, except where we need to retain certain information for legal or legitimate business purposes (such as fraud prevention).
                    </p>
                    <p>
                      Project data and public profiles may be cached by search engines and third-party services beyond our control.
                    </p>
                  </div>
                </section>

                {/* Section: Your Rights */}
                <section id="your-rights">
                  <SectionHeading icon={<UserCheck className="w-4 h-4" />} title="Your Rights" />
                  <div className="space-y-3 text-slate-300 text-sm leading-relaxed">
                    <p>Depending on your location, you may have the following rights:</p>
                    <ul className="list-disc list-inside space-y-1 ml-4 text-slate-400">
                      <li><strong>Access:</strong> Request a copy of the personal data we hold about you</li>
                      <li><strong>Rectification:</strong> Request correction of inaccurate personal data</li>
                      <li><strong>Deletion:</strong> Request deletion of your personal data and account</li>
                      <li><strong>Portability:</strong> Request a copy of your data in a structured, machine-readable format</li>
                      <li><strong>Objection:</strong> Object to processing of your personal data</li>
                    </ul>
                    <p>
                      To exercise any of these rights, contact us at{' '}
                      <a href="mailto:akwevagbesamuel@gmail.com" className="text-brand-400 hover:text-brand-300 transition-colors">
                        akwevagbesamuel@gmail.com
                      </a>.
                    </p>
                  </div>
                </section>

                {/* Section: Cookies */}
                <section id="cookies">
                  <SectionHeading icon={<Cookie className="w-4 h-4" />} title="Cookies" />
                  <div className="space-y-3 text-slate-300 text-sm leading-relaxed">
                    <p>
                      Brethren HQ uses minimal cookies for essential functionality:
                    </p>
                    <ul className="list-disc list-inside space-y-1 ml-4 text-slate-400">
                      <li><strong>Session cookies:</strong> Required for authentication and keeping you logged in</li>
                      <li><strong>CSRF tokens:</strong> Protect against cross-site request forgery attacks</li>
                    </ul>
                    <p>
                      We do not use advertising or analytics cookies. You can configure your browser to reject cookies, though this may affect platform functionality.
                    </p>
                  </div>
                </section>

                {/* Section: Children */}
                <section id="children">
                  <SectionHeading icon={<Shield className="w-4 h-4" />} title="Children's Privacy" />
                  <div className="text-slate-300 text-sm leading-relaxed">
                    <p>
                      Brethren HQ is not intended for use by anyone under the age of 13. We do not knowingly collect personal information from children under 13. If you believe we have collected such information, please contact us immediately and we will delete it.
                    </p>
                  </div>
                </section>

                {/* Section: Changes */}
                <section id="changes">
                  <SectionHeading icon={<RefreshCw className="w-4 h-4" />} title="Changes to This Policy" />
                  <div className="text-slate-300 text-sm leading-relaxed">
                    <p>
                      We may update this Privacy Policy from time to time. We will notify you of any material changes by posting the new policy on this page and updating the &quot;Last updated&quot; date. Your continued use of Brethren HQ after changes are posted constitutes acceptance of the updated policy.
                    </p>
                  </div>
                </section>

                {/* Section: Contact */}
                <section id="contact">
                  <SectionHeading icon={<Mail className="w-4 h-4" />} title="Contact Us" />
                  <div className="text-slate-300 text-sm leading-relaxed">
                    <p>
                      If you have any questions or concerns about this Privacy Policy or our data practices, please contact us at:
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

function SubHeading({ children }) {
  return <p className="text-white font-semibold text-sm mt-4 mb-1">{children}</p>;
}
