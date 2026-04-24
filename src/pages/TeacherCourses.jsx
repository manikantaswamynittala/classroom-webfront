import React, { useState } from 'react';
import { useGetTeacherCoursesQuery, useDeleteCourseMutation } from '../redux/coursesApi';
import { Link } from 'react-router-dom';
import RoleProtectedRoute from '../components/RoleProtectedRoute';
import { ROLES, ROUTES } from '../routes';
import Toast from '../components/Toast';
import { UPLOADS_BASE_URL } from '../redux/baseApi';

const TeacherCourses = () => {
  const [toast, setToast] = useState(null);
  const { data: courses, isLoading, refetch } = useGetTeacherCoursesQuery();
  const [deleteCourse] = useDeleteCourseMutation();

  const handleDelete = async (courseId) => {
    if (!window.confirm('Are you sure you want to delete this course? This action cannot be undone.')) {
      return;
    }

    try {
      await deleteCourse(courseId).unwrap();
      setToast({ type: 'success', message: 'Course deleted successfully' });
      refetch();
    } catch (error) {
      setToast({ type: 'error', message: error.data?.message || 'Failed to delete course' });
    }
  };

  if (isLoading) {
    return (
      <RoleProtectedRoute allowedRoles={[ROLES.TEACHER]}>
        <div className="p-6 max-w-6xl mx-auto">
          <div className="text-center">Loading courses...</div>
        </div>
      </RoleProtectedRoute>
    );
  }

  return (
    <RoleProtectedRoute allowedRoles={[ROLES.TEACHER]}>
      <div className="p-6 max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">My Courses</h1>
          <Link
            to={ROUTES.TEACHER_CREATE_COURSE}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Create New Course
          </Link>
        </div>

        {courses && courses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map(course => (
              <div key={course._id} className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="h-48 bg-gray-200 flex items-center justify-center">
                  {course.thumbnail ? (
                    <img
                      src={`${UPLOADS_BASE_URL}${course.thumbnail}`}
                      alt={course.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-gray-400 text-center">
                      <div className="text-4xl mb-2">📚</div>
                      <div>No Thumbnail</div>
                    </div>
                  )}
                </div>

                <div className="p-4">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{course.title}</h3>
                  <p className="text-gray-600 text-sm mb-3 line-clamp-2">{course.description}</p>

                  <div className="flex items-center justify-between text-sm text-gray-500 mb-3">
                    <span>₹{course.price}</span>
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      course.isPublished ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {course.isPublished ? 'Published' : 'Draft'}
                    </span>
                  </div>

                  <div className="flex space-x-2">
                    <Link
                      to={`/teacher/course/${course._id}/manage`}
                      className="flex-1 px-3 py-2 bg-blue-600 text-white text-center text-sm rounded-md hover:bg-blue-700"
                    >
                      Manage
                    </Link>
                    <button
                      onClick={() => handleDelete(course._id)}
                      className="px-3 py-2 bg-red-600 text-white text-sm rounded-md hover:bg-red-700"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📚</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No courses yet</h3>
            <p className="text-gray-600 mb-6">Start creating your first course to share knowledge with students.</p>
            <Link
              to={ROUTES.TEACHER_CREATE_COURSE}
              className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Create Your First Course
            </Link>
          </div>
        )}

        {toast && (
          <Toast
            type={toast.type}
            message={toast.message}
            onClose={() => setToast(null)}
          />
        )}
      </div>
    </RoleProtectedRoute>
  );
};

export default TeacherCourses;