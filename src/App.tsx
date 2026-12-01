import React from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { ErrorBoundary } from '@/components/ui/error-boundary'
import { ToastProvider } from '@/components/ui/toast-provider'
import { useAuthStore } from '@/store'

// Import pages
import LoginPage from '@/pages/auth/LoginPage'
import PasswordRecoveryPage from '@/pages/auth/PasswordRecoveryPage'
import RegisterPage from '@/pages/auth/RegisterPage'
import AdmissionForm from '@/pages/admission/AdmissionForm'
import ApplicationStatus from '@/pages/admission/ApplicationStatus'
import AdminAdmissionApproval from '@/pages/admission/AdminAdmissionApproval'

// Dashboard pages
import StudentDashboard from '@/pages/dashboard/student/StudentDashboard'
import StudentAssignments from '@/pages/dashboard/student/StudentAssignments'
import StudentPayments from '@/pages/dashboard/student/StudentPayments'
import StudentResults from '@/pages/dashboard/student/StudentResults'
import StudentReportCard from '@/pages/dashboard/student/StudentReportCard'
import StudentTimetable from '@/pages/dashboard/student/StudentTimetable'
import StudentResources from '@/pages/dashboard/student/StudentResources'

import ParentDashboard from '@/pages/dashboard/parent/ParentDashboard'
import ParentPayments from '@/pages/dashboard/parent/ParentPayments'
import ParentResults from '@/pages/dashboard/parent/ParentResults'
import ParentWards from '@/pages/dashboard/parent/ParentWards'
import ParentLearning from '@/pages/dashboard/parent/ParentLearning'
import ParentAttendance from '@/pages/dashboard/parent/ParentAttendance'
import ParentReports from '@/pages/dashboard/parent/ParentReports'

import TeacherDashboard from '@/pages/dashboard/teacher/TeacherDashboard'
import TeacherAssignments from '@/pages/dashboard/teacher/TeacherAssignments'
import TeacherClasses from '@/pages/dashboard/teacher/TeacherClasses'
import TeacherResources from '@/pages/dashboard/teacher/TeacherResources'
import TeacherSubjects from './pages/dashboard/teacher/TeacherSubjects'
import TeacherResults from '@/pages/dashboard/teacher/TeacherResults'
import TeacherResultApproval from '@/pages/dashboard/teacher/TeacherResultApproval'

import AspirantDashboard from '@/pages/dashboard/aspirant/AspirantDashboard'
import CompleteProfile from '@/pages/profile/CompleteProfile'
import EditProfile from '@/pages/profile/EditProfile'
// Performance / Analytics pages
import { StudentPerformancePage } from '@/pages/dashboard/student/Performance'
import { TeacherPerformancePage } from '@/pages/dashboard/teacher/Performance'
import { AdminPerformancePage } from '@/pages/dashboard/admin/Performance'
import { ParentPerformancePage } from '@/pages/dashboard/parent/Performance'

const PORTAL_ALLOWED_ROLES = new Set(['student', 'parent', 'staff', 'aspirant'])

const isAllowedPortalRole = (role?: string) => {
  const normalizedRole = role?.trim().toLowerCase()
  return normalizedRole ? PORTAL_ALLOWED_ROLES.has(normalizedRole) : false
}

// Protected Route Component
const ProtectedRoute: React.FC<{ children: React.ReactNode; allowedRoles?: string[] }> = ({
  children,
  allowedRoles
}) => {
  const { isAuthenticated, user } = useAuthStore()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/auth/login" replace />
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return <Navigate to="/auth/login" replace />
  }

  if (user && !isAllowedPortalRole(user.role)) {
    useAuthStore.getState().logout()
    return <Navigate to="/auth/login" replace />
  }

  // If user was migrated from CBT but hasn't completed profile, force completion
  // Allow access to the completion page itself to avoid redirect loop
  if (
    user &&
    ((user.isMigrated === true) || (user.requiresProfileCompletion === true)) &&
    (user.isProfileComplete === false) &&
    location.pathname !== '/profile/complete'
  ) {
    return <Navigate to="/profile/complete" replace />
  }

  return <>{children}</>
}

function App() {
  return (
    <ErrorBoundary>
      <div className="h-full">
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<LoginPage />} />
          <Route path="/auth/login" element={<LoginPage />} />
          <Route path="/auth/forgot-password" element={<PasswordRecoveryPage />} />
          <Route path="/auth/reset-password" element={<PasswordRecoveryPage reset />} />
          <Route path="/auth/register" element={<RegisterPage />} />

          {/* Student routes */}
          <Route path="/dashboard/student" element={
            <ProtectedRoute allowedRoles={['student']}>
              <StudentDashboard />
            </ProtectedRoute>
          } />
          <Route path="/dashboard/student/resources" element={
            <ProtectedRoute allowedRoles={['student']}>
              <StudentResources />
            </ProtectedRoute>
          } />
          <Route path="/dashboard/student/assignments" element={
            <ProtectedRoute allowedRoles={['student']}>
              <StudentAssignments />
            </ProtectedRoute>
          } />
          <Route path="/dashboard/student/payments" element={
            <ProtectedRoute allowedRoles={['student']}>
              <StudentPayments />
            </ProtectedRoute>
          } />
          <Route path="/dashboard/student/results" element={
            <ProtectedRoute allowedRoles={['student']}>
              <StudentResults />
            </ProtectedRoute>
          } />
          <Route path="/dashboard/student/report-card" element={
            <ProtectedRoute allowedRoles={['student']}>
              <StudentReportCard />
            </ProtectedRoute>
          } />
          <Route path="/dashboard/student/timetable" element={
            <ProtectedRoute allowedRoles={['student']}>
              <StudentTimetable />
            </ProtectedRoute>
          } />
          <Route path="/dashboard/student/performance" element={
            <ProtectedRoute allowedRoles={['student']}>
              <StudentPerformancePage />
            </ProtectedRoute>
          } />
          {/* admission route */}
          <Route path="/admission/apply" element={<AdmissionForm />} />
          <Route path="/admission/status" element={<ApplicationStatus />} />

          {/* Admin */}
          <Route path="/admin/admission" element={
            <ProtectedRoute allowedRoles={['staff']}>
              <AdminAdmissionApproval />
            </ProtectedRoute>
          } />


          {/* Parent routes */}
          <Route path="/dashboard/parent" element={
            <ProtectedRoute allowedRoles={['parent']}>
              <ParentDashboard />
            </ProtectedRoute>
          } />
          <Route path="/dashboard/parent/payments" element={
            <ProtectedRoute allowedRoles={['parent']}>
              <ParentPayments />
            </ProtectedRoute>
          } />
          <Route path="/dashboard/parent/results" element={
            <ProtectedRoute allowedRoles={['parent']}>
              <ParentResults />
            </ProtectedRoute>
          } />
          <Route path="/dashboard/parent/wards" element={
            <ProtectedRoute allowedRoles={['parent']}>
              <ParentWards />
            </ProtectedRoute>
          } />
          <Route path="/dashboard/parent/learning" element={
            <ProtectedRoute allowedRoles={['parent']}>
              <ParentLearning />
            </ProtectedRoute>
          } />
          <Route path="/dashboard/parent/attendance" element={
            <ProtectedRoute allowedRoles={['parent']}>
              <ParentAttendance />
            </ProtectedRoute>
          } />
          <Route path="/dashboard/parent/reports" element={
            <ProtectedRoute allowedRoles={['parent']}>
              <ParentReports />
            </ProtectedRoute>
          } />
          <Route path="/dashboard/parent/performance" element={
            <ProtectedRoute allowedRoles={['parent']}>
              <ParentPerformancePage />
            </ProtectedRoute>
          } />

          {/* Teacher routes */}
          <Route path="/dashboard/teacher" element={
            <ProtectedRoute allowedRoles={['staff']}>
              <TeacherDashboard />
            </ProtectedRoute>
          } />
          <Route path="/dashboard/teacher/subjects" element={
            <ProtectedRoute allowedRoles={['staff']}>
              <TeacherSubjects />
            </ProtectedRoute>
          } />
          <Route path="/dashboard/teacher/assignments" element={
            <ProtectedRoute allowedRoles={['staff']}>
              <TeacherAssignments />
            </ProtectedRoute>
          } />
          <Route path="/dashboard/teacher/classes" element={
            <ProtectedRoute allowedRoles={['staff']}>
              <TeacherClasses />
            </ProtectedRoute>
          } />
          <Route path="/dashboard/teacher/resources" element={
            <ProtectedRoute allowedRoles={['staff']}>
              <TeacherResources />
            </ProtectedRoute>
          } />
          <Route path="/dashboard/teacher/results" element={
            <ProtectedRoute allowedRoles={['staff']}>
              <TeacherResults />
            </ProtectedRoute>
          } />
          <Route path="/dashboard/teacher/results-approval" element={
            <ProtectedRoute allowedRoles={['staff']}>
              <TeacherResultApproval />
            </ProtectedRoute>
          } />
          <Route path="/dashboard/teacher/performance" element={
            <ProtectedRoute allowedRoles={['staff']}>
              <TeacherPerformancePage />
            </ProtectedRoute>
          } />

          <Route path="/dashboard/admin/performance" element={
            <ProtectedRoute allowedRoles={['staff']}>
              <AdminPerformancePage />
            </ProtectedRoute>
          } />

          {/* Aspirant routes */}
          <Route path="/dashboard/aspirant" element={
            <ProtectedRoute allowedRoles={['aspirant']}>
              <AspirantDashboard />
            </ProtectedRoute>
          } />

          {/* Profile completion for migrated users */}
          <Route path="/profile" element={
            <ProtectedRoute allowedRoles={['student', 'staff']}>
              <EditProfile />
            </ProtectedRoute>
          } />
          <Route path="/profile/complete" element={
            <ProtectedRoute>
              <CompleteProfile />
            </ProtectedRoute>
          } />

          {/* Catch all route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastProvider />
      </div>
    </ErrorBoundary>
  )
}

export default App
