import React from 'react';

interface TenderIntegrity {
  tenderId: string;
  department: string;
  integrityScore: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  phase: string;
}

interface IntegrityHeatmapProps {
  data: TenderIntegrity[];
}

export function IntegrityHeatmap({ data }: IntegrityHeatmapProps) {
  const getRiskLabel = (riskLevel: string) => {
    switch (riskLevel) {
      case 'low':
        return 'Low Risk';
      case 'medium':
        return 'Medium Risk';
      case 'high':
        return 'High Risk';
      case 'critical':
        return 'Critical Risk';
      default:
        return 'Unknown Risk';
    }
  };

  const departments = [...new Set(data.map(d => d.department))];
  const tenders = [...new Set(data.map(d => d.tenderId))];

  return (
    <div className="bg-white shadow-lg rounded-xl overflow-hidden border border-gray-200">
      <div className="px-4 py-3 bg-gradient-to-r from-indigo-600 to-indigo-800 text-white">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold">Integrity Index Heatmap</h3>
          <span className="text-xs text-gray-300">{data.length} tenders tracked</span>
        </div>
      </div>

      <div className="p-4 bg-gray-50">
        <div className="max-h-96 overflow-y-auto overflow-x-auto">
          <div className="inline-block min-w-full">
            <div className="grid gap-1.5" style={{ gridTemplateColumns: `100px repeat(${tenders.length}, 120px)` }}>
              <div className="text-xs font-semibold text-gray-600 py-2 px-3 bg-gray-200 rounded-t-md sticky top-0 z-10">
                Department
              </div>
              {tenders.map((tender) => (
                <div key={tender} className="text-xs font-semibold text-gray-600 py-2 px-3 bg-gray-200 rounded-t-md text-center sticky top-0 z-10">
                  {tender}
                </div>
              ))}

              {departments.map((dept) => (
                <React.Fragment key={`dept-${dept}`}>
                  <div className="text-xs font-medium text-gray-900 py-2 px-3 bg-gray-100 border-b-2">{dept}</div>
                  {tenders.map((tender) => {
                    const item = data.find(d => d.department === dept && d.tenderId === tender);
                    if (!item) {
                      return (
                        <div key={`${dept}-${tender}`} className="bg-gray-50 border border-gray-200 rounded-lg p-2">
                          <span className="text-xs text-gray-400">N/A</span>
                        </div>
                      );
                    }
                    return (
                      <div
                        key={`${dept}-${tender}`}
                        className="bg-white border border-gray-300 rounded-lg p-2.5 transition-transform transform hover:scale-105 hover:shadow-lg flex flex-col items-center justify-center min-h-[80px]"
                      >
                        <span className="text-lg font-bold text-gray-900 mb-1">
                          {item.integrityScore}
                        </span>
                        <span className="text-xs text-gray-700 font-medium">
                          {getRiskLabel(item.riskLevel)}
                        </span>
                      </div>
                    );
                  })}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
