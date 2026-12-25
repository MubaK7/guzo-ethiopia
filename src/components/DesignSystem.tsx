import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Info,
  XCircle,
  Bus,
  ChevronRight,
} from 'lucide-react';
import { BusCompany } from '../types';

export const BrandLogo: React.FC<{
  dark?: boolean;
  compact?: boolean;
  lang?: 'en' | 'am';
}> = ({ dark = false, compact = false, lang = 'en' }) => (
  <div className="flex items-center gap-2.5 select-none">
    <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#006B3C] to-[#004D2C] shadow-sm ring-1 ring-[#F5C242]/40">
      <svg viewBox="0 0 36 36" className="h-6 w-6" fill="none" aria-hidden="true">
        <path
          d="M6 18C6 11.3726 11.3726 6 18 6C24.6274 6 30 11.3726 30 18"
          stroke="#F5C242"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M9 22.5H27M11 26.5H25"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M12 18L18 11L24 18"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-[#F5C242] ring-2 ring-white" />
    </div>
    <div className="leading-none">
      <div className="flex items-baseline gap-1.5">
        <span
          className={`text-lg font-extrabold tracking-tight ${
            dark ? 'text-white' : 'text-[#182822]'
          }`}
        >
          {lang === 'am' ? 'ጉዞ' : 'GUZO'}
        </span>
        <span className="text-xs font-bold text-[#F5C242] bg-[#004D2C] px-1.5 py-0.5 rounded">
          {lang === 'am' ? 'GUZO' : 'ጉዞ'}
        </span>
      </div>
      {!compact && (
        <p
          className={`text-[11px] font-medium mt-0.5 ${
            dark ? 'text-emerald-100/80' : 'text-[#66736D]'
          }`}
        >
          {lang === 'am' ? 'የኢትዮጵያ ከተማ አቋራጭ ጉዞ' : 'Ethiopian Intercity Travel'}
        </p>
      )}
    </div>
  </div>
);

export const CompanyLogoBadge: React.FC<{
  company: BusCompany;
  size?: 'sm' | 'md' | 'lg';
}> = ({ company, size = 'md' }) => {
  const dims =
    size === 'sm'
      ? 'h-9 w-9 text-xs rounded-lg'
      : size === 'lg'
      ? 'h-14 w-14 text-base rounded-2xl'
      : 'h-11 w-11 text-sm rounded-xl';

  return (
    <div
      className={`${dims} flex shrink-0 items-center justify-center font-extrabold tracking-wider text-white shadow-sm ring-2 ring-white relative overflow-hidden`}
      style={{
        background: `linear-gradient(135deg, ${company.accentColor}, #003820)`,
      }}
      title={company.name}
    >
      <span>{company.code}</span>
      <span
        className="absolute bottom-0 inset-x-0 h-1"
        style={{ backgroundColor: company.secondaryColor }}
      />
    </div>
  );
};

export type ButtonVariant = 'primary' | 'secondary' | 'gold' | 'outline' | 'danger' | 'ghost';

export const Button: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: ButtonVariant;
    size?: 'sm' | 'md' | 'lg';
  }
> = ({ variant = 'primary', size = 'md', className = '', children, ...props }) => {
  const base =
    'inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-[#006B3C]/40 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer';
  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2.5 text-sm',
    lg: 'px-6 py-3.5 text-base',
  };
  const variants: Record<ButtonVariant, string> = {
    primary: 'bg-[#006B3C] text-white hover:bg-[#004D2C] shadow-sm active:scale-[0.99]',
    secondary: 'bg-[#E8F3ED] text-[#004D2C] hover:bg-[#D5EADf]',
    gold: 'bg-[#F5C242] text-[#182822] hover:bg-[#eab328] shadow-sm font-bold',
    outline:
      'bg-white text-[#182822] border border-[#D4DDD8] hover:border-[#006B3C] hover:text-[#006B3C]',
    danger: 'bg-[#D62828] text-white hover:bg-[#b51f1f] shadow-sm',
    ghost: 'bg-transparent text-[#66736D] hover:bg-[#EDF1EE] hover:text-[#182822]',
  };
  return (
    <button
      className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export const Card: React.FC<{
  children: React.ReactNode;
  className?: string;
  padded?: boolean;
}> = ({ children, className = '', padded = true }) => (
  <div
    className={`bg-white rounded-2xl border border-[#E2E8E4] shadow-[0_2px_12px_rgba(0,77,44,0.04)] ${
      padded ? 'p-5 sm:p-6' : ''
    } ${className}`}
  >
    {children}
  </div>
);

export const StatusBadge: React.FC<{
  status: string;
  tone?: 'green' | 'gold' | 'red' | 'gray' | 'blue';
}> = ({ status, tone }) => {
  const resolvedTone =
    tone ||
    (/approved|confirmed|paid|active|completed|boarded|resolved/i.test(status)
      ? 'green'
      : /pending|hold|processing|standby|requested/i.test(status)
      ? 'gold'
      : /rejected|suspended|failed|cancelled|expired|maintenance|escalated/i.test(status)
      ? 'red'
      : /online/i.test(status)
      ? 'blue'
      : 'gray');

  const styles = {
    green: 'bg-[#E6F4ED] text-[#004D2C] border-[#B7DFCA]',
    gold: 'bg-[#FEF7E0] text-[#8A6100] border-[#F5C242]/60',
    red: 'bg-[#FDECEC] text-[#A81C1C] border-[#F5B7B7]',
    blue: 'bg-[#EBF4FA] text-[#0B4F6C] border-[#B9D8EC]',
    gray: 'bg-[#EEF2F0] text-[#4E5C55] border-[#D4DDD8]',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles[resolvedTone]}`}
    >
      {status}
    </span>
  );
};

export const AlertBanner: React.FC<{
  type: 'info' | 'success' | 'warning' | 'error';
  title?: string;
  message: string;
  action?: React.ReactNode;
}> = ({ type, title, message, action }) => {
  const cfg = {
    info: {
      bg: 'bg-[#EDF6F1] border-[#B7DFCA] text-[#004D2C]',
      icon: <Info className="h-5 w-5 text-[#006B3C] shrink-0" />,
    },
    success: {
      bg: 'bg-[#E6F4ED] border-[#9CD4B5] text-[#004D2C]',
      icon: <CheckCircle2 className="h-5 w-5 text-[#006B3C] shrink-0" />,
    },
    warning: {
      bg: 'bg-[#FEF7E0] border-[#F5C242] text-[#7A5400]',
      icon: <AlertCircle className="h-5 w-5 text-[#C89412] shrink-0" />,
    },
    error: {
      bg: 'bg-[#FDECEC] border-[#F2B8B8] text-[#9B1C1C]',
      icon: <XCircle className="h-5 w-5 text-[#D62828] shrink-0" />,
    },
  }[type];

  return (
    <div className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5 ${cfg.bg}`}>
      <div className="flex items-start gap-3">
        {cfg.icon}
        <div className="text-sm">
          {title && <p className="font-bold">{title}</p>}
          <p className="opacity-95">{message}</p>
        </div>
      </div>
      {action}
    </div>
  );
};

export const KpiCard: React.FC<{
  label: string;
  value: string;
  sub?: string;
  icon: React.ReactNode;
  accent?: 'green' | 'gold' | 'red';
}> = ({ label, value, sub, icon, accent = 'green' }) => {
  const iconBg =
    accent === 'gold'
      ? 'bg-[#FEF7E0] text-[#9A6E00]'
      : accent === 'red'
      ? 'bg-[#FDECEC] text-[#D62828]'
      : 'bg-[#E6F4ED] text-[#006B3C]';

  return (
    <Card className="hover:border-[#B7DFCA] transition-colors">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#66736D]">
            {label}
          </p>
          <p className="mt-2 text-2xl font-extrabold text-[#182822] tracking-tight">
            {value}
          </p>
          {sub && <p className="mt-1 text-xs font-medium text-[#66736D]">{sub}</p>}
        </div>
        <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
          {icon}
        </div>
      </div>
    </Card>
  );
};

export const MiniBarChart: React.FC<{
  title: string;
  subtitle?: string;
  data: { label: string; value: number; secondary?: number }[];
  unit?: string;
}> = ({ title, subtitle, data, unit = '' }) => {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-bold text-[#182822]">{title}</h3>
          {subtitle && <p className="text-xs text-[#66736D]">{subtitle}</p>}
        </div>
      </div>
      <div className="flex items-end gap-2 sm:gap-3 h-44 pt-4">
        {data.map((d) => {
          const pct = Math.max(8, Math.round((d.value / max) * 100));
          return (
            <div key={d.label} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group">
              <span className="text-[10px] font-bold text-[#004D2C] opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                {d.value.toLocaleString()} {unit}
              </span>
              <div className="w-full max-w-[38px] bg-[#EDF2EF] rounded-t-lg h-full flex items-end overflow-hidden">
                <div
                  className="w-full bg-gradient-to-t from-[#004D2C] to-[#006B3C] rounded-t-lg transition-all duration-500 group-hover:from-[#006B3C] group-hover:to-[#F5C242]"
                  style={{ height: `${pct}%` }}
                />
              </div>
              <span className="text-[11px] font-semibold text-[#66736D] truncate max-w-full">
                {d.label}
              </span>
            </div>
          );
        })}
      </div>
    </Card>
  );
};

export const BookingStepper: React.FC<{
  step: 1 | 2 | 3 | 4 | 5 | 6;
  lang: 'en' | 'am';
}> = ({ step, lang }) => {
  const steps =
    lang === 'am'
      ? ['ጉዞ ምረጥ', 'መቀመጫ ምረጥ', 'የተሳፋሪ መረጃ', 'ክለሳ', 'ክፍያ', 'ማረጋገጫ']
      : ['Journey', 'Seats', 'Passengers', 'Review', 'Payment', 'Confirmation'];

  return (
    <div className="bg-white border-b border-[#E0E6E2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between overflow-x-auto gap-2">
        {steps.map((label, idx) => {
          const num = idx + 1;
          const active = num === step;
          const done = num < step;
          return (
            <React.Fragment key={label}>
              <div className="flex items-center gap-2 shrink-0">
                <span
                  className={`h-6 w-6 rounded-full text-[11px] font-bold flex items-center justify-center transition-all ${
                    active
                      ? 'bg-[#006B3C] text-white ring-4 ring-[#006B3C]/15'
                      : done
                      ? 'bg-[#F5C242] text-[#14211C]'
                      : 'bg-[#EDF2EF] text-[#5C6B64]'
                  }`}
                >
                  {num}
                </span>
                <span
                  className={`text-xs font-semibold ${
                    active
                      ? 'text-[#004D2C] font-bold'
                      : done
                      ? 'text-[#14211C]'
                      : 'text-[#5C6B64]'
                  }`}
                >
                  {label}
                </span>
              </div>
              {idx < steps.length - 1 && (
                <ChevronRight className="h-3.5 w-3.5 text-[#C1CCC6] shrink-0" />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

export const EmptyState: React.FC<{
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ title, description, action }) => (
  <Card className="text-center py-12 px-6">
    <div className="mx-auto h-14 w-14 rounded-2xl bg-[#E6F4ED] text-[#006B3C] flex items-center justify-center mb-4">
      <Bus className="h-7 w-7" />
    </div>
    <h3 className="text-lg font-bold text-[#182822]">{title}</h3>
    <p className="mt-1.5 text-sm text-[#66736D] max-w-md mx-auto">{description}</p>
    {action && <div className="mt-5 flex justify-center">{action}</div>}
  </Card>
);
