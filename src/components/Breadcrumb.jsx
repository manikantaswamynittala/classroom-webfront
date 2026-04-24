import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FaChevronRight, FaHome } from 'react-icons/fa';

const Breadcrumb = ({ customItems = [] }) => {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter((x) => x);

  // Define breadcrumb labels for routes
  const routeLabels = {
    student: 'Student',
    teacher: 'Teacher',
    admin: 'Admin',
    dashboard: 'Dashboard',
    courses: 'Courses',
    course: 'Course',
    subject: 'Subject',
    chapter: 'Chapter',
    lesson: 'Lesson',
    'recorded-videos': 'Recorded Videos',
    'live-classes': 'Live Classes',
    test: 'Test',
    'quiz-result': 'Quiz Result',
    analytics: 'Analytics',
    doubts: 'Doubts',
    schedule: 'Schedule',
    profile: 'Profile',
    'create-course': 'Create Course',
    'create-subject': 'Create Subject',
    'create-chapter': 'Create Chapter',
    'create-topic': 'Create Topic',
    'upload-lesson': 'Upload Lesson',
    'upload-notes': 'Upload Notes',
    'schedule-live-class': 'Schedule Live Class',
    'create-test': 'Create Test',
    'add-questions': 'Add Questions',
    'student-results': 'Student Results',
    'reply-doubts': 'Reply to Doubts',
    'manage-students': 'Manage Students',
    'manage-teachers': 'Manage Teachers',
    'manage-courses': 'Manage Courses',
    'manage-tests': 'Manage Tests',
    'manage-live-classes': 'Manage Live Classes',
    'manage-notifications': 'Manage Notifications',
    'manage-reports': 'Manage Reports',
  };

  const generateBreadcrumbs = () => {
    const breadcrumbs = [{ label: 'Home', path: '/', icon: FaHome }];

    let currentPath = '';
    pathnames.forEach((pathname, index) => {
      currentPath += `/${pathname}`;
      const label = routeLabels[pathname] || pathname.charAt(0).toUpperCase() + pathname.slice(1);

      // Handle dynamic routes (with IDs)
      if (pathname.match(/^[0-9a-fA-F]{24}$/) || pathname.match(/^\d+$/)) {
        // This is likely an ID, skip adding to breadcrumbs
        return;
      }

      breadcrumbs.push({
        label,
        path: currentPath,
      });
    });

    return breadcrumbs;
  };

  const breadcrumbs = customItems.length > 0 ? customItems : generateBreadcrumbs();

  return (
    <nav className="flex items-center space-x-2 text-sm text-gray-600 mb-6">
      {breadcrumbs.map((crumb, index) => (
        <React.Fragment key={crumb.path}>
          {index > 0 && (
            <FaChevronRight className="w-3 h-3 text-gray-400" />
          )}
          {index === breadcrumbs.length - 1 ? (
            <span className="text-gray-900 font-medium flex items-center">
              {crumb.icon && <crumb.icon className="w-4 h-4 mr-1" />}
              {crumb.label}
            </span>
          ) : (
            <Link
              to={crumb.path}
              className="text-gray-600 hover:text-gray-900 transition-colors flex items-center"
            >
              {crumb.icon && <crumb.icon className="w-4 h-4 mr-1" />}
              {crumb.label}
            </Link>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
};

export default Breadcrumb;