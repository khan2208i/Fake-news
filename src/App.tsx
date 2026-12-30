import { Layout } from './components/Layout';
import { AppProvider, useApp } from './context/AppContext';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { AssistantPage } from './pages/AssistantPage';
import { ContactPage } from './pages/ContactPage';
import { DashboardPage } from './pages/DashboardPage';
import { DetectorPage } from './pages/DetectorPage';
import { HomePage } from './pages/HomePage';
import { ImageAnalyzerPage } from './pages/ImageAnalyzerPage';
import { LearnPage } from './pages/LearnPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ProfilePage } from './pages/ProfilePage';
import { QuizPage } from './pages/QuizPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';
import { TrackerPage } from './pages/TrackerPage';
import { UrlAnalyzerPage } from './pages/UrlAnalyzerPage';
import { VerificationPage } from './pages/VerificationPage';

function PageRouter() {
  const { page } = useApp();

  switch (page) {
    case 'home':
      return <HomePage />;
    case 'dashboard':
      return <DashboardPage />;
    case 'detector':
      return <DetectorPage />;
    case 'url-analyzer':
      return <UrlAnalyzerPage />;
    case 'image-analyzer':
      return <ImageAnalyzerPage />;
    case 'verification':
      return <VerificationPage />;
    case 'tracker':
      return <TrackerPage />;
    case 'reports':
      return <ReportsPage />;
    case 'assistant':
      return <AssistantPage />;
    case 'analytics':
      return <AnalyticsPage />;
    case 'learn':
      return <LearnPage />;
    case 'quiz':
      return <QuizPage />;
    case 'profile':
      return <ProfilePage />;
    case 'admin':
      return <AdminPage />;
    case 'settings':
      return <SettingsPage />;
    case 'about':
      return <AboutPage />;
    case 'contact':
      return <ContactPage />;
    default:
      return <NotFoundPage />;
  }
}

export default function App() {
  return (
    <AppProvider>
      <Layout>
        <PageRouter />
      </Layout>
    </AppProvider>
  );
}
