import { Trophy, TrendingUp, Award, FileText, Clock, Shield, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';

interface DepartmentCompliance {
  departmentName: string;
  complianceScore: number;
  totalTenders: number;
  compliantTenders: number;
  onTimeRate: number;
  policyAdherence: number;
  riskMitigation: number;
  rank: number;
}

interface ComplianceLeaderboardProps {
  data: DepartmentCompliance[];
}

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (index: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: index * 0.05,
      duration: 0.4,
      ease: 'easeOut' as const,
    },
  }),
};

const metricPalette = {
  tenders: {
    card: 'bg-white border border-gray-200',
    iconBg: 'bg-gray-600',
    iconColor: 'text-white',
    titleColor: 'text-gray-600',
    valueColor: 'text-gray-900',
    icon: FileText,
  },
  onTime: {
    card: 'bg-white border border-gray-200',
    iconBg: 'bg-gray-600',
    iconColor: 'text-white',
    titleColor: 'text-gray-600',
    valueColor: 'text-gray-900',
    icon: Clock,
  },
  policy: {
    card: 'bg-white border border-gray-200',
    iconBg: 'bg-gray-600',
    iconColor: 'text-white',
    titleColor: 'text-gray-600',
    valueColor: 'text-gray-900',
    icon: Shield,
  },
  risk: {
    card: 'bg-white border border-gray-200',
    iconBg: 'bg-gray-600',
    iconColor: 'text-white',
    titleColor: 'text-gray-600',
    valueColor: 'text-gray-900',
    icon: AlertTriangle,
  },
};


export function ComplianceLeaderboard({ data }: ComplianceLeaderboardProps) {
  const sortedData = [...data].sort((a, b) => a.rank - b.rank);

  const getRankBadge = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="w-3 h-3 text-yellow-500" />;
      case 2:
        return <Award className="w-3 h-3 text-gray-400" />;
      case 3:
        return <Award className="w-3 h-3 text-orange-600" />;
      default:
        return null;
    }
  };

  const getScoreColor = () => {
    return 'text-gray-900 bg-green-100 border-green-200';
  };

  return (
    <div className="relative rounded-2xl border border-gray-200 bg-white shadow-md overflow-hidden">

      <div className="relative px-4 py-2 border-b border-gray-200 flex items-center justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gray-500">
            Live Compliance Pulse
          </p>
          <h3 className="text-sm font-bold text-gray-900">
            Department Compliance Leaderboard
          </h3>
        </div>
        <div className="flex items-center gap-2 text-[10px] text-gray-600">
          <div className="flex items-center gap-1">
            <TrendingUp className="w-3 h-3 text-gray-500" />
            Updated moments ago
          </div>
          <span className="px-2 py-0.5 rounded-full bg-gray-100 border border-gray-200 text-gray-800 font-semibold text-[10px]">
            {data.length} departments
          </span>
        </div>
      </div>

      <div className="relative divide-y divide-gray-200">
        {sortedData.map((dept, index) => (
          <motion.div
            key={dept.departmentName}
            className={`group relative px-4 py-2 transition-all duration-300 ${dept.rank <= 3 ? 'bg-gradient-to-r from-blue-50 via-indigo-50 to-transparent' : 'bg-white'} hover:shadow-sm`}
            custom={index}
            initial="hidden"
            animate="visible"
            variants={cardVariants}
          >

            <div className="relative flex items-start gap-3">
              <div className="flex-shrink-0 w-10 h-10 rounded-xl border border-gray-200 bg-white shadow-sm flex flex-col items-center justify-center text-gray-700 font-bold">
                {dept.rank <= 3 ? (
                  <div className="flex items-center gap-0.5 text-xs">
                    {getRankBadge(dept.rank)}
                    <span>#{dept.rank}</span>
                  </div>
                ) : (
                  <span className="text-xs font-semibold text-gray-500">
                    #{dept.rank}
                  </span>
                )}
                <span className="text-[8px] tracking-wide text-gray-400">
                  Rank
                </span>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.2em] text-gray-400">
                      Division
                    </p>
                    <h4 className="text-sm font-semibold text-gray-900">
                      {dept.departmentName}
                    </h4>
                  </div>
                  <div className={`px-2 py-1 text-sm font-black rounded-xl shadow-inner border ${getScoreColor()}`}>
                    {dept.complianceScore.toFixed(0)}
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2 mb-3">
                  {[
                    {
                      key: 'tenders' as const,
                      label: 'Tenders',
                      value: `${dept.compliantTenders}/${dept.totalTenders}`,
                    },
                    {
                      key: 'onTime' as const,
                      label: 'On-Time',
                      value: `${dept.onTimeRate.toFixed(0)}%`,
                    },
                    {
                      key: 'policy' as const,
                      label: 'Policy',
                      value: `${dept.policyAdherence.toFixed(0)}%`,
                    },
                    {
                      key: 'risk' as const,
                      label: 'Risk',
                      value: `${dept.riskMitigation.toFixed(0)}%`,
                    },
                  ].map((metric) => {
                    const theme = metricPalette[metric.key];
                    const Icon = theme.icon;
                    return (
                      <div
                        key={metric.key}
                        className={`rounded-xl p-2 transition-all duration-300 hover:-translate-y-0.5 ${theme.card}`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <p className={`text-[9px] font-semibold uppercase tracking-[0.35em] ${theme.titleColor}`}>
                              {metric.label}
                            </p>
                            <p className={`mt-1 text-sm font-semibold leading-tight ${theme.valueColor}`}>
                              {metric.value}
                            </p>
                          </div>
                          <div className="flex-shrink-0">
                          <div className={`w-7 h-7 rounded-lg ${theme.iconBg} flex items-center justify-center`}>
                            <Icon className={`w-3.5 h-3.5 ${theme.iconColor}`} />
                          </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[10px] text-gray-500">
                    <span>Compliance trajectory</span>
                    <span className="font-semibold text-gray-700">
                      {dept.complianceScore.toFixed(0)}%
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-gray-200 border border-gray-300 overflow-hidden relative">
                    <div
                      className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-blue-500 via-blue-600 to-blue-500"
                      style={{ width: `${dept.complianceScore}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {sortedData.length === 0 && (
        <div className="p-8 text-center">
          <p className="text-sm text-gray-500">No compliance data available</p>
        </div>
      )}
    </div>
  );
}
