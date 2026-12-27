import type { ReactNode } from "react";

type LegalPageProps = {
  title: string;
  updated?: string;
  intro: string;
  children: ReactNode;
};

export default function LegalPage({
  title,
  updated = "December 27, 2026",
  intro,
  children,
}: LegalPageProps) {
  return (
    <main className="nb-legal-page">
      <article className="nb-legal-card">
        <p className="nb-legal-eyebrow">NEPSE BAZAAR · LEGAL INFORMATION</p>
        <h1>{title}</h1>
        <p className="nb-legal-updated">Last updated: {updated}</p>
        <p className="nb-legal-intro">{intro}</p>
        <div className="nb-legal-content">{children}</div>
        <p className="nb-legal-note">
          NEPSE Bazaar is an educational virtual-trading project. This page is
          general platform information and is not a substitute for advice from
          a qualified legal professional.
        </p>
      </article>
      <style>{`
        .nb-legal-page {
          --nb-green: var(--primary, var(--color-primary, #16834a));
          --nb-text: var(--foreground, #17251c);
          --nb-muted: var(--muted-foreground, #66756b);
          --nb-border: var(--border, #e2e9e3);
          color: var(--nb-text);
          width: 100%;
          padding: clamp(20px, 4vw, 44px);
          background: var(--background, #f7faf7);
          box-sizing: border-box;
        }
        .nb-legal-card {
          max-width: 900px;
          margin: 0 auto;
          padding: clamp(22px, 4vw, 42px);
          background: var(--card, #fff);
          border: 1px solid var(--nb-border);
          border-radius: 18px;
          box-shadow: 0 8px 28px rgba(20, 55, 30, .045);
        }
        .nb-legal-eyebrow {
          color: var(--nb-green);
          font-size: 11px;
          font-weight: 700;
          letter-spacing: .12em;
          margin: 0 0 12px;
        }
        .nb-legal-card h1 {
          font-size: clamp(28px, 4vw, 38px);
          line-height: 1.15;
          letter-spacing: -.035em;
          margin: 0;
          font-weight: 750;
        }
        .nb-legal-updated { color: var(--nb-muted); font-size: 13px; margin: 12px 0 24px; }
        .nb-legal-intro { font-size: 16px; line-height: 1.75; padding: 16px 18px; border-left: 3px solid var(--nb-green); background: color-mix(in srgb, var(--nb-green) 6%, transparent); border-radius: 0 10px 10px 0; }
        .nb-legal-content { font-size: 15px; line-height: 1.8; }
        .nb-legal-content h2 { font-size: 19px; margin: 28px 0 8px; letter-spacing: -.015em; }
        .nb-legal-content p { margin: 8px 0 14px; }
        .nb-legal-content ul { padding-left: 22px; margin: 8px 0 16px; }
        .nb-legal-content li { padding-left: 4px; margin: 5px 0; }
        .nb-legal-content a { color: var(--nb-green); text-decoration: underline; text-underline-offset: 3px; }
        .nb-legal-note { color: var(--nb-muted); border-top: 1px solid var(--nb-border); margin: 30px 0 0; padding-top: 18px; font-size: 12px; line-height: 1.7; }
      `}</style>
    </main>
  );
}
