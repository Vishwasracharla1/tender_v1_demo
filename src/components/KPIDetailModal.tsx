import { X, LucideIcon } from 'lucide-react';

interface KPIDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  icon: LucideIcon;
  mainValue: string | number;
  details: {
    label: string;
    value: string | number;
    description?: string;
  }[];
}

export function KPIDetailModal({
  isOpen,
  onClose,
  title,
  icon: Icon,
  mainValue,
  details,
}: KPIDetailModalProps) {
  if (!isOpen) return null;

  // Neutral gray theme for all modals
  const theme = {
    container: 'from-white via-slate-50 to-slate-100',
    iconWrap: 'from-slate-500 to-slate-700',
    iconColor: 'text-white',
    titleColor: 'text-slate-800',
    valueColor: 'text-slate-900',
    detailBg: 'from-white via-slate-50/90 to-slate-100/80',
    detailTitle: 'text-slate-700',
    detailValue: 'text-slate-900',
    detailText: 'text-slate-500',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-slate-900/20 backdrop-blur"
        onClick={onClose}
      />

      <div
        className={`
          relative rounded-3xl border border-white/40 shadow-[0_35px_100px_rgba(15,23,42,0.25)] max-w-xl w-full mx-4
          max-h-[90vh] overflow-hidden backdrop-blur-xl bg-gradient-to-br ${theme.container}
        `}
      >
        <div className="sticky top-0 bg-white/60 backdrop-blur px-6 py-5 flex items-center justify-between border-b border-white/50">
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${theme.iconWrap} flex items-center justify-center shadow-inner`}>
              <Icon className={`w-6 h-6 ${theme.iconColor}`} />
            </div>
            <div>
              <p className={`text-xs font-semibold tracking-[0.3em] uppercase ${theme.titleColor}`}>
                Insight
              </p>
              <h2 className={`text-xl font-semibold ${theme.titleColor}`}>{title}</h2>
              <p className={`text-3xl font-bold mt-1 ${theme.valueColor}`}>{mainValue}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-white/70 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 overflow-y-auto max-h-[70vh]">
          {details.map((detail, index) => (
            <div
              key={index}
              className={`
                rounded-2xl border border-white/60 p-4 flex items-center justify-between gap-4
                bg-gradient-to-br ${theme.detailBg} shadow-[0_15px_35px_rgba(15,23,42,0.08)]
              `}
            >
              <div className="flex-1">
                <p className={`text-xs font-semibold tracking-wide ${theme.detailTitle}`}>
                  {detail.label}
                </p>
                {detail.description && (
                  <p className={`text-sm font-medium mt-1 ${theme.detailText}`}>
                    {detail.description}
                  </p>
                )}
              </div>
              <span className={`text-xl font-semibold ${theme.detailValue}`}>
                {detail.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
