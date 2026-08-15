import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { ScrollToTop } from './components/ScrollToTop'
import { SignIn } from './routes/SignIn'
import { Onboarding } from './routes/Onboarding'
import { Preview } from './routes/Preview'
import { Dashboard } from './routes/Dashboard'
import { Course } from './routes/Course'
import { SessionDetail } from './routes/SessionDetail'
import { Library } from './routes/Library'
import { Coursework } from './routes/Coursework'
import { Profile } from './routes/Profile'

export function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<SignIn />} />
        <Route path="/welcome" element={<Onboarding />} />
        <Route path="/preview" element={<Preview />} />
        <Route element={<AppShell />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/course" element={<Course />} />
          <Route path="/course/:sessionId" element={<SessionDetail />} />
          <Route path="/library" element={<Library />} />
          <Route path="/coursework" element={<Coursework />} />
          <Route path="/profile" element={<Profile />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}
