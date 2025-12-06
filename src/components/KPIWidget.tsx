import { LucideIcon } from 'lucide-react';

interface KPIWidgetProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  onClick?: () => void;
}

export function KPIWidget({ title, value, subtitle, icon: Icon, trend, onClick }: KPIWidgetProps) {
  // Neutral gray theme for all KPI cards
  const theme = {
    card: 'bg-white border border-gray-200 shadow-[0_18px_40px_rgba(15,23,42,0.08)]',
    accent: 'from-slate-300 via-slate-200 to-slate-400',
    iconBg: 'from-slate-500 to-slate-700',
    iconColor: 'text-white',
    titleColor: 'text-slate-600',
    valueColor: 'text-slate-900',
    subtitleColor: 'text-slate-600',
    trendBadge: 'bg-slate-100 text-slate-700 border border-slate-200',
    trendText: 'text-slate-600',
  };

  return (
    <div
      className={`
        relative overflow-hidden rounded-2xl p-4 transition-all duration-300
        ${theme.card}
        ${onClick ? 'cursor-pointer hover:-translate-y-1 hover:shadow-2xl' : 'hover:shadow-xl'}
      `}
      onClick={onClick}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className={`text-[9px] font-semibold uppercase tracking-[0.3em] ${theme.titleColor} mb-1`}>
            {title}
          </p>
          <p className={`text-2xl font-bold leading-tight ${theme.valueColor} mb-0.5`}>
            {value}
          </p>
          {subtitle && (
            <p className={`text-[10px] font-medium ${theme.subtitleColor}`}>{subtitle}</p>
          )}
        </div>

        <div className="flex-shrink-0 ml-4">
          <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${theme.iconBg} flex items-center justify-center shadow-inner`}>
            <Icon className={`w-5 h-5 ${theme.iconColor}`} />
          </div>
        </div>
      </div>

      {trend && (
        <div className="mt-3 flex items-center gap-2">
          <span className={`px-3 py-1.5 rounded-full text-[10px] font-semibold border ${theme.trendBadge}`}>
            {trend.isPositive ? '↑' : '↓'} {trend.value}
          </span>
          <span className={`text-[10px] font-medium ${theme.trendText}`}>vs last week</span>
        </div>
      )}
    </div>
  );
}
