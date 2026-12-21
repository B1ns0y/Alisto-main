import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

const TOC_ITEMS = [
  { href: "#information-we-collect", label: "1. Information We Collect" },
  { href: "#how-we-use", label: "2. How We Use Your Information" },
  { href: "#local-storage", label: "3. Browser Storage & Cookies" },
  { href: "#storage-and-security", label: "4. Data Storage & Security" },
  { href: "#third-party-services", label: "5. Service Providers & Infrastructure" },
  { href: "#your-rights", label: "6. Your Rights & Control Over Your Data" },
  { href: "#data-retention", label: "7. Data Retention" },
  { href: "#childrens-privacy", label: "8. Children's Privacy" },
  { href: "#changes", label: "9. Changes to This Privacy Policy" },
] as const;

const Privacy: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const isLoggedIn =
    isAuthenticated ||
    (typeof window !== "undefined" && Boolean(localStorage.getItem("access_token")));

  return (
    <div className="min-h-dvh bg-[#F6F9FC] text-[#252b42] flex flex-col font-sans">
      {/* Navbar */}
      <header className="w-full bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <nav
          aria-label="Primary"
          className="w-full max-w-6xl mx-auto flex justify-between items-center py-4 sm:py-5 px-4 sm:px-6 md:px-8 animate-fade-in"
        >
          <Link
            to="/"
            className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] focus-visible:ring-offset-2"
          >
            <img src="/logomark.png" alt="AListō" className="w-24 sm:w-28 h-auto" />
          </Link>

          <div className="hidden md:flex items-center space-x-8 text-sm">
            <Link
              to="/"
              className="text-slate-600 hover:text-[#007AFF] font-medium transition-colors"
            >
              Home
            </Link>
            <Link
              to="/terms"
              className="text-slate-600 hover:text-[#007AFF] font-medium transition-colors"
            >
              Terms of Service
            </Link>
            <Link to="/privacy" className="text-[#007AFF] font-semibold">
              Privacy Policy
            </Link>
          </div>

          {isLoggedIn ? (
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 text-sm font-medium bg-white border border-slate-200 rounded-xl shadow-sm hover:bg-slate-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] focus-visible:ring-offset-2"
            >
              <ArrowLeft size={15} aria-hidden="true" />
              <span>Dashboard</span>
            </Link>
          ) : (
            <Link
              to="/register"
              className="px-4 py-2 text-sm font-medium bg-white border border-slate-200 rounded-xl shadow-sm hover:bg-slate-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] focus-visible:ring-offset-2"
            >
              Sign up
            </Link>
          )}
        </nav>

        {/* Mobile Nav Strip */}
        <nav
          aria-label="Legal navigation"
          className="md:hidden w-full border-t border-slate-200/80 bg-slate-50/70 px-4 py-2 flex items-center gap-4 overflow-x-auto text-sm"
        >
          <Link
            to="/"
            className="whitespace-nowrap shrink-0 text-slate-600 hover:text-[#007AFF] font-medium"
          >
            Home
          </Link>
          <Link
            to="/terms"
            className="whitespace-nowrap shrink-0 text-slate-600 hover:text-[#007AFF] font-medium"
          >
            Terms of Service
          </Link>
          <Link
            to="/privacy"
            className="whitespace-nowrap shrink-0 text-[#007AFF] font-semibold"
          >
            Privacy Policy
          </Link>
        </nav>
      </header>

      {/* Content Container */}
      <div className="flex-1 w-full max-w-6xl mx-auto flex flex-col md:flex-row px-4 sm:px-6 md:px-8 py-8 md:py-12 gap-8 animate-fade-in">
        {/* Table of Contents */}
        <aside className="md:w-64 shrink-0 md:sticky md:top-6 md:self-start bg-white md:bg-transparent border border-slate-200/80 md:border-none p-4 sm:p-5 md:p-0 rounded-2xl">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
            Table of Contents
          </h2>
          <ul className="space-y-2 text-sm text-slate-600">
            {TOC_ITEMS.map(({ href, label }) => (
              <li key={href}>
                <a
                  href={href}
                  className="hover:text-[#007AFF] transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF]"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </aside>

        {/* Privacy Content */}
        <main className="flex-1 min-w-0 bg-white border border-slate-200/80 rounded-2xl shadow-sm p-6 sm:p-8 md:p-10 space-y-8">
          <div className="border-b border-slate-200/80 pb-6">
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-[#007AFF]/10 text-[#007AFF]">
              Legal
            </span>
            <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#252b42]">
              Privacy Policy
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Effective Date: December 21, 2026
            </p>
            <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
              Your privacy matters to us. This Privacy Policy explains what
              information AListō collects, how we use and safeguard it, and the
              choices you have when using our personal task management app.
            </p>
          </div>

          <section id="information-we-collect" className="scroll-mt-6 space-y-4">
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#252b42]">
              1. Information We Collect
            </h2>
            <div className="space-y-3 text-sm sm:text-base text-slate-600 leading-relaxed">
              <div>
                <h3 className="font-semibold text-[#252b42]">
                  1.1 Account Information
                </h3>
                <p className="mt-1">
                  When you register, we collect your full name, username, email
                  address, and password. Passwords are stored using one-way
                  cryptographic hashing and are never stored in plain text.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-[#252b42]">
                  1.2 Profile Information
                </h3>
                <p className="mt-1">
                  If you choose to upload a profile picture, we store that image to
                  display in your account sidebar and settings.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-[#252b42]">
                  1.3 Tasks &amp; Projects
                </h3>
                <p className="mt-1">
                  We store the content you create in AListō, including task titles,
                  descriptions/notes, due dates and times, completion status,
                  importance flags, and custom projects (names, descriptions, colors,
                  and list/board layouts).
                </p>
              </div>
            </div>
          </section>

          <section id="how-we-use" className="scroll-mt-6 space-y-2.5">
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#252b42]">
              2. How We Use Your Information
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              We use the information we collect to:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-base text-slate-600 leading-relaxed">
              <li>
                Operate and maintain your AListō account, tasks, and projects across
                sessions and devices.
              </li>
              <li>
                Authenticate your account and send transactional emails you request
                (such as password reset links).
              </li>
              <li>Remember your display and navigation preferences.</li>
              <li>
                Maintain security, prevent unauthorized access, and troubleshoot
                technical issues.
              </li>
            </ul>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              We do <strong>not</strong> sell your personal data or share it with
              third-party advertisers.
            </p>
          </section>

          <section id="local-storage" className="scroll-mt-6 space-y-2.5">
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#252b42]">
              3. Browser Storage &amp; Cookies
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              AListō uses browser <code className="px-1.5 py-0.5 rounded bg-slate-100 text-xs font-mono text-[#252b42]">localStorage</code>{" "}
              to keep you signed in (authentication tokens), optionally remember your
              username when you select &ldquo;Remember me,&rdquo; and save interface
              preferences (such as your active view, sidebar state, and task count
              visibility). We do not use third-party advertising or cross-site
              tracking cookies.
            </p>
          </section>

          <section id="storage-and-security" className="scroll-mt-6 space-y-2.5">
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#252b42]">
              4. Data Storage &amp; Security
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              We apply standard technical safeguards to protect your data:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-base text-slate-600 leading-relaxed">
              <li>
                Passwords are protected with industry-standard cryptographic hashing.
              </li>
              <li>
                Authenticated requests use JSON Web Tokens (JWT) and connections are
                encrypted in transit over HTTPS/TLS in production.
              </li>
            </ul>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              No online service can guarantee absolute security, so we encourage you
              to use a strong, unique password and keep your credentials private.
            </p>
          </section>

          <section id="third-party-services" className="scroll-mt-6 space-y-2.5">
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#252b42]">
              5. Service Providers &amp; Infrastructure
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              AListō relies on limited infrastructure providers to run the app:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-base text-slate-600 leading-relaxed">
              <li>
                Cloud hosting and managed database infrastructure to serve the
                application and store your tasks, projects, and account records.
              </li>
              <li>
                An email delivery provider used strictly to send transactional emails
                you request, such as password reset links.
              </li>
            </ul>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              These providers only process data as needed to deliver those underlying
              services and are governed by their own security and privacy terms.
            </p>
          </section>

          <section id="your-rights" className="scroll-mt-6 space-y-2.5">
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#252b42]">
              6. Your Rights &amp; Control Over Your Data
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              You remain in control of your information and can:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-base text-slate-600 leading-relaxed">
              <li>
                Create, edit, complete, or delete your tasks and projects at any time
                from the Dashboard.
              </li>
              <li>
                Update your username, password, profile photo, and display preferences
                in Settings.
              </li>
              <li>
                Request access to or permanent deletion of your account data.
              </li>
            </ul>
          </section>

          <section id="data-retention" className="scroll-mt-6 space-y-2.5">
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#252b42]">
              7. Data Retention
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              We retain your account, task, and project data for as long as your
              account remains active. When you delete a task or project, it is removed
              from our active database. When an account is deleted, its associated
              tasks and projects are permanently removed through cascading deletion.
            </p>
          </section>

          <section id="childrens-privacy" className="scroll-mt-6 space-y-2.5">
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#252b42]">
              8. Children&apos;s Privacy
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              AListō is not intended for children under the age of 13, and we do not
              knowingly collect personal information from children under 13.
            </p>
          </section>

          <section id="changes" className="scroll-mt-6 space-y-2.5">
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#252b42]">
              9. Changes to This Privacy Policy
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              We may update this Privacy Policy from time to time. Any updates will be
              posted on this page with an updated effective date. For additional rules
              covering your use of AListō, please review our{" "}
              <Link
                to="/terms"
                className="font-medium text-[#007AFF] hover:underline"
              >
                Terms of Service
              </Link>
              .
            </p>
          </section>
        </main>
      </div>

      {/* Footer */}
      <footer className="w-full max-w-6xl mx-auto px-4 sm:px-6 md:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm text-slate-500">
        <p>&copy; {new Date().getFullYear()} AListō</p>
        <div className="flex items-center gap-6">
          <Link to="/" className="hover:text-[#007AFF] transition-colors">
            Home
          </Link>
          <Link to="/terms" className="hover:text-[#007AFF] transition-colors">
            Terms of Service
          </Link>
        </div>
      </footer>
    </div>
  );
};

export default Privacy;
