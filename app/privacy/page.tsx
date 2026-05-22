import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy — Shared Leash",
};

function PawIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={className} fill="currentColor">
      <ellipse cx="14" cy="10" rx="5.5" ry="7" transform="rotate(-10 14 10)" />
      <ellipse cx="28" cy="8" rx="5" ry="6.5" transform="rotate(8 28 8)" />
      <ellipse cx="8" cy="22" rx="4.5" ry="6" transform="rotate(-20 8 22)" />
      <ellipse cx="38" cy="20" rx="4.5" ry="6" transform="rotate(20 38 20)" />
      <ellipse cx="23" cy="34" rx="13" ry="12" />
    </svg>
  );
}

function H2({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-xl font-semibold text-amber-900 mb-4 pb-2 border-b border-amber-100">
      {children}
    </h2>
  );
}

function BulletList({ items }: { items: React.ReactNode[] }) {
  return (
    <ul className="list-disc pl-6 space-y-1.5 mb-4">
      {items.map((item, i) => <li key={i}>{item}</li>)}
    </ul>
  );
}

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#fdf6ee]">
      <nav className="fixed top-0 inset-x-0 z-50 bg-white/80 backdrop-blur-sm border-b border-amber-100">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <PawIcon className="w-5 h-5 text-amber-600" />
            <span className="font-semibold text-amber-900 text-lg tracking-tight">
              Shared Leash
            </span>
          </Link>
          <Link
            href="/"
            className="text-sm text-amber-700 hover:text-amber-900 transition-colors"
          >
            Back home
          </Link>
        </div>
      </nav>

      <main className="max-w-3xl mx-auto px-6 pt-32 pb-20 text-amber-900 leading-relaxed">
        <header className="border-b border-amber-100 pb-8 mb-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center">
              <PawIcon className="w-4 h-4 text-amber-600" />
            </div>
            <span className="font-semibold text-amber-900">Shared Leash</span>
          </div>
          <h1 className="text-4xl font-bold text-amber-950 mb-4 leading-tight">
            Privacy Policy
          </h1>
          <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-amber-700">
            <span>Effective date: <strong className="text-amber-900 font-medium">April 15, 2026</strong></span>
            <span>Last updated: <strong className="text-amber-900 font-medium">May 22, 2026</strong></span>
            <span>Website: <strong className="text-amber-900 font-medium">sharedleash.com</strong></span>
          </div>
          <p className="mt-6 text-amber-800">
            We built Shared Leash for one reason: to provide a supportive space for people grieving
            the loss of a pet. We are not a data company. We do not sell your information. We are
            committed to protecting your privacy and limiting use of your information to the purposes
            described in this Privacy Policy.
          </p>
        </header>

        <div className="space-y-4 mb-10 [&_p]:mb-4 [&_p:last-child]:mb-0 [&_strong]:font-semibold [&_strong]:text-amber-950">
          <p>Shared Leash was created to provide AI-assisted conversational companionship and emotional-support interaction for individuals grieving the loss of a companion animal. We are committed to protecting user privacy and handling personal information responsibly and transparently.</p>
          <p>This Privacy Policy explains how Shared Leash (“Shared Leash,” “Company,” “we,” “us,” or “our”) collects, uses, stores, processes, and discloses information when users access or use the Shared Leash website, applications, chatbot functionality, and related services (collectively, the “Service”). By accessing Shared Leash’s website or using the Service, users acknowledge that they have read and understand this Privacy Policy and the Shared Leash <Link href="/terms" className="text-amber-700 hover:underline">Terms of Service</Link>.</p>
        </div>

        <div className="bg-white/60 border border-amber-100 rounded-2xl px-6 py-5 mb-12">
          <div className="text-xs uppercase tracking-wider text-amber-700 font-medium mb-3">
            Contents
          </div>
          <ol className="list-decimal pl-5 text-sm text-amber-700 sm:columns-2 gap-x-8 space-y-1.5">
            <li><a href="#ai-disclosures" className="hover:underline">Important AI, medical &amp; emergency disclosures</a></li>
            <li><a href="#who-we-are" className="hover:underline">Who we are</a></li>
            <li><a href="#eligibility" className="hover:underline">Eligibility</a></li>
            <li><a href="#information-we-collect" className="hover:underline">Information we collect</a></li>
            <li><a href="#sensitive-info" className="hover:underline">Sensitive information warning</a></li>
            <li><a href="#how-we-use" className="hover:underline">How we use information</a></li>
            <li><a href="#ai-processing" className="hover:underline">AI processing &amp; third-party providers</a></li>
            <li><a href="#safety-monitoring" className="hover:underline">Safety monitoring &amp; content review</a></li>
            <li><a href="#disclosure" className="hover:underline">Disclosure of information</a></li>
            <li><a href="#retention" className="hover:underline">Data retention</a></li>
            <li><a href="#security" className="hover:underline">Security</a></li>
            <li><a href="#international" className="hover:underline">International users</a></li>
            <li><a href="#your-rights" className="hover:underline">Privacy rights</a></li>
            <li><a href="#third-party-links" className="hover:underline">Third-party links &amp; services</a></li>
            <li><a href="#changes" className="hover:underline">Changes to this policy</a></li>
            <li><a href="#terms" className="hover:underline">Terms of Service</a></li>
            <li><a href="#contact" className="hover:underline">Contact information</a></li>
          </ol>
        </div>

        <div className="space-y-12 [&_p]:mb-4 [&_p:last-child]:mb-0 [&_strong]:font-semibold [&_strong]:text-amber-950 [&_section]:scroll-mt-24">

          <section id="ai-disclosures">
            <H2>1. Important AI, Medical, and Emergency Disclosures</H2>
            <p>
              Shared Leash provides access to an artificial intelligence (&ldquo;AI&rdquo;) conversational
              system, sometimes referred to as a chatbot. <strong>Responses are generated automatically by
              software models and are not reviewed by licensed medical professionals, mental health
              professionals, veterinarians, crisis counselors, or other human professionals before being
              delivered to users.</strong> AI-generated responses may be inaccurate, incomplete, delayed,
              inappropriate, misleading, emotionally ineffective, or inconsistent.
            </p>
            <p>
              Users should not rely on the Service for medical advice, mental health treatment, diagnosis,
              crisis intervention, emergency assistance, veterinary advice, or any professional services.
              Shared Leash does not provide medical care, mental health treatment, psychiatric services,
              counseling, psychotherapy, crisis intervention, suicide prevention services, veterinary
              treatment, or any form of healthcare or professional therapy.
            </p>
            <p>
              No interaction with Shared Leash creates a doctor-patient relationship, therapist-client
              relationship, counselor-client relationship, fiduciary relationship, or any other
              professional relationship. Shared Leash is not monitored for emergencies or crisis situations.
            </p>
            <p>
              If a user is experiencing thoughts of self-harm, suicide, harming others, emotional crisis,
              medical emergency, or believes they may be in danger, the user should not rely on the
              Service. Users should immediately:
            </p>
            <BulletList items={[
              "Call 911 or applicable local emergency services;",
              "Contact the 988 Suicide & Crisis Lifeline;",
              "Contact a licensed mental health professional;",
              "Contact a qualified medical professional; or",
              "Seek assistance from trusted family members, friends, or local crisis-support resources.",
            ]} />
            <p>
              Persons located outside the United States who utilize the Service should contact applicable
              local emergency or crisis-support services in their jurisdiction.
            </p>
          </section>

          <section id="who-we-are">
            <H2>2. Who We Are</H2>
            <p>
              Shared Leash is a pet grief support platform operated as an independent service that provides
              AI-assisted conversational companionship and general emotional-support interaction relating
              to pet loss and grief experiences. The Service is not intended to diagnose, treat, cure,
              monitor, or prevent any medical, psychological, psychiatric, or veterinary condition.
            </p>
          </section>

          <section id="eligibility">
            <H2>3. Eligibility</H2>
            <p>
              The Service is intended only for individuals who are at least 18 years old. However, users
              between the ages of 13 and 17 may use the Service with parental or guardian consent. For
              users who are at least 18 years old, the users represent and warrant that:
            </p>
            <BulletList items={[
              "They are at least 18 years old;",
              "They have the legal capacity to enter into binding agreements; and",
              "Their use of the Service complies with applicable law.",
            ]} />
            <p>
              For users who are between 13 and 17 years of age, the user and the user&rsquo;s consenting
              parent or legal guardian represent and warrant that:
            </p>
            <BulletList items={[
              "The user is between the ages of 13 and 17 years old;",
              "The parent or legal guardian has reviewed and agrees to this Privacy Policy and the Terms of Service, and consents to the minor user’s access to and use of the Service;",
              "The parent or legal guardian understands that the Service utilizes artificial intelligence, is not monitored in real time, and does not provide therapy, counseling, crisis intervention, suicide prevention services, veterinary care, or medical treatment of any kind;",
              "The parent or legal guardian accepts responsibility for the minor user’s use of the Service and consents to the collection, processing, storage, and use of the minor user’s information as described in this Privacy Policy; and",
              "The parent or legal guardian is responsible for supervising the minor user’s interactions with the Service.",
            ]} />
            <p>
              Shared Leash does not knowingly permit children under the age of 13 to use the Service or
              knowingly collect personal information from children under 13 years of age. If you believe a
              child under 13 has registered, please contact us immediately. If Shared Leash becomes aware
              that personal information has been provided by a minor, under the age of 13 or without
              necessary parental or guardian consent, Shared Leash will delete the information and may
              terminate any associated accounts.
            </p>
          </section>

          <section id="information-we-collect">
            <H2>4. Information We Collect</H2>

            <p className="font-semibold text-amber-950">Information Provided by Users</p>
            <p>Shared Leash may collect information voluntarily provided by users, including:</p>
            <BulletList items={[
              "Name;",
              "Email address;",
              "City, state, and country;",
              "Account credentials;",
              "Communications with Shared Leash;",
              "Conversation content;",
              "Uploaded memorial information; and",
              "Information submitted through forms or support requests.",
            ]} />

            <p className="font-semibold text-amber-950">Conversation Data</p>
            <p>When users interact with the Service, Shared Leash may collect and store:</p>
            <BulletList items={[
              "User messages;",
              "AI-generated responses;",
              "Session timestamps;",
              "Session identifiers;",
              "Usage metadata; and",
              "Technical interaction logs.",
            ]} />

            <p className="font-semibold text-amber-950">Automatically Collected Information</p>
            <p>
              Like most online services, Shared Leash automatically collects certain technical and usage
              information when users access the Service, including:
            </p>
            <BulletList items={[
              "IP address;",
              "Device identifiers;",
              "Browser type;",
              "Operating system;",
              "Access times;",
              "Pages visited;",
              "Referral URLs;",
              "Cookie identifiers; and",
              "Diagnostic and analytics information.",
            ]} />
            <p>
              This information is used for purposes such as platform functionality, security, abuse
              prevention, analytics, troubleshooting, and service improvement.
            </p>

            <p className="font-semibold text-amber-950">Cookies and Similar Technologies</p>
            <p>Shared Leash may use cookies, analytics technologies, and similar tools to:</p>
            <BulletList items={[
              "Maintain session functionality;",
              "Authenticate users;",
              "Improve platform performance;",
              "Understand general usage patterns;",
              "Detect abuse or fraud; and",
              "Support security and operational functionality.",
            ]} />
            <p>
              Users may modify browser settings to limit cookies, although portions of the Service may not
              function properly as a result.
            </p>
          </section>

          <section id="sensitive-info">
            <H2>5. Sensitive Information Warning</H2>
            <p>
              Users should not submit highly sensitive personal information through the Service including,
              but not limited to, the following:
            </p>
            <BulletList items={[
              "Social Security numbers;",
              "Financial account information;",
              "Government-issued identification numbers;",
              "Insurance information;",
              "Passwords;",
              "Detailed medical records;",
              "Biometric data;",
              "Protected Health Information (“PHI”);",
              "Information regarding your pet beyond what you choose to share; or",
              "Other highly sensitive confidential information.",
            ]} />
            <p>
              Shared Leash is not a healthcare provider, health plan, healthcare clearinghouse, licensed
              counseling service, or covered entity under the Health Insurance Portability and
              Accountability Act (&ldquo;HIPAA&rdquo;). The Service is not designed for the storage or
              processing of Protected Health Information (&ldquo;PHI&rdquo;).
            </p>
          </section>

          <section id="how-we-use">
            <H2>6. How We Use Information</H2>
            <p>Shared Leash may use collected information for purposes including:</p>
            <BulletList items={[
              "Providing and operating the Service;",
              "Maintaining user accounts and authentication;",
              "Generating AI responses;",
              "Maintaining conversation history;",
              "Improving platform functionality and user experience;",
              "Detecting fraud, abuse, spam, or harmful activity;",
              "Protecting users and platform security;",
              "Conducting analytics and performance monitoring;",
              "Enforcing applicable terms and policies;",
              "Complying with legal obligations;",
              "Communicating with users regarding the Service; and",
              "To comply with applicable laws and regulations.",
            ]} />
            <p>
              Shared Leash may use de-identified and aggregated information for analytics, operational
              insights, system improvement, abuse detection, safety-related purposes, and general business
              operations.
            </p>
            <p>Shared Leash does not use collected information for any of the following purposes:</p>
            <BulletList items={[
              "Shared Leash does not sell personal information to third-party advertisers or data brokers.",
              "Shared Leash does not use user conversation content to train proprietary AI models unless a user affirmatively opts in through a separate and explicit consent process.",
              "Shared Leash does not share user conversation content with advertisers, data brokers, or marketing companies.",
              "Shared Leash does not use user information for targeted advertising.",
              "Shared Leash does not share your information with employers, insurers, or government agencies, except as required by law.",
            ]} />
            <p>
              Shared Leash may also review limited conversation data for debugging, quality assurance,
              abuse detection, safety-related review, and maintenance of the Service. Additionally, users
              consent to receiving electronic communications from Shared Leash relating to the Service,
              including notices, disclosures, updates, and account-related communications.
            </p>
          </section>

          <section id="ai-processing">
            <H2>7. AI Processing and Third-Party Providers</H2>
            <p>
              User messages and content may be processed by third-party AI providers to generate responses
              and operate platform functionality. Third-party providers may process information pursuant to
              their own privacy policies, security procedures, and legal obligations. Shared Leash currently
              utilizes third-party infrastructure and AI providers, which may include Anthropic,
              cloud-hosting providers, analytics providers, email-delivery providers, and related technology
              vendors. By using the Service, users understand and consent to the processing of information
              by such third-party providers as reasonably necessary to operate the Service. These
              third-party providers may have their own privacy policies that may be applicable to users.
            </p>
            <p>
              Shared Leash&rsquo;s conversational AI is powered by Anthropic&rsquo;s Claude API. Messages
              you send are processed by Anthropic&rsquo;s systems to generate responses. Anthropic&rsquo;s
              API usage policies prohibit the use of API data for model training by default. You can review
              Anthropic&rsquo;s privacy policy at{" "}
              <a href="https://www.anthropic.com/privacy" target="_blank" rel="noreferrer" className="text-amber-700 hover:underline">
                anthropic.com/privacy
              </a>.
            </p>
          </section>

          <section id="safety-monitoring">
            <H2>8. Safety Monitoring and Content Review</H2>
            <p>
              Although Shared Leash does not routinely monitor conversations in real time and does not
              guarantee human review, intervention, escalation, or response to any user content or
              communications. Nevertheless, Shared Leash reserves the right to review, monitor, preserve,
              flag, disclose, or remove content when reasonably necessary to:
            </p>
            <BulletList items={[
              "Maintain platform safety;",
              "Investigate abuse, fraud, harassment, unlawful activity, or threats;",
              "Protect users or third parties;",
              "Enforce applicable policies and agreements;",
              "Respond to subpoenas, court orders, or lawful governmental requests;",
              "Comply with applicable law; or",
              "Address credible threats of self-harm, violence, or harm to others.",
            ]} />
            <p>
              Shared Leash makes no guarantee that harmful, dangerous, suicidal, abusive, unlawful, or
              otherwise objectionable content will be detected, reviewed, escalated, or acted upon. The
              Service is not monitored continuously and should not be relied upon for emergency response,
              crisis intervention, or user safety monitoring.
            </p>
          </section>

          <section id="disclosure">
            <H2>9. Disclosure of Information</H2>
            <p>Shared Leash may disclose information:</p>
            <BulletList items={[
              "To service providers, contractors, and technology vendors;",
              "To AI processing and infrastructure providers;",
              "To analytics, hosting, and email-delivery providers;",
              "To comply with applicable law, regulations, subpoenas, court orders, or governmental requests;",
              "To protect the rights, safety, property, or security of Shared Leash, users, or third parties;",
              "In connection with mergers, acquisitions, financing transactions, reorganizations, bankruptcy, or the transfer of asset, stock, or memberships; or",
              "With user consent or at user direction.",
            ]} />
            <p>
              Shared Leash does not share conversation content with advertisers, data brokers, or marketing
              companies for advertising purposes.
            </p>
          </section>

          <section id="retention">
            <H2>10. Data Retention</H2>
            <p>Shared Leash retains information for as long as reasonably necessary to:</p>
            <BulletList items={[
              "Provide and maintain the Service;",
              "Maintain user accounts;",
              "Investigate potential violations;",
              "Comply with legal obligations;",
              "Resolve disputes;",
              "Enforce agreements and policies;",
              "Detect abuse, fraud, or security incidents;",
              "Protect rights, safety, and security; and",
              "Maintain backup and disaster-recovery systems.",
            ]} />
            <p>
              Users may request deletion of their accounts and associated information by contacting Shared
              Leash using the contact information below. Although Shared Leash will make commercially
              reasonable efforts to honor deletion requests, certain information may be retained for
              reasonable periods where necessary to:
            </p>
            <BulletList items={[
              "Comply with legal obligations;",
              "Resolve disputes;",
              "Enforce agreements;",
              "Detect abuse or fraud;",
              "Maintain security backups; or",
              "Protect the integrity and security of the Service.",
            ]} />
            <p>Deletion from backup systems and archived storage may not occur immediately.</p>
          </section>

          <section id="security">
            <H2>11. Security</H2>
            <p>
              Shared Leash implements commercially reasonable administrative, technical, and organizational
              safeguards designed to protect user information. Such safeguards may include encryption,
              access controls, authentication measures, logging systems, monitoring tools, and other
              security practices designed to reduce unauthorized access, disclosure, misuse, or loss of
              information. Although Shared Leash implements commercially reasonable safeguards designed to
              protect information, no method of electronic transmission or storage is completely secure,
              and Shared Leash cannot guarantee absolute security. Users transmit information to the
              Service at their own risk.
            </p>
            <p>
              <strong>THE SERVICE AND ALL RELATED DATA PROCESSING ARE PROVIDED &ldquo;AS IS&rdquo; AND
              &ldquo;AS AVAILABLE.&rdquo;</strong>
            </p>
          </section>

          <section id="international">
            <H2>12. International Users</H2>
            <p>
              The Service is operated in the United States. Users may not access or use the Service in
              violation of U.S. export-control or sanctions laws. By accessing or using the Service, users
              understand and consent to the transfer, processing, storage, and use of information in the
              United States and other jurisdictions where Shared Leash or its service providers operate.
              Such jurisdictions may have privacy and data protection laws that differ from those in a
              user&rsquo;s location. Where applicable, Shared Leash may rely on legal bases for processing
              information that include:
            </p>
            <BulletList items={[
              "User consent;",
              "Legitimate business interests;",
              "Performance of contractual obligations; and",
              "Compliance with legal obligations.",
            ]} />
          </section>

          <section id="your-rights">
            <H2>13. Privacy Rights</H2>
            <p>
              Depending on applicable law and jurisdiction, users may have rights regarding their personal
              information, including rights to:
            </p>
            <BulletList items={[
              "Access personal information;",
              "Request a copy of the personal data we hold on you;",
              "Correct inaccurate information;",
              "Request deletion of personal information;",
              "Obtain portability of certain information;",
              "Object to or restrict certain processing activities; and",
              "Withdraw consent where processing is based on consent.",
            ]} />
            <p>
              Certain jurisdictions may provide additional privacy rights under applicable law, including
              rights relating to access, correction, deletion, portability, and opt-out rights. Users may
              exercise applicable rights by contacting Shared Leash using the contact information below.
              Shared Leash will not discriminate against users for exercising applicable privacy rights
              under law.
            </p>
          </section>

          <section id="third-party-links">
            <H2>14. Third-Party Links and Services</H2>
            <p>
              The Service may contain links to third-party websites, services, applications, or resources
              that are not controlled by Shared Leash. Shared Leash is not responsible for the privacy
              practices, security measures, content, or policies of third-party services. Users should
              review the applicable privacy policies and terms of any third-party services they access.
            </p>
          </section>

          <section id="changes">
            <H2>15. Changes to This Policy</H2>
            <p>
              Shared Leash may update or modify this Privacy Policy from time to time. Updated versions
              will be posted on the Shared Leash website with a revised &ldquo;Last Updated&rdquo; date.
              Continued use of the Service following the effective date of any updated Privacy Policy
              constitutes acceptance of the revised Policy. Where required by applicable law, Shared Leash
              may provide additional notice regarding material changes.
            </p>
          </section>

          <section id="terms">
            <H2>16. Terms of Service</H2>
            <p>
              Use of the Service is also governed by the Shared Leash{" "}
              <Link href="/terms" className="text-amber-700 hover:underline">Terms of Service</Link>,
              including applicable waivers, disclaimers, limitations of liability, dispute-resolution
              procedures, and jurisdiction and venue provisions. To the extent any dispute relating to this
              Privacy Policy or the Service is permitted to proceed in court, such dispute shall be
              governed, to the maximum extent possible, by the laws of the State of Ohio, and applicable
              federal laws of the United States, and the exclusive jurisdiction and venue shall lie in the
              state and federal courts located in Cleveland, Ohio. Users acknowledge and agree that they
              are subject to the exclusive jurisdiction and venue of such courts and waive any challenges
              the same. In the event of a conflict between this Privacy Policy and the Terms of Service,
              the Terms of Service shall control to the maximum extent permitted by law. Like this Privacy
              Policy, Shared Leash may update or modify its Terms of Service from time to time. Shared
              Leash will post such updated version on its website with a revised &ldquo;Last Updated&rdquo;
              date. Continued use of the Service following the effective date of any updated Terms of
              Service constitutes acceptance of the revised version. Where required by applicable law,
              Shared Leash may provide additional notice regarding material changes.
            </p>
          </section>

          <section id="contact">
            <H2>17. Contact Information</H2>
            <p>
              If you have questions about this Privacy Policy, want to exercise your rights, or have
              concerns about how your data is being used, stored, or handled, please contact us:
            </p>
            <div className="bg-white border border-amber-100 rounded-2xl px-6 py-5 mt-4 text-sm text-amber-800 leading-loose">
              <strong className="block text-amber-950 text-base mb-1">Shared Leash</strong>
              Email:{" "}
              <a href="mailto:privacy@sharedleash.com" className="text-amber-700 hover:underline">
                privacy@sharedleash.com
              </a><br />
              Website:{" "}
              <a href="https://sharedleash.com" target="_blank" rel="noreferrer" className="text-amber-700 hover:underline">
                sharedleash.com
              </a>
            </div>
            <p className="mt-6">
              Shared Leash built this platform because pet loss is real grief and deserves real support.
              Your trust is the foundation of everything we do here. We take that seriously.
            </p>
          </section>
        </div>

        <div className="border-t border-amber-100 mt-16 pt-6 text-center text-xs text-amber-700/70 leading-relaxed">
          This policy was last updated May 22, 2026 · Shared Leash · All rights reserved
        </div>
      </main>
    </div>
  );
}
