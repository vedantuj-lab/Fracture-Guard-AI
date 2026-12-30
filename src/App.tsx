/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import {
  GuestOnlyRoute,
  ProtectedRoute,
} from './components/auth/ProtectedRoute';
import { Layout } from './components/layout/Layout';
import { HomePage } from './pages/HomePage';
import { TechnologyPage } from './pages/TechnologyPage';
import { ResearchPage } from './pages/ResearchPage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { MedicalDisclaimerPage } from './pages/MedicalDisclaimerPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage';
import { EmailVerificationPage } from './pages/auth/EmailVerificationPage';
import { ProfessionalDashboardPage } from './pages/dashboards/ProfessionalDashboardPage';
import { AnalysisWorkspacePage } from './pages/professional/AnalysisWorkspacePage';
import { AnalysisHistoryPage } from './pages/professional/AnalysisHistoryPage';
import { AnalysisDetailsPage } from './pages/professional/AnalysisDetailsPage';
import { ReportPreviewPage } from './pages/professional/ReportPreviewPage';
import { ResearcherDashboardPage } from './pages/dashboards/ResearcherDashboardPage';
import { AdminDashboardPage } from './pages/dashboards/AdminDashboardPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            {/* Public Website Routes */}
            <Route path="/" element={<HomePage />} />
            <Route path="/technology" element={<TechnologyPage />} />
            <Route path="/research" element={<ResearchPage />} />
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route
              path="/medical-disclaimer"
              element={<MedicalDisclaimerPage />}
            />

            {/* Authentication Routes */}
            <Route
              path="/login"
              element={
                <GuestOnlyRoute>
                  <LoginPage />
                </GuestOnlyRoute>
              }
            />
            <Route
              path="/register"
              element={
                <GuestOnlyRoute>
                  <RegisterPage />
                </GuestOnlyRoute>
              }
            />
            <Route
              path="/forgot-password"
              element={
                <GuestOnlyRoute>
                  <ForgotPasswordPage />
                </GuestOnlyRoute>
              }
            />
            <Route
              path="/reset-password"
              element={
                <GuestOnlyRoute>
                  <ResetPasswordPage />
                </GuestOnlyRoute>
              }
            />
            <Route path="/verify-email" element={<EmailVerificationPage />} />

            {/* Role-Protected Dashboards */}
            <Route
              path="/professional/dashboard"
              element={
                <ProtectedRoute allowedRoles={['MEDICAL_PROFESSIONAL']}>
                  <ProfessionalDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/professional/analysis"
              element={
                <ProtectedRoute allowedRoles={['MEDICAL_PROFESSIONAL']}>
                  <AnalysisWorkspacePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/professional/history"
              element={
                <ProtectedRoute allowedRoles={['MEDICAL_PROFESSIONAL']}>
                  <AnalysisHistoryPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/professional/analyses/:analysisId"
              element={
                <ProtectedRoute allowedRoles={['MEDICAL_PROFESSIONAL']}>
                  <AnalysisDetailsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/professional/reports"
              element={
                <ProtectedRoute allowedRoles={['MEDICAL_PROFESSIONAL']}>
                  <ReportPreviewPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/professional/reports/:analysisId"
              element={
                <ProtectedRoute allowedRoles={['MEDICAL_PROFESSIONAL']}>
                  <ReportPreviewPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/researcher/dashboard"
              element={
                <ProtectedRoute allowedRoles={['RESEARCHER']}>
                  <ResearcherDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminDashboardPage />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AuthProvider>
  );
}
