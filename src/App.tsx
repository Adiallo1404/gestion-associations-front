import { lazy, Suspense, useEffect, type ReactNode } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import type { GlobalRole } from './hooks/useRole';

// Public pages
const LoginPage = lazy(() => import('./pages/LoginPage'));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));

// Dashboard and AI
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const FinancialPage = lazy(() => import('./pages/FinancialPage'));
const ExchangeRatePage = lazy(() => import('./pages/ExchangeRatePage'));
const AiPage = lazy(() => import('./pages/AiPage'));

// Associations
const AssociationListPage = lazy(() => import('./pages/AssociationListPage'));
const AssociationDetailPage = lazy(() => import('./pages/AssociationDetailPage'));
const AssociationFormPage = lazy(() => import('./pages/AssociationFormPage'));

// Users
const UserListPage = lazy(() => import('./pages/UserListPage'));
const UserDetailPage = lazy(() => import('./pages/UserDetailPage'));
const UserFormPage = lazy(() => import('./pages/UserFormPage'));
const MyProfilePage = lazy(() => import('./pages/MyProfilePage'));

// Members
const MemberListPage = lazy(() => import('./pages/MemberListPage'));
const MemberDetailPage = lazy(() => import('./pages/MemberDetailPage'));
const MemberFormPage = lazy(() => import('./pages/MemberFormPage'));

// Member history
const MemberHistoryListPage = lazy(() => import('./pages/MemberHistoryListPage'));
const MemberHistoryDetailPage = lazy(() => import('./pages/MemberHistoryDetailPage'));
const MemberHistoryFormPage = lazy(() => import('./pages/MemberHistoryFormPage'));

// Contributions
const CotisationListPage = lazy(() => import('./pages/CotisationListPage'));
const CotisationFormPage = lazy(() => import('./pages/CotisationFormPage'));
const CotisationDetailPage = lazy(() => import('./pages/CotisationDetailPage'));
const SuiviCotisationsPage = lazy(() => import('./pages/SuiviCotisationsPage'));
const SuiviCotisationSelectPage = lazy(() => import('./pages/SuiviCotisationSelectPage'));

// Payments
const PaiementPage = lazy(() => import('./pages/PaiementPage'));

// Board
const BureauListPage = lazy(() => import('./pages/BureauListPage'));
const BureauFormPage = lazy(() => import('./pages/BureauFormPage'));

// Projects
const ProjetListPage = lazy(() => import('./pages/ProjetListPage'));
const ProjetDetailPage = lazy(() => import('./pages/ProjetDetailPage'));
const ProjetFormPage = lazy(() => import('./pages/ProjetFormPage'));

// Emails
const EmailListPage = lazy(() => import('./pages/EmailEnvoyeListPage'));
const EmailDetailPage = lazy(() => import('./pages/EmailEnvoyeDetailPage'));
const EmailFormPage = lazy(() => import('./pages/EmailEnvoyeFormPage'));
const EmailCodeFormPage = lazy(() => import('./pages/EmailCodeFormPage'));

// Documents
const DocumentListPage = lazy(() => import('./pages/DocumentListPage'));
const DocumentDetailPage = lazy(() => import('./pages/DocumentDetailPage'));
const DocumentFormPage = lazy(() => import('./pages/DocumentFormPage'));

// Notifications
const NotificationListPage = lazy(() => import('./pages/NotificationListPage'));
const NotificationDetailPage = lazy(() => import('./pages/NotificationDetailPage'));
const NotificationFormPage = lazy(() => import('./pages/NotificationFormPage'));

// Roles
const RoleListPage = lazy(() => import('./pages/RoleListPage'));
const RoleDetailPage = lazy(() => import('./pages/RoleDetailPage'));
const RoleFormPage = lazy(() => import('./pages/RoleFormPage'));

// Contribution configuration
const CotisationConfigListPage = lazy(() => import('./pages/CotisationConfigListPage'));
const CotisationConfigDetailPage = lazy(() => import('./pages/CotisationConfigDetailPage'));
const CotisationConfigFormPage = lazy(() => import('./pages/CotisationConfigFormPage'));

// Sharing links
const LienPartageListPage = lazy(() => import('./pages/LienPartageListPage'));
const LienPartageFormPage = lazy(() => import('./pages/LienPartageFormPage'));
const LienPartageDetailPage = lazy(() => import('./pages/LienPartageDetailPage'));

// User association roles
const UserAssociationRoleListPage = lazy(() => import('./pages/UserAssociationRoleListPage'));
const UserAssociationRoleDetailPage = lazy(() => import('./pages/UserAssociationRoleDetailPage'));
const UserAssociationRoleFormPage = lazy(() => import('./pages/UserAssociationRoleFormPage'));

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function PageLoader() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        background: '#f8fafc',
        gap: '16px',
        padding: '24px',
        textAlign: 'center',
      }}
    >
      <style>
        {`
          @keyframes pottal-page-loading {
            to {
              transform: rotate(360deg);
            }
          }

          .pottal-page-spinner {
            width: 44px;
            height: 44px;
            border: 4px solid #e2e8f0;
            border-top-color: #4f46e5;
            border-radius: 50%;
            animation: pottal-page-loading 0.8s linear infinite;
          }

          @media (prefers-reduced-motion: reduce) {
            .pottal-page-spinner {
              animation: none;
            }
          }
        `}
      </style>

      <div
        className="pottal-page-spinner"
        aria-hidden="true"
      />

      <span
        style={{
          fontSize: '24px',
          fontWeight: 800,
          color: '#0f172a',
          letterSpacing: '-0.5px',
        }}
      >
        POTTAL<span style={{ color: '#4f46e5' }}>_AI</span>
      </span>

      <span
        style={{
          fontSize: '14px',
          color: '#64748b',
        }}
      >
        L'intelligence au service du collectif.
      </span>

      <span
        style={{
          fontSize: '13px',
          color: '#64748b',
        }}
      >
        Chargement de votre espace...
      </span>
    </div>
  );
}

const PR = ({ children }: { children: ReactNode }) => (
  <ProtectedRoute>{children}</ProtectedRoute>
);

const PRL = ({
  children,
  roles,
}: {
  children: ReactNode;
  roles: GlobalRole[];
}) => (
  <ProtectedRoute roles={roles}>
    {children}
  </ProtectedRoute>
);

function PermanentAiAccess() {
  const { isAuthenticated } = useAuth();
  const { pathname } = useLocation();
  if (!isAuthenticated || pathname === '/ai') return null;
  return <Link to="/ai" className="permanent-ai-access" aria-label="Ouvrir Pottal AI"><img src="/assistant.svg" alt="" />Pottal AI</Link>;
}

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />

      <AuthProvider>
        <PermanentAiAccess />
        <div
          style={{
            minHeight: '100vh',
            width: '100%',
            background: '#f8fafc',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <main style={{ flex: 1 }}>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                {/* Public routes */}
                <Route path="/login" element={<LoginPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />
                <Route path="/about" element={<AboutPage />} />

                {/* Dashboard and AI */}
                <Route path="/" element={<PR><DashboardPage /></PR>} />
                <Route path="/ai" element={<PR><AiPage /></PR>} />

                {/* Associations */}
                <Route path="/associations" element={<PR><AssociationListPage /></PR>} />
                <Route path="/associations/new" element={<PRL roles={['SUPER_ADMIN']}><AssociationFormPage /></PRL>} />
                <Route path="/associations/:id" element={<PR><AssociationDetailPage /></PR>} />
                <Route path="/associations/:id/edit" element={<PRL roles={['ADMIN', 'SUPER_ADMIN']}><AssociationFormPage /></PRL>} />

                {/* User profile */}
                <Route path="/users/me" element={<PR><MyProfilePage /></PR>} />

                {/* Users */}
                <Route path="/users" element={<PRL roles={['ADMIN', 'SUPER_ADMIN']}><UserListPage /></PRL>} />
                <Route path="/users/new" element={<PRL roles={['ADMIN', 'SUPER_ADMIN']}><UserFormPage /></PRL>} />
                <Route path="/users/:id" element={<PRL roles={['ADMIN', 'SUPER_ADMIN']}><UserDetailPage /></PRL>} />
                <Route path="/users/:id/edit" element={<PRL roles={['ADMIN', 'SUPER_ADMIN']}><UserFormPage /></PRL>} />

                {/* Members */}
                <Route path="/members" element={<PR><MemberListPage /></PR>} />
                <Route path="/members/new" element={<PRL roles={['ADMIN', 'SUPER_ADMIN']}><MemberFormPage /></PRL>} />
                <Route path="/members/:id" element={<PR><MemberDetailPage /></PR>} />
                <Route path="/members/:id/edit" element={<PRL roles={['ADMIN', 'SUPER_ADMIN']}><MemberFormPage /></PRL>} />

                {/* Member history */}
                <Route path="/member-histories" element={<PR><MemberHistoryListPage /></PR>} />
                <Route path="/member-histories/new" element={<PRL roles={['ADMIN', 'SUPER_ADMIN']}><MemberHistoryFormPage /></PRL>} />
                <Route path="/member-histories/:id" element={<PR><MemberHistoryDetailPage /></PR>} />

                {/* Contributions */}
                <Route path="/cotisations" element={<PR><CotisationListPage /></PR>} />
                <Route path="/cotisations/new" element={<PRL roles={['ADMIN', 'SUPER_ADMIN']}><CotisationFormPage /></PRL>} />

                <Route
                  path="/cotisations/suivi/select"
                  element={<PRL roles={['SUPER_ADMIN']}><SuiviCotisationSelectPage /></PRL>}
                />

                <Route
                  path="/cotisations/suivi/:associationId"
                  element={<PRL roles={['ADMIN', 'SUPER_ADMIN']}><SuiviCotisationsPage /></PRL>}
                />

                <Route path="/cotisations/:id" element={<PR><CotisationDetailPage /></PR>} />
                <Route path="/cotisations/:id/edit" element={<PRL roles={['ADMIN', 'SUPER_ADMIN']}><CotisationFormPage /></PRL>} />

                {/* Payments */}
                <Route path="/finances" element={<PRL roles={['ADMIN', 'SUPER_ADMIN']}><FinancialPage /></PRL>} />
                <Route path="/finances/taux" element={<PRL roles={['ADMIN', 'SUPER_ADMIN']}><ExchangeRatePage /></PRL>} />
                <Route path="/paiements" element={<PRL roles={['ADMIN', 'SUPER_ADMIN']}><PaiementPage /></PRL>} />
                <Route path="/paiements/:cotisationId" element={<PRL roles={['ADMIN', 'SUPER_ADMIN']}><PaiementPage /></PRL>} />

                {/* Board */}
                <Route path="/bureaux" element={<PR><BureauListPage /></PR>} />
                <Route path="/bureaux/new" element={<PRL roles={['ADMIN', 'SUPER_ADMIN']}><BureauFormPage /></PRL>} />
                <Route path="/bureaux/:id/edit" element={<PRL roles={['ADMIN', 'SUPER_ADMIN']}><BureauFormPage /></PRL>} />

                {/* Projects */}
                <Route path="/projets" element={<PR><ProjetListPage /></PR>} />
                <Route path="/projets/new" element={<PRL roles={['ADMIN', 'SUPER_ADMIN']}><ProjetFormPage /></PRL>} />
                <Route path="/projets/:id" element={<PR><ProjetDetailPage /></PR>} />
                <Route path="/projets/edit/:id" element={<PRL roles={['ADMIN', 'SUPER_ADMIN']}><ProjetFormPage /></PRL>} />

                {/* Emails */}
                <Route path="/emails-envoyes" element={<PR><EmailListPage /></PR>} />
                <Route path="/emails-envoyes/new" element={<PR><EmailFormPage /></PR>} />
                <Route path="/emails-envoyes/:id" element={<PR><EmailDetailPage /></PR>} />
                <Route path="/email-codes" element={<PR><EmailCodeFormPage /></PR>} />

                {/* Documents */}
                <Route path="/documents" element={<PRL roles={['ADMIN', 'SUPER_ADMIN']}><DocumentListPage /></PRL>} />
                <Route path="/documents/new" element={<PRL roles={['ADMIN', 'SUPER_ADMIN']}><DocumentFormPage /></PRL>} />
                <Route path="/documents/:id" element={<PRL roles={['ADMIN', 'SUPER_ADMIN']}><DocumentDetailPage /></PRL>} />

                {/* Notifications */}
                <Route path="/notifications" element={<PR><NotificationListPage /></PR>} />
                <Route path="/notifications/new" element={<PRL roles={['ADMIN', 'SUPER_ADMIN']}><NotificationFormPage /></PRL>} />
                <Route path="/notifications/:id" element={<PR><NotificationDetailPage /></PR>} />

                {/* Roles */}
                <Route path="/roles" element={<PRL roles={['ADMIN', 'SUPER_ADMIN']}><RoleListPage /></PRL>} />
                <Route path="/roles/new" element={<PRL roles={['SUPER_ADMIN']}><RoleFormPage /></PRL>} />
                <Route path="/roles/:id" element={<PRL roles={['ADMIN', 'SUPER_ADMIN']}><RoleDetailPage /></PRL>} />
                <Route path="/roles/:id/edit" element={<PRL roles={['SUPER_ADMIN']}><RoleFormPage /></PRL>} />

                {/* User association roles */}
                <Route
                  path="/user-association-roles"
                  element={<PRL roles={['ADMIN', 'SUPER_ADMIN']}><UserAssociationRoleListPage /></PRL>}
                />

                <Route
                  path="/user-association-roles/new"
                  element={<PRL roles={['ADMIN', 'SUPER_ADMIN']}><UserAssociationRoleFormPage /></PRL>}
                />

                <Route
                  path="/user-association-roles/:userId/:associationId"
                  element={<PRL roles={['ADMIN', 'SUPER_ADMIN']}><UserAssociationRoleDetailPage /></PRL>}
                />

                <Route
                  path="/user-association-roles/:id/edit"
                  element={<PRL roles={['ADMIN', 'SUPER_ADMIN']}><UserAssociationRoleFormPage /></PRL>}
                />

                {/* Contribution configuration */}
                <Route
                  path="/cotisation-configs"
                  element={<PRL roles={['ADMIN', 'SUPER_ADMIN']}><CotisationConfigListPage /></PRL>}
                />

                <Route
                  path="/cotisation-configs/new"
                  element={<PRL roles={['ADMIN', 'SUPER_ADMIN']}><CotisationConfigFormPage /></PRL>}
                />

                <Route
                  path="/cotisation-configs/association/:associationId"
                  element={<PRL roles={['ADMIN', 'SUPER_ADMIN']}><CotisationConfigDetailPage /></PRL>}
                />

                <Route
                  path="/cotisation-configs/association/:associationId/edit"
                  element={<PRL roles={['ADMIN', 'SUPER_ADMIN']}><CotisationConfigFormPage /></PRL>}
                />

                {/* Sharing links */}
                <Route path="/liens-partage" element={<PRL roles={['ADMIN', 'SUPER_ADMIN']}><LienPartageListPage /></PRL>} />
                <Route path="/liens-partage/new" element={<PRL roles={['ADMIN', 'SUPER_ADMIN']}><LienPartageFormPage /></PRL>} />
                <Route path="/liens-partage/:id" element={<PRL roles={['ADMIN', 'SUPER_ADMIN']}><LienPartageDetailPage /></PRL>} />

                {/* Not found */}
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </main>
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;