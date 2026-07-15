import { BrowserRouter, Routes, Route } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import Home from './pages/Home';
import Catalog from './pages/Catalog';
import CourseDetail from './pages/CourseDetail';
import LessonPlayer from './pages/LessonPlayer';
import InstructorDashboard from './pages/InstructorDashboard';
import MyEnrollments from './pages/MyEnrollments';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Pages that use MainLayout (Navbar + Footer) */}
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="courses" element={<Catalog />} />
          <Route path="courses/:id" element={<CourseDetail />} />
          <Route path="dashboard" element={<InstructorDashboard />} />
          <Route path="my-enrollments" element={<MyEnrollments />} />
        </Route>

        {/* LessonPlayer classroom workspace doesn't have standard Navbar/Footer */}
        <Route path="courses/:courseId/learn" element={<LessonPlayer />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
