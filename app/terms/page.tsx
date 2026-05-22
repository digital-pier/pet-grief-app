import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service — Shared Leash",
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

function Callout({
  tone = "danger",
  children,
}: {
  tone?: "danger" | "info" | "warning";
  children: React.ReactNode;
}) {
  const tones = {
    danger: "border-red-300 bg-red-50 text-red-800",
    info: "border-blue-300 bg-blue-50 text-blue-800",
    warning: "border-amber-300 bg-amber-50 text-amber-900",
  };
  return (
    <div className={`border-l-4 ${tones[tone]} rounded-r-lg px-5 py-4 my-5 text-sm`}>
      {children}
    </div>
  );
}

export default function TermsPage() {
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
            <span className="text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
              Beta
            </span>
          </div>
          <h1 className="text-4xl font-bold text-amber-950 mb-4 leading-tight">
            Terms of Service
          </h1>
          <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-amber-700">
            <span>Effective date: <strong className="text-amber-900 font-medium">April 20, 2026</strong></span>
            <span>Last updated: <strong className="text-amber-900 font-medium">May 22, 2026</strong></span>
            <span>Website: <strong className="text-amber-900 font-medium">sharedleash.com</strong></span>
          </div>
        </header>

        <div className="space-y-4 mb-10 [&_p]:mb-4 [&_p:last-child]:mb-0 [&_strong]:font-semibold [&_strong]:text-amber-950">
          <p>These Terms of Service (the “Terms”) constitute a legally binding agreement between you (“User,” “you,” or “your”) and JJK-RAL Partners, LLC, an Ohio limited liability company, d/b/a Shared Leash (“Shared Leash,” “Company,” “we,” “us,” or “our”), governing your access to and use of the Shared Leash website, applications, chatbot functionality, artificial intelligence systems, content, and related services (collectively, the “Service”).</p>
          <p>By creating an account, accessing the Service, clicking “I Agree,” or otherwise using the Service, you acknowledge that you have read, understood, and agree to be bound by these Terms and the Shared Leash Privacy Policy.</p>
          <Callout tone="danger">
            <strong>IF YOU DO NOT AGREE TO THESE TERMS, DO NOT ACCESS OR USE THE SERVICE.</strong>
          </Callout>
        </div>

        <div className="bg-white/60 border border-amber-100 rounded-2xl px-6 py-5 mb-12">
          <div className="text-xs uppercase tracking-wider text-amber-700 font-medium mb-3">
            Contents
          </div>
          <ol className="list-decimal pl-5 text-sm text-amber-700 sm:columns-2 gap-x-8 space-y-1.5">
            <li><a href="#ai-medical-disclosures" className="hover:underline">Important AI, medical &amp; emergency disclosures</a></li>
            <li><a href="#eligibility" className="hover:underline">Eligibility</a></li>
            <li><a href="#beta" className="hover:underline">Beta services &amp; service modifications</a></li>
            <li><a href="#accounts" className="hover:underline">User accounts</a></li>
            <li><a href="#subscriptions" className="hover:underline">Subscriptions, billing &amp; payments</a></li>
            <li><a href="#content" className="hover:underline">User content &amp; limited license</a></li>
            <li><a href="#acceptable-use" className="hover:underline">Acceptable &amp; unacceptable uses</a></li>
            <li><a href="#ai-limitations" className="hover:underline">AI limitations &amp; risks</a></li>
            <li><a href="#third-party" className="hover:underline">Third-party services &amp; providers</a></li>
            <li><a href="#ip" className="hover:underline">Intellectual property rights</a></li>
            <li><a href="#privacy" className="hover:underline">Privacy</a></li>
            <li><a href="#warranties" className="hover:underline">Disclaimer of warranties</a></li>
            <li><a href="#liability" className="hover:underline">Limitation of liability</a></li>
            <li><a href="#indemnification" className="hover:underline">Indemnification</a></li>
            <li><a href="#disputes" className="hover:underline">Dispute resolution &amp; arbitration</a></li>
            <li><a href="#governing" className="hover:underline">Governing law; jurisdiction &amp; venue</a></li>
            <li><a href="#termination" className="hover:underline">Termination &amp; suspension</a></li>
            <li><a href="#international" className="hover:underline">International use &amp; export compliance</a></li>
            <li><a href="#changes" className="hover:underline">Changes to these terms</a></li>
            <li><a href="#miscellaneous" className="hover:underline">Miscellaneous</a></li>
            <li><a href="#contact" className="hover:underline">Contact information</a></li>
          </ol>
        </div>

        <div className="space-y-12 [&_p]:mb-4 [&_p:last-child]:mb-0 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-1.5 [&_ul]:mb-4 [&_strong]:font-semibold [&_strong]:text-amber-950 [&_section]:scroll-mt-24">
          <section id="ai-medical-disclosures">
            <H2>1. Important AI, medical, and emergency disclosures</H2>
            <Callout tone="danger">
              Shared Leash provides access to an artificial intelligence (“AI”) conversational system, sometimes referred to as a chatbot. <strong>Responses are generated automatically by software models and are not reviewed by licensed medical professionals, mental health professionals, veterinarians, crisis counselors, or other human professionals before being delivered to users.</strong> AI-generated responses may be inaccurate, incomplete, delayed, inappropriate, misleading, emotionally ineffective, or inconsistent.
            </Callout>
            <p>Users should not rely on the Service for medical advice, mental health treatment, diagnosis, crisis intervention, emergency assistance, veterinary advice, or any professional services. Shared Leash does not provide medical care, mental health treatment, psychiatric services, counseling, psychotherapy, crisis intervention, suicide prevention services, veterinary treatment, or any form of healthcare or professional therapy.</p>
            <p>No interaction with Shared Leash creates a doctor-patient relationship, therapist-client relationship, counselor-client relationship, fiduciary relationship, veterinarian-client relationship, or any other professional relationship. Shared Leash is not monitored for emergencies or crisis situations and does not guarantee human review, intervention, escalation, or response to any user content or communications.</p>
            <p>If a user is experiencing thoughts of self-harm, suicide, harming others, emotional crisis, medical emergency, or believes they may be in danger, the user should not rely on the Service. Users should immediately:</p>
            <Callout tone="info">
              <ul>
                <li>Call 911 or applicable local emergency services;</li>
                <li>Contact the 988 Suicide &amp; Crisis Lifeline;</li>
                <li>Contact a licensed mental health professional;</li>
                <li>Contact a qualified medical professional; or</li>
                <li>Seek assistance from trusted family members, friends, or local crisis-support resources.</li>
              </ul>
            </Callout>
            <p>Persons located outside the United States should contact applicable local emergency or crisis-support services in their jurisdiction.</p>
            <p>Users acknowledge that they are not relying upon the Service as a substitute for professional judgment, healthcare, therapy, counseling, veterinary care, or emergency services.</p>
          </section>

          <section id="eligibility">
            <H2>2. Eligibility</H2>
            <p>The Service is intended only for individuals who are at least 18 years old. However, users between the ages of 13 and 17 may use the Service with the consent and supervision of a parent or legal guardian. A person in either group using the Service are considered a “user” hereunder. For users who are at least 18 years old, the users represent and warrant that:</p>
            <ul>
              <li>They are at least 18 years old;</li>
              <li>They have the legal capacity to enter into binding agreements; and</li>
              <li>Their use of the Service complies with applicable law.</li>
            </ul>
            <p>For users who are between 13 and 17 years of age, the user and the user’s consenting parent or legal guardian represent and warrant that:</p>
            <ul>
              <li>The user is between the ages of 13 and 17 years old;</li>
              <li>The parent or legal guardian has reviewed and agrees to these Terms and the Privacy Policy, and consents to the minor user’s access to and use of the Service;</li>
              <li>The parent or legal guardian understands that the Service utilizes artificial intelligence, is not monitored in real time, and does not provide therapy, counseling, crisis intervention, suicide prevention services, veterinary care, or medical treatment of any kind; and</li>
              <li>The parent or legal guardian accepts responsibility for the minor user’s use of the Service and supervision of the minor user’s interactions with the Service.</li>
            </ul>
            <p>Shared Leash does not knowingly permit children under the age of 13 to use the Service. If Shared Leash becomes aware that a user under the permitted age requirements has provided personal information or accessed the Service without required parental or guardian consent, Shared Leash may delete the information and terminate associated accounts.</p>
          </section>

          <section id="beta">
            <H2>3. Beta services and service modifications</H2>
            <Callout tone="warning">
              <strong>Certain portions of the Service may be identified as beta, early-access, experimental, or developmental features (“Beta Services”).</strong> Beta Services may contain errors, interruptions, inaccuracies, security vulnerabilities, or other defects.
            </Callout>
            <p>Shared Leash makes no guarantee regarding the availability, stability, functionality, or continued operation of Beta Services. Shared Leash may modify, suspend, discontinue, remove, or restrict access to any portion of the Service, including Beta Services, at any time and without prior notice. Shared Leash shall not be liable for any modification, suspension, interruption, degradation, unavailability, or discontinuation of the Service.</p>
          </section>

          <section id="accounts">
            <H2>4. User accounts</H2>
            <p>Users may be required to create an account in order to access certain portions of the Service. Users are responsible for:</p>
            <ul>
              <li>Maintaining the confidentiality of account credentials;</li>
              <li>Restricting access to their devices and accounts;</li>
              <li>Ensuring the accuracy of account information; and</li>
              <li>All activities occurring under their accounts.</li>
            </ul>
            <p>Users agree to notify Shared Leash promptly of any unauthorized access, suspected security breach, or misuse of an account. Shared Leash reserves the right to suspend, restrict, or terminate accounts at any time in its sole discretion.</p>
          </section>

          <section id="subscriptions">
            <H2>5. Subscriptions, billing, and payments</H2>
            <p>Shared Leash may offer free or paid subscription plans. Paid subscriptions may include recurring monthly, annual, or other periodic billing. By purchasing a paid subscription, users authorize Shared Leash and its third-party payment processors to charge the applicable payment method for all fees, taxes, and recurring charges associated with the selected subscription. Unless otherwise stated:</p>
            <ul>
              <li>Subscription fees are billed in advance;</li>
              <li>Fees are non-refundable except where required by applicable law;</li>
              <li>Subscription pricing may change upon reasonable notice;</li>
              <li>Taxes may apply depending on jurisdiction; and</li>
              <li>Users may cancel subscriptions through their account settings.</li>
            </ul>
            <p>Cancellation will generally become effective at the conclusion of the current billing period. Shared Leash utilizes third-party payment processors, including Stripe, Inc. (“Stripe”) or similar providers. Shared Leash does not store complete payment-card information.</p>
          </section>

          <section id="content">
            <H2>6. User content and limited license</H2>
            <p>Users may submit messages, memorial information, images, text, prompts, communications, and other materials through the Service (“User Content”). Users retain ownership of their User Content. By submitting User Content, users grant Shared Leash a non-exclusive, worldwide, royalty-free, sublicensable license to host, store, reproduce, process, transmit, analyze, display, and use User Content as reasonably necessary to:</p>
            <ul>
              <li>Operate and maintain the Service;</li>
              <li>Generate AI responses;</li>
              <li>Provide customer support;</li>
              <li>Detect abuse, fraud, or security issues;</li>
              <li>Conduct debugging and quality assurance;</li>
              <li>Improve platform functionality;</li>
              <li>Comply with legal obligations; and</li>
              <li>Enforce these Terms and applicable policies.</li>
            </ul>
            <p>Shared Leash does not use user conversation content to train proprietary AI models unless a user affirmatively opts in through a separate and explicit consent process. Users represent and warrant that:</p>
            <ul>
              <li>They own or control the necessary rights to submitted User Content;</li>
              <li>Their User Content does not violate applicable law or third-party rights; and</li>
              <li>Their User Content does not contain unlawful, infringing, defamatory, abusive, or fraudulent material.</li>
            </ul>
            <p>Shared Leash reserves the right, but not the obligation, to remove, restrict, preserve, review, or disclose User Content where reasonably necessary to enforce these Terms, comply with law, protect users, or maintain platform integrity.</p>
          </section>

          <section id="acceptable-use">
            <H2>7. Acceptable and unacceptable uses</H2>
            <p>Users agree not to access or use the Service to:</p>
            <ul>
              <li>Violate applicable laws or regulations;</li>
              <li>Engage in harassment, abuse, threats, stalking, hate speech, or unlawful conduct;</li>
              <li>Encourage or facilitate self-harm, violence, illegal activity, or dangerous conduct;</li>
              <li>Generate, distribute, or transmit unlawful, fraudulent, obscene, defamatory, or exploitative content;</li>
              <li>Impersonate another person or misrepresent identity or affiliation;</li>
              <li>Attempt to bypass, disable, manipulate, reverse engineer, or interfere with AI safety systems or platform functionality;</li>
              <li>Access or use the Service through automated means not authorized by Shared Leash;</li>
              <li>Introduce malware, malicious code, or harmful technology;</li>
              <li>Attempt unauthorized access to systems, accounts, servers, or networks;</li>
              <li>Develop competing products or services;</li>
              <li>Train competing artificial intelligence systems or datasets;</li>
              <li>Use the Service in connection with professional medical, psychiatric, counseling, veterinary, or emergency-response services;</li>
              <li>Use the Service in a manner that could damage, disable, overburden, or impair the Service.</li>
            </ul>
            <p>Shared Leash reserves the right to investigate suspected violations and to suspend or terminate accounts at any time.</p>
          </section>

          <section id="ai-limitations">
            <H2>8. Artificial intelligence limitations and risks</H2>
            <p>Users acknowledge and agree that artificial intelligence systems are inherently imperfect and may generate inaccurate, incomplete, biased, misleading, delayed, inappropriate, unpredictable, or unintended outputs. AI-generated responses may include fabricated statements, incorrect factual assertions, inaccurate emotional framing, or content that is unsuitable for a user’s circumstances.</p>
            <p>Users assume all risks associated with use of AI-generated content and interactions. Shared Leash makes no representation or warranty regarding:</p>
            <ul>
              <li>Accuracy;</li>
              <li>Reliability;</li>
              <li>Emotional effectiveness;</li>
              <li>Safety;</li>
              <li>Availability;</li>
              <li>Suitability;</li>
              <li>Non-infringement;</li>
              <li>Fitness for a particular purpose; or</li>
              <li>Results obtained from use of the Service.</li>
            </ul>
            <p>The Service is not provided, intended, and should not be relied upon for:</p>
            <ul>
              <li>Mental health treatment;</li>
              <li>Medical care;</li>
              <li>Veterinary care;</li>
              <li>Crisis intervention;</li>
              <li>Emergency response;</li>
              <li>Legal advice;</li>
              <li>Professional advice; or</li>
              <li>High-risk decision-making.</li>
            </ul>
          </section>

          <section id="third-party">
            <H2>9. Third-party services and providers</H2>
            <p>The Service may utilize or integrate with third-party services, providers, infrastructure, software, APIs, analytics systems, hosting providers, artificial intelligence providers, payment processors, and related technologies. Third-party providers may include, but are not necessarily limited to, Anthropic, Stripe, cloud-hosting providers, analytics providers, email-delivery providers, and similar vendors. Shared Leash does not control and is not responsible for:</p>
            <ul>
              <li>Third-party systems;</li>
              <li>Third-party downtime;</li>
              <li>Third-party data practices;</li>
              <li>Third-party security incidents;</li>
              <li>Third-party content; or</li>
              <li>Third-party policies.</li>
            </ul>
            <p>Users acknowledge and agree that third-party providers may process information pursuant to their own privacy policies, security procedures, and legal obligations.</p>
          </section>

          <section id="ip">
            <H2>10. Intellectual property rights</H2>
            <p>The Service, including all software, functionality, designs, text, graphics, interfaces, branding, trademarks, service marks, logos, compilations, content, and technology associated with the Service, are owned by or licensed to Shared Leash and are protected by intellectual-property and other applicable laws. Except for the limited right to access and use the Service pursuant to these Terms, no rights are granted to users. Users may not:</p>
            <ul>
              <li>Copy, reproduce, distribute, modify, create derivative works from, publicly display, publicly perform, sell, lease, license, or exploit the Service;</li>
              <li>Reverse engineer or attempt to extract source code;</li>
              <li>Remove proprietary notices;</li>
              <li>Use Shared Leash branding without prior written consent; or</li>
              <li>Upload, post, transmit, distribute, or otherwise make available any content that infringes or misappropriates the intellectual property, copyright, trademark, privacy, publicity, or other proprietary rights of any person or entity.</li>
            </ul>
            <p>Shared Leash respects the intellectual property rights of others and reserves the right to remove or disable access to allegedly infringing content upon notice or where otherwise reasonably appropriate. If any person believes that content available through the Service infringes their copyright or other intellectual property rights, they should promptly contact Shared Leash with sufficient information to investigate and respond to the claim. Shared Leash reserves the right to suspend or terminate accounts associated with repeated or suspected infringement.</p>
          </section>

          <section id="privacy">
            <H2>11. Privacy</H2>
            <p>Use of the Service is also governed by the Shared Leash <Link href="/privacy" className="text-amber-700 hover:underline">Privacy Policy</Link>. By using the Service, users acknowledge and consent to the collection, storage, processing, transfer, disclosure, and use of information as described in the Privacy Policy. Because the Service may involve emotionally sensitive conversations and AI-generated interactions, users acknowledge and agree that:</p>
            <ul>
              <li>Communications may be stored and processed electronically;</li>
              <li>Conversations are not guaranteed to be confidential or protected by any privileged;</li>
              <li>Shared Leash may review limited content for debugging, quality assurance, abuse detection, safety-related review, legal compliance, and maintenance of the Service; and</li>
              <li>No system or method of electronic transmission or storage can be guaranteed completely secure.</li>
            </ul>
            <p>In the event of a conflict between these Terms and the Privacy Policy, these Terms shall control to the maximum extent permitted by applicable law.</p>
          </section>

          <section id="warranties">
            <H2>12. Disclaimer of warranties</H2>
            <p><strong>THE SERVICE AND ALL RELATED CONTENT, SOFTWARE, TECHNOLOGY, DATA PROCESSING, AND AI FUNCTIONALITY ARE PROVIDED “AS IS” AND “AS AVAILABLE,” WITHOUT WARRANTIES OF ANY KIND.</strong></p>
            <p>TO THE MAXIMUM EXTENT PERMITTED BY LAW, SHARED LEASH DISCLAIMS ALL WARRANTIES, WHETHER EXPRESS, IMPLIED, STATUTORY, OR OTHERWISE, INCLUDING WARRANTIES OF:</p>
            <ul>
              <li>MERCHANTABILITY;</li>
              <li>FITNESS FOR A PARTICULAR PURPOSE;</li>
              <li>TITLE;</li>
              <li>NON-INFRINGEMENT;</li>
              <li>ACCURACY;</li>
              <li>RELIABILITY;</li>
              <li>SECURITY;</li>
              <li>QUIET ENJOYMENT; AND</li>
              <li>UNINTERRUPTED OR ERROR-FREE OPERATION.</li>
            </ul>
            <p>Shared Leash does not warrant that:</p>
            <ul>
              <li>The Service will be uninterrupted or error-free;</li>
              <li>The Service will be secure or free from harmful components;</li>
              <li>AI-generated responses will be accurate or appropriate;</li>
              <li>User content will not be lost or corrupted; or</li>
              <li>Defects will be corrected.</li>
            </ul>
            <p>Users access and use the Service at their own risk.</p>
          </section>

          <section id="liability">
            <H2>13. Limitation of liability</H2>
            <p>TO THE MAXIMUM EXTENT PERMITTED BY LAW, SHARED LEASH, AND ITS RESPECTIVE OWNERS, MEMBERS, MANAGERS, EMPLOYEES, CONTRACTORS, AGENTS, AFFILIATES, LICENSORS, SERVICE PROVIDERS, AND REPRESENTATIVES SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, CONSEQUENTIAL, SPECIAL, EXEMPLARY, PUNITIVE, OR ENHANCED DAMAGES.</p>
            <p>THIS LIMITATION APPLIES REGARDLESS OF THE LEGAL THEORY ASSERTED AND INCLUDES DAMAGES RELATING TO, WITHOUT LIMITATION, THE FOLLOWING:</p>
            <ul>
              <li>EMOTIONAL DISTRESS;</li>
              <li>MENTAL ANGUISH;</li>
              <li>PERSONAL INJURY;</li>
              <li>LOSS OF DATA;</li>
              <li>LOSS OF GOODWILL;</li>
              <li>LOSS OF PROFITS;</li>
              <li>BUSINESS INTERRUPTION;</li>
              <li>SERVICE OUTAGES;</li>
              <li>AI-GENERATED CONTENT;</li>
              <li>RELIANCE ON AI OUTPUTS;</li>
              <li>THIRD-PARTY PROVIDERS; OR</li>
              <li>UNAUTHORIZED ACCESS OR SECURITY INCIDENTS.</li>
            </ul>
            <p>TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW, THE TOTAL AGGREGATE LIABILITY OF SHARED LEASH ARISING OUT OF OR RELATING TO THE SERVICE SHALL NOT EXCEED THE GREATER OF:</p>
            <ul>
              <li>THE AMOUNT PAID BY THE USER TO SHARED LEASH DURING THE TWELVE (12) MONTHS PRECEDING THE EVENT GIVING RISE TO THE CLAIM; OR</li>
              <li>ONE HUNDRED U.S. DOLLARS ($100.00).</li>
            </ul>
            <p>Some jurisdictions do not permit certain warranty disclaimers or liability limitations. In such jurisdictions, liability shall be limited to the maximum extent permitted by law.</p>
          </section>

          <section id="indemnification">
            <H2>14. Indemnification</H2>
            <p>Users agree to defend, indemnify, and hold harmless Shared Leash, and their respective owners, members, managers, employees, contractors, agents, attorneys, affiliates, licensors, service providers, and representatives from and against any claims, demands, liabilities, damages, judgments, settlements, losses, costs, and expenses, including reasonable attorneys’ fees, arising out of or relating to:</p>
            <ul>
              <li>User access to or use of the Service;</li>
              <li>User Content;</li>
              <li>Violation of these Terms;</li>
              <li>Violation of applicable law;</li>
              <li>Violation of third-party rights; or</li>
              <li>Misuse of the Service.</li>
            </ul>
          </section>

          <section id="disputes">
            <H2>15. Dispute resolution and arbitration</H2>
            <Callout tone="warning">
              <strong>PLEASE READ THIS SECTION CAREFULLY. IT AFFECTS LEGAL RIGHTS.</strong>
            </Callout>
            <p>To the maximum extent permitted by law, any dispute, claim, or controversy arising out of or relating to these Terms, the Privacy Policy, or the Service, except for those exclusively arising from a user’s failure to make a payment to Shared Leash, shall be resolved through final and binding individual arbitration administered by the American Arbitration Association (“AAA”) in accordance with its applicable rules. Arbitration shall be conducted on an individual basis only.</p>
            <p>USERS WAIVE ANY AND ALL RIGHTS TO:</p>
            <ul>
              <li>PARTICIPATE IN A CLASS ACTION;</li>
              <li>PARTICIPATE IN A CLASS-WIDE ARBITRATION;</li>
              <li>SERVE AS A PRIVATE ATTORNEY GENERAL;</li>
              <li>CONSOLIDATE CLAIMS WITH OTHER USERS; AND</li>
              <li>RIGHT TO A JURY TRIAL (TO THE MAXIMUM EXTENT PERMITTED BY LAW).</li>
            </ul>
            <p>The arbitration shall take place in Cleveland, Ohio, unless otherwise required by applicable law.</p>
            <p>Either party may seek temporary or preliminary injunctive relief in a court of competent jurisdiction, but only to the extent necessary to protect intellectual property, confidential information, or security interests. If any portion of this arbitration provision is found unenforceable, the remaining portions shall remain enforceable to the maximum extent permitted by law.</p>
          </section>

          <section id="governing">
            <H2>16. Governing law; jurisdiction and venue</H2>
            <p>These Terms, the Privacy Policy, and any dispute arising out of or relating to the Service shall be governed, to the maximum extent possible, by the laws of the State of Ohio and applicable federal laws of the United States, without regard to conflict-of-law principles. To the extent any dispute is permitted to proceed in court, exclusive jurisdiction and venue shall lie in the state and federal courts located in Cleveland, Ohio. Users acknowledge and agree that they are subject to the exclusive jurisdiction and venue of such courts and waive any objections relating to personal jurisdiction, venue, or forum non conveniens.</p>
          </section>

          <section id="termination">
            <H2>17. Termination and suspension</H2>
            <p>Shared Leash reserves the right to suspend, restrict, terminate, or discontinue access to the Service, in whole or in part, at any time and for any reason, to any user, with or without notice. Grounds for suspension or termination may include, but are not limited to, the following:</p>
            <ul>
              <li>Violation of these Terms;</li>
              <li>Violation of the Privacy Policy;</li>
              <li>Suspected fraud or abuse;</li>
              <li>Unlawful activity;</li>
              <li>Security concerns;</li>
              <li>Risk to users or the Service;</li>
              <li>Failure to pay applicable fees; or</li>
              <li>Operational or business reasons.</li>
            </ul>
            <p>Upon termination of the Service the following, without limitation, may occur:</p>
            <ul>
              <li>Access rights immediately cease;</li>
              <li>Certain User Content may be deleted;</li>
              <li>Shared Leash may retain information as permitted by the Privacy Policy and applicable law; and</li>
              <li>Sections intended to survive termination shall remain enforceable.</li>
            </ul>
            <p>Shared Leash reserves the right to cooperate with law enforcement authorities and governmental agencies regarding suspected unlawful activity.</p>
            <p>Sections relating to intellectual property, disclaimers, limitations of liability, indemnification, dispute resolution, governing law, jurisdiction and venue, and any other provisions that by their nature should survive termination shall survive termination of these Terms.</p>
          </section>

          <section id="international">
            <H2>18. International use and export compliance</H2>
            <p>The Service is operated from the United States. Users may not access or use the Service in violation of U.S. export-control laws, sanctions laws, or other applicable laws and regulations. By accessing or using the Service, users understand and consent to the transfer, processing, storage, and use of information in the United States and other jurisdictions where Shared Leash or its service providers operate. Users are responsible for compliance with applicable local laws in their jurisdiction.</p>
          </section>

          <section id="changes">
            <H2>19. Changes to these terms</H2>
            <p>Shared Leash may modify or update these Terms at any time. Updated versions will be posted on the Shared Leash website with a revised “Last Updated” date. Continued use of the Service following the effective date of updated Terms constitutes acceptance of the revised Terms. Where required by applicable law, Shared Leash may provide additional notice regarding material changes.</p>
          </section>

          <section id="miscellaneous">
            <H2>20. Miscellaneous</H2>
            <p>These Terms constitute the entire agreement between the parties relating to the Service and supersede prior or contemporaneous agreements relating to the same subject matter.</p>
            <p>If any provision of these Terms is determined to be unlawful, invalid, or unenforceable, the remaining provisions shall remain in full force and effect.</p>
            <p>Users consent to receiving electronic communications, notices, disclosures, agreements, and records from Shared Leash electronically.</p>
            <p>Shared Leash shall not be liable for delays or failures resulting from causes beyond its reasonable control, including outages, internet failures, third-party provider failures, cyberattacks, labor disputes, governmental actions, natural disasters, or force majeure events.</p>
            <p>Shared Leash reserves all rights not expressly granted under these Terms. Failure to enforce any provision of these Terms shall not constitute a waiver.</p>
            <p>Users may not assign or transfer rights or obligations under these Terms without prior written consent from Shared Leash.</p>
            <p>Shared Leash may assign these Terms in connection with a merger, acquisition, financing transaction, reorganization, bankruptcy, or sale of assets.</p>
          </section>

          <section id="contact">
            <H2>21. Contact information</H2>
            <div className="bg-white border border-amber-100 rounded-2xl px-6 py-5 mt-4 text-sm text-amber-800 leading-loose">
              <strong className="block text-amber-950 text-base mb-1">Shared Leash</strong>
              JJK-RAL Partners, LLC, an Ohio limited liability company, d/b/a Shared Leash<br />
              Email: <a href="mailto:contact@sharedleash.com" className="text-amber-700 hover:underline">contact@sharedleash.com</a><br />
              Website: <a href="https://sharedleash.com" className="text-amber-700 hover:underline">sharedleash.com</a>
            </div>
          </section>
        </div>

        <div className="border-t border-amber-100 mt-16 pt-6 text-center text-xs text-amber-700/70 leading-relaxed">
          These terms were last updated May 22, 2026 · Shared Leash · All rights reserved
        </div>
      </main>
    </div>
  );
}
