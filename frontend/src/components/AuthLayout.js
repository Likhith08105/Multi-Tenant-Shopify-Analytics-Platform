import React from 'react';
import { Logo } from './AppShell';

/** Static, clearly-labelled sample of the product — gives the auth screen real context without any 3D. */
const ProductPreview = () => (
  <div className="w-full max-w-[420px] rounded-xl bg-white p-5 text-slate-900 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.55)] ring-1 ring-black/5">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-xs text-slate-500">Revenue · last 30 days</p>
        <p className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">$48,260.00</p>
      </div>
      <span className="rounded-full bg-primary-50 px-2 py-0.5 text-xs font-medium text-primary-700 tabular-nums">↗ 12.4%</span>
    </div>
    <svg viewBox="0 0 240 70" className="mt-3 h-16 w-full" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="pv" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b7d54" stopOpacity="0.28" />
          <stop offset="1" stopColor="#0b7d54" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M0 52 L20 46 L40 50 L60 38 L80 42 L100 30 L120 34 L140 24 L160 29 L180 18 L200 22 L220 10 L240 14 V70 H0Z" fill="url(#pv)" />
      <path d="M0 52 L20 46 L40 50 L60 38 L80 42 L100 30 L120 34 L140 24 L160 29 L180 18 L200 22 L220 10 L240 14" fill="none" stroke="#0b7d54" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
    <div className="mt-3 grid grid-cols-3 gap-3 border-t border-slate-100 pt-3">
      {[['Orders', '1,284'], ['Customers', '902'], ['AOV', '$37.58']].map(([k, v]) => (
        <div key={k}><p className="text-[11px] text-slate-500">{k}</p><p className="text-sm font-semibold tabular-nums">{v}</p></div>
      ))}
    </div>
    <p className="mt-3 text-[10px] uppercase tracking-wider text-slate-400">Sample data</p>
  </div>
);

const AuthLayout = ({ title, subtitle, children, footer }) => (
  <div className="flex min-h-screen items-center justify-center bg-stone-200/70 bg-[radial-gradient(#d6d3d1_1px,transparent_1px)] [background-size:22px_22px] px-4 py-3 sm:px-8 sm:py-4">
    <div className="grid w-full max-w-6xl overflow-hidden rounded-3xl bg-white shadow-[0_40px_80px_-30px_rgba(28,25,23,0.35)] ring-1 ring-stone-900/5 lg:min-h-[600px] lg:grid-cols-[1.1fr_1fr]">
      {/* Brand / preview panel */}
      <section className="relative hidden flex-col gap-8 overflow-hidden bg-primary-900 px-12 py-8 text-white lg:flex">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary-700/40 blur-3xl" />
        <Logo dark />
        <div className="relative mt-4">
          <h2 className="font-display text-[44px] leading-[1.05] tracking-tight">
            Every store.<br />One clear picture.
          </h2>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-primary-100/80">
            Revenue, orders and customers from all your Shopify stores — kept separate per workspace, read in one place.
          </p>
        </div>
        <div className="relative mt-auto"><ProductPreview /></div>
      </section>

      {/* Form panel */}
      <section className="flex flex-col justify-center px-6 py-8 sm:px-14 sm:py-7">
        <div className="mx-auto w-full max-w-sm animate-fade-up">
          <div className="mb-6 lg:hidden"><Logo /></div>
          <h1 className="font-display text-4xl tracking-tight text-slate-900">{title}</h1>
          <p className="mt-2 text-sm text-slate-500">{subtitle}</p>
          <div className="mt-6">{children}</div>
          <div className="mt-4 text-center text-sm text-slate-500">{footer}</div>
        </div>
      </section>
    </div>
  </div>
);

export default AuthLayout;
