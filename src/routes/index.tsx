import { createBrowserRouter, Navigate, useNavigate } from 'react-router-dom';
import { TenderIntakePage } from '../pages/TenderIntakePage';
import { EvaluationMatrixPage } from '../pages/EvaluationMatrixPage';
import { BenchmarkDashboardPage } from '../pages/BenchmarkDashboardPage';
import { IntegrityAnalyticsPage } from '../pages/IntegrityAnalyticsPage';
import { JustificationComposerPage } from '../pages/JustificationComposerPage';
import { JustificationComposerV1Page } from '../pages/JustificationComposerV1Page';
import { AwardSimulationPage } from '../pages/AwardSimulationPage';
import { LeadershipDashboardPage } from '../pages/LeadershipDashboardPage';
import { AgentMonitoringPage } from '../pages/AgentMonitoringPage';
import { IntegrationManagementPage } from '../pages/IntegrationManagementPage';
import { TenderArticlePage } from '../pages/TenderArticlePage';
import { TenderOverviewPage } from '../pages/TenderOverviewPage';
import { TenderPrebiddingPage } from '../pages/TenderPrebiddingPage';
import { EvaluationMatrixGovTenderPage } from '../pages/EvaluationMatrixGovTenderPage';
import { EvaluationBreakdownPage } from '../pages/EvaluationBreakdownPage';
import { EvaluationRecommendationPage } from '../pages/EvaluationRecommendationPage';
import { CompanyDetailPage } from '../pages/CompanyDetailPage';
import { AdminPanelPage } from '../pages/AdminPanelPage';
import { VendorIntakePage } from '../pages/VendorIntakePage';
import { EvaluationMatrixVendorPage } from '../pages/EvaluationMatrixVendorPage';

// Helper function to create navigation handler
const createNavigateHandler = (navigate: ReturnType<typeof useNavigate>) => {
  return (page: string) => {
    const pathMap: Record<string, string> = {
      'leadership': '/',
      'intake': '/intake',
      'tender-overview': '/tender-overview',
      'tender-prebidding': '/tender-prebidding',
      'tender-article': '/tender-article',
      'vendor-intake': '/vendor-intake',
      'evaluation': '/evaluation',
      'evaluation-breakdown': '/evaluation-breakdown',
      'evaluation-recommendation': '/evaluation-recommendation',
      'evaluation-gov-tender': '/evaluation-gov-tender',
      'evaluation-matrix-vendor': '/evaluation-matrix-vendor',
      'benchmark': '/benchmark',
      'integrity': '/integrity',
      'justification': '/justification',
      'justification-composer-v1': '/justification-composer-v1',
      'award': '/award',
      'monitoring': '/monitoring',
      'integration': '/integration',
      'admin': '/admin',
    };
    const path = pathMap[page] || '/';
    navigate(path);
  };
};

// Wrapper components to handle navigation
const LeadershipDashboardWrapper = () => {
  const navigate = useNavigate();
  const handleNavigate = createNavigateHandler(navigate);
  return <LeadershipDashboardPage onNavigate={handleNavigate} />;
};

const TenderIntakeWrapper = () => {
  const navigate = useNavigate();
  const handleNavigate = createNavigateHandler(navigate);
  return <TenderIntakePage onNavigate={handleNavigate} />;
};

const TenderOverviewWrapper = () => {
  const navigate = useNavigate();
  const handleNavigate = createNavigateHandler(navigate);
  return <TenderOverviewPage onNavigate={handleNavigate} />;
};

const TenderPrebiddingWrapper = () => {
  const navigate = useNavigate();
  const handleNavigate = createNavigateHandler(navigate);
  return <TenderPrebiddingPage onNavigate={handleNavigate} />;
};

const EvaluationMatrixGovTenderWrapper = () => {
  const navigate = useNavigate();
  const handleNavigate = createNavigateHandler(navigate);
  return <EvaluationMatrixGovTenderPage onNavigate={handleNavigate} />;
};

const TenderArticleWrapper = () => {
  const navigate = useNavigate();
  const handleNavigate = createNavigateHandler(navigate);
  return <TenderArticlePage onNavigate={handleNavigate} />;
};

const EvaluationMatrixWrapper = () => {
  const navigate = useNavigate();
  const handleNavigate = createNavigateHandler(navigate);
  return <EvaluationMatrixPage onNavigate={handleNavigate} />;
};

const BenchmarkDashboardWrapper = () => {
  const navigate = useNavigate();
  const handleNavigate = createNavigateHandler(navigate);
  return <BenchmarkDashboardPage onNavigate={handleNavigate} />;
};

const IntegrityAnalyticsWrapper = () => {
  const navigate = useNavigate();
  const handleNavigate = createNavigateHandler(navigate);
  return <IntegrityAnalyticsPage onNavigate={handleNavigate} />;
};

const JustificationComposerWrapper = () => {
  const navigate = useNavigate();
  const handleNavigate = createNavigateHandler(navigate);
  return <JustificationComposerPage onNavigate={handleNavigate} />;
};

const JustificationComposerV1Wrapper = () => {
  const navigate = useNavigate();
  const handleNavigate = createNavigateHandler(navigate);
  return <JustificationComposerV1Page onNavigate={handleNavigate} />;
};

const AwardSimulationWrapper = () => {
  const navigate = useNavigate();
  const handleNavigate = createNavigateHandler(navigate);
  return <AwardSimulationPage onNavigate={handleNavigate} />;
};

const AgentMonitoringWrapper = () => {
  const navigate = useNavigate();
  const handleNavigate = createNavigateHandler(navigate);
  return <AgentMonitoringPage onNavigate={handleNavigate} />;
};

const IntegrationManagementWrapper = () => {
  const navigate = useNavigate();
  const handleNavigate = createNavigateHandler(navigate);
  return <IntegrationManagementPage onNavigate={handleNavigate} />;
};

const EvaluationBreakdownWrapper = () => {
  const navigate = useNavigate();
  const handleNavigate = createNavigateHandler(navigate);
  return <EvaluationBreakdownPage onNavigate={handleNavigate} />;
};

const EvaluationRecommendationWrapper = () => {
  const navigate = useNavigate();
  const handleNavigate = createNavigateHandler(navigate);
  return <EvaluationRecommendationPage onNavigate={handleNavigate} />;
};

const CompanyDetailWrapper = () => {
  const navigate = useNavigate();
  const handleNavigate = createNavigateHandler(navigate);
  return <CompanyDetailPage onNavigate={handleNavigate} />;
};

const AdminPanelWrapper = () => {
  const navigate = useNavigate();
  const handleNavigate = createNavigateHandler(navigate);
  return <AdminPanelPage onNavigate={handleNavigate} />;
};

const VendorIntakeWrapper = () => {
  const navigate = useNavigate();
  const handleNavigate = createNavigateHandler(navigate);
  return <VendorIntakePage onNavigate={handleNavigate} />;
};

const EvaluationMatrixVendorWrapper = () => {
  const navigate = useNavigate();
  const handleNavigate = createNavigateHandler(navigate);
  return <EvaluationMatrixVendorPage onNavigate={handleNavigate} />;
};

export const router = createBrowserRouter([
  {
    path: '/',
    element: <LeadershipDashboardWrapper />,
  },
  {
    path: '/intake',
    element: <TenderIntakeWrapper />,
  },
  {
    path: '/tender-overview',
    element: <TenderOverviewWrapper />,
  },
  {
    path: '/tender-prebidding',
    element: <TenderPrebiddingWrapper />,
  },
  {
    path: '/tender-article',
    element: <TenderArticleWrapper />,
  },
  {
    path: '/evaluation',
    element: <EvaluationMatrixWrapper />,
  },
  {
    path: '/evaluation-breakdown',
    element: <EvaluationBreakdownWrapper />,
  },
  {
    path: '/evaluation-recommendation',
    element: <EvaluationRecommendationWrapper />,
  },
  {
    path: '/evaluation-gov-tender',
    element: <EvaluationMatrixGovTenderWrapper />,
  },
  {
    path: '/company/:companyName',
    element: <CompanyDetailWrapper />,
  },
  {
    path: '/benchmark',
    element: <BenchmarkDashboardWrapper />,
  },
  {
    path: '/integrity',
    element: <IntegrityAnalyticsWrapper />,
  },
  {
    path: '/justification',
    element: <JustificationComposerWrapper />,
  },
  {
    path: '/justification-composer-v1',
    element: <JustificationComposerV1Wrapper />,
  },
  {
    path: '/award',
    element: <AwardSimulationWrapper />,
  },
  {
    path: '/monitoring',
    element: <AgentMonitoringWrapper />,
  },
  {
    path: '/integration',
    element: <IntegrationManagementWrapper />,
  },
  {
    path: '/admin',
    element: <AdminPanelWrapper />,
  },
  {
    path: '/vendor-intake',
    element: <VendorIntakeWrapper />,
  },
  {
    path: '/evaluation-matrix-vendor',
    element: <EvaluationMatrixVendorWrapper />,
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);
