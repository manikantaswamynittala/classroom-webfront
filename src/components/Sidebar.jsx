import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  FaTachometerAlt,
  FaBook,
  FaVideo,
  FaPlay,
  FaClipboardList,
  FaChartBar,
  FaQuestionCircle,
  FaCalendarAlt,
  FaUser,
  FaUsers,
  FaCog,
  FaSchool,
  FaBars,
  FaTimes,
  FaMoneyBillWave,
  FaFileAlt,
} from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { useSidebar } from '../context/SidebarContext';
import { ROUTES } from '../routes';

const Sidebar = () => {
  const { user, isAuthenticated } = useAuth();
  const { isOpen, closeSidebar } = useSidebar();
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(false);

  if (!isAuthenticated) {
    return null;
  }

  const isActive = (path) => location.pathname === path;

  const studentMenuItems = [
    { path: ROUTES.STUDENT_DASHBOARD, icon: FaTachometerAlt, label: 'Dashboard' },
    { path: ROUTES.STUDENT_SUBJECTS, icon: FaBook, label: 'My Subjects' },
    { path: ROUTES.STUDENT_RECORDED_VIDEOS, icon: FaVideo, label: 'Recorded Videos' },
    { path: ROUTES.STUDENT_LIVE_CLASSES, icon: FaPlay, label: 'Live Classes' },
    { path: ROUTES.STUDENT_ACADEMICS, icon: FaFileAlt, label: 'Academics' },
    { path: ROUTES.STUDENT_ANALYTICS, icon: FaChartBar, label: 'Performance Analytics' },
    { path: ROUTES.STUDENT_DOUBTS, icon: FaQuestionCircle, label: 'Doubts' },
    { path: ROUTES.STUDENT_SCHEDULE, icon: FaCalendarAlt, label: 'Schedule' },
    { path: ROUTES.STUDENT_TIMETABLE, icon: FaCalendarAlt, label: 'Timetable' },
    { path: ROUTES.STUDENT_ATTENDANCE, icon: FaClipboardList, label: 'Attendance' },
    { path: ROUTES.STUDENT_ASSIGNMENTS, icon: FaClipboardList, label: 'Assignments' },
    { path: ROUTES.STUDENT_FEES, icon: FaMoneyBillWave, label: 'My Fees' },
    { path: ROUTES.STUDENT_PROFILE, icon: FaUser, label: 'Profile' },
  ];

  const teacherMenuItems = [
    { path: ROUTES.TEACHER_DASHBOARD, icon: FaTachometerAlt, label: 'Dashboard' },
    { path: ROUTES.TEACHER_ANALYTICS, icon: FaChartBar, label: 'Analytics' },
    { path: ROUTES.TEACHER_SUBJECTS, icon: FaBook, label: 'My Subjects' },
    { path: ROUTES.TEACHER_EXAMS, icon: FaFileAlt, label: 'External Exams' },
    { path: ROUTES.TEACHER_STUDENTS, icon: FaUsers, label: 'Students' },
    { path: ROUTES.TEACHER_STUDENT_FEES, icon: FaMoneyBillWave, label: 'Student Fees' },
    { path: ROUTES.TEACHER_TIMETABLE, icon: FaCalendarAlt, label: 'Timetable' },
    { path: ROUTES.TEACHER_ATTENDANCE, icon: FaCalendarAlt, label: 'Attendance' },
    { path: ROUTES.TEACHER_ASSIGNMENTS, icon: FaClipboardList, label: 'Assignments' },
    { path: ROUTES.TEACHER_LIVE_CLASSES, icon: FaPlay, label: 'Live Classes' },
  ];

  const adminMenuItems = [
    { path: ROUTES.ADMIN_DASHBOARD, icon: FaTachometerAlt, label: 'Dashboard' },
    { path: ROUTES.ADMIN_ANALYTICS, icon: FaChartBar, label: 'Analytics' },
    { path: ROUTES.ADMIN_MANAGE_CLASSES, icon: FaSchool, label: 'Manage Classes' },
    { path: ROUTES.ADMIN_MANAGE_FEES, icon: FaMoneyBillWave, label: 'Manage Fees' },
    { path: ROUTES.ADMIN_MANAGE_SUBJECTS, icon: FaBook, label: 'Manage Subjects' },
    { path: ROUTES.ADMIN_MANAGE_STUDENTS, icon: FaUsers, label: 'Manage Students' },
    { path: ROUTES.ADMIN_MANAGE_TEACHERS, icon: FaUsers, label: 'Manage Teachers' },
    { path: ROUTES.ADMIN_MANAGE_COURSES, icon: FaBook, label: 'Manage Courses' },
    { path: ROUTES.ADMIN_MANAGE_LIVE_CLASSES, icon: FaPlay, label: 'Manage Live Classes' },
    { path: ROUTES.ADMIN_TIMETABLE, icon: FaCalendarAlt, label: 'Timetable' },
    { path: ROUTES.ADMIN_MANAGE_NOTIFICATIONS, icon: FaCog, label: 'Manage Notifications' },
    { path: ROUTES.ADMIN_MANAGE_REPORTS, icon: FaChartBar, label: 'Manage Reports' },
    { path: ROUTES.ADMIN_ATTENDANCE, icon: FaCalendarAlt, label: 'Attendance' },
  ];

  const getMenuItems = () => {
    switch (user?.role) {
      case 'student':
        return studentMenuItems;
      case 'teacher':
        return teacherMenuItems;
      case 'admin':
        return adminMenuItems;
      case 'super_admin':
        return [
          { path: ROUTES.SUPER_ADMIN_DASHBOARD, icon: FaTachometerAlt, label: 'Dashboard' },
          { path: ROUTES.SUPER_ADMIN_MANAGE_SCHOOLS, icon: FaSchool, label: 'Manage Schools' },
        ];
      default:
        return [];
    }
  };

  return (
    <>
      {/* Overlay for mobile/tablet */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-overlay opacity-50 lg:hidden"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`theme-transition fixed left-0 top-16 z-40 h-[calc(100vh-4rem)] border-r border-border bg-card/95 shadow-card backdrop-blur lg:sticky lg:top-16 lg:z-auto ${
          isOpen ? 'w-72' : '-translate-x-full'
        } lg:translate-x-0 ${
          isCollapsed ? 'lg:w-20' : 'lg:w-72'
        } transition-all duration-300`}
      >
      <div className="flex h-full flex-col overflow-y-auto">
        <div className="flex items-center justify-between border-b border-border px-4 py-4">
          {!isCollapsed && (
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-text-muted">Workspace</h2>
              <p className="mt-1 text-lg font-semibold text-text">Navigation</p>
            </div>
          )}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsCollapsed((current) => !current)}
              className="theme-transition hidden rounded-full border border-border bg-card p-2 text-text-muted hover:border-primary hover:bg-primary-soft hover:text-primary lg:block"
            >
              {isCollapsed ? <FaBars className="h-4 w-4" /> : <FaTimes className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={closeSidebar}
              className="theme-transition rounded-full border border-border bg-card p-2 text-text-muted hover:border-primary hover:bg-primary-soft hover:text-primary lg:hidden"
            >
              <FaTimes className="h-4 w-4" />
            </button>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {getMenuItems().map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);

            return (
              <Link
                key={item.path}
                to={item.path}
                title={isCollapsed ? item.label : ''}
                onClick={closeSidebar}
                className={`theme-transition flex items-center rounded-2xl px-4 py-3 text-sm font-medium ${
                  active
                    ? 'bg-primary text-card shadow-card'
                    : 'text-text-muted hover:bg-card-alt hover:text-text'
                } ${isCollapsed ? 'justify-center' : ''}`}
              >
                <Icon className={`h-5 w-5 ${isCollapsed ? '' : 'mr-3'}`} />
                {!isCollapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-border p-4">
          {!isCollapsed && (
            <div className="rounded-2xl bg-card-alt px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-text-muted">Theme Ready</p>
              <p className="mt-1 text-sm text-text">The interface now responds to the active color system.</p>
            </div>
          )}
        </div>
      </div>
    </aside>
    </>
  );
};

export default Sidebar;
