import React, { useState } from 'react';
import { useGetAllCoursesAdminQuery, usePublishCourseMutation, useUnpublishCourseMutation, useDeleteCourseAdminMutation } from '../redux/adminApi';
import RoleProtectedRoute from '../components/RoleProtectedRoute';
import { ROLES } from '../routes';
import { FaSearch, FaEye, FaGlobe, FaLock, FaTrash, FaEdit, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import Toast from '../components/Toast';
import { UPLOADS_BASE_URL } from '../redux/baseApi';

const AdminManageCourses = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [toast, setToast] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);

  const { data, isLoading, error, refetch } = useGetAllCoursesAdminQuery({ page, search, status });
  const [publishCourse] = usePublishCourseMutation();
  const [unpublishCourse] = useUnpublishCourseMutation();
  const [deleteCourse] = useDeleteCourseAdminMutation();

  const handlePublish = async (courseId) => {
    try {
      await publishCourse(courseId).unwrap();
      setToast({ type: 'success', message: 'Course published successfully' });
      refetch();
    } catch (error) {
      setToast({ type: 'error', message: error.data?.message || 'Failed to publish course' });
    }
  };

  const handleUnpublish = async (courseId) => {
    try {
      await unpublishCourse(courseId).unwrap();
      setToast({ type: 'success', message: 'Course unpublished successfully' });
      refetch();
    } catch (error) {
      setToast({ type: 'error', message: error.data?.message || 'Failed to unpublish course' });
    }
  };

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

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    refetch();
  };

  const handleStatusFilter = (newStatus) => {
    setStatus(newStatus);
    setPage(1);
  };

  if (isLoading) {
    return (
      <RoleProtectedRoute allowedRoles={[ROLES.ADMIN]}>
        <div className="p-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Manage Courses</h1>
          <div className="animate-pulse">
            <div className="h-10 bg-gray-200 rounded mb-4"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-64 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </RoleProtectedRoute>
    );
  }

  if (error) {
    return (
      <RoleProtectedRoute allowedRoles={[ROLES.ADMIN]}>
        <div className="p-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Manage Courses</h1>
          <div className="text-center text-red-600">
            Error loading courses: {error.message}
          </div>
        </div>
      </RoleProtectedRoute>
    );
  }

  return (
    <RoleProtectedRoute allowedRoles={[ROLES.ADMIN]}>
      <div className="p-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Manage Courses</h1>

        {/* Search and Filter */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <form onSubmit={handleSearch} className="flex-1">
              <div className="relative">
                <FaSearch className="absolute left-3 top-3 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by course title..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </form>

            <div className="flex gap-2">
              <button
                onClick={() => handleStatusFilter('all')}
                className={`px-4 py-2 rounded-md ${
                  status === 'all'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                All
              </button>
              <button
                onClick={() => handleStatusFilter('published')}
                className={`px-4 py-2 rounded-md ${
                  status === 'published'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Published
              </button>
              <button
                onClick={() => handleStatusFilter('unpublished')}
                className={`px-4 py-2 rounded-md ${
                  status === 'unpublished'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Unpublished
              </button>
            </div>
          </div>
        </div>

        {/* Courses Grid */}
        {data?.courses && data.courses.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {data.courses.map((course) => (
                <div key={course._id} className="bg-white rounded-lg shadow-md overflow-hidden">
                  {course.thumbnail && (
                    <img
                      src={`${UPLOADS_BASE_URL}${course.thumbnail}`}
                      alt={course.title}
                      className="w-full h-48 object-cover"
                    />
                  )}
                  <div className="p-6">
                    <h3 className="text-xl font-semibold text-gray-900 mb-2 line-clamp-2">
                      {course.title}
                    </h3>
                    <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                      {course.description}
                    </p>

                    <div className="space-y-2 mb-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">Teacher:</span>
                        <span className="text-sm font-medium text-gray-900">
                          {course.teacherId?.name || 'Unknown'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">Category:</span>
                        <span className="text-sm font-medium text-gray-900">
                          {course.category.replace('-', ' ')}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">Price:</span>
                        <span className="text-sm font-medium text-gray-900">
                          ₹{course.price}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">Students:</span>
                        <span className="text-sm font-medium text-gray-900">
                          {course.enrollmentCount || 0}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mb-4">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        course.isPublished
                          ? 'bg-green-100 text-green-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {course.isPublished ? 'Published' : 'Unpublished'}
                      </span>
                      <span className="text-xs text-gray-500">
                        {new Date(course.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => setSelectedCourse(course)}
                        className="flex items-center gap-1 px-3 py-1 text-xs bg-blue-100 text-blue-800 rounded-md hover:bg-blue-200"
                        title="View Details"
                      >
                        <FaEye className="h-3 w-3" />
                        View
                      </button>
                      <button
                        onClick={() => {/* Handle edit */}}
                        className="flex items-center gap-1 px-3 py-1 text-xs bg-gray-100 text-gray-800 rounded-md hover:bg-gray-200"
                        title="Edit Course"
                      >
                        <FaEdit className="h-3 w-3" />
                        Edit
                      </button>
                      {course.isPublished ? (
                        <button
                          onClick={() => handleUnpublish(course._id)}
                          className="flex items-center gap-1 px-3 py-1 text-xs bg-yellow-100 text-yellow-800 rounded-md hover:bg-yellow-200"
                          title="Unpublish Course"
                        >
                          <FaLock className="h-3 w-3" />
                          Unpublish
                        </button>
                      ) : (
                        <button
                          onClick={() => handlePublish(course._id)}
                          className="flex items-center gap-1 px-3 py-1 text-xs bg-green-100 text-green-800 rounded-md hover:bg-green-200"
                          title="Publish Course"
                        >
                          <FaGlobe className="h-3 w-3" />
                          Publish
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(course._id)}
                        className="flex items-center gap-1 px-3 py-1 text-xs bg-red-100 text-red-800 rounded-md hover:bg-red-200"
                        title="Delete Course"
                      >
                        <FaTrash className="h-3 w-3" />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {data.totalPages > 1 && (
              <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6 mt-6 rounded-lg shadow-md">
                <div className="flex-1 flex justify-between sm:hidden">
                  <button
                    onClick={() => setPage(Math.max(1, page - 1))}
                    disabled={page === 1}
                    className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setPage(Math.min(data.totalPages, page + 1))}
                    disabled={page === data.totalPages}
                    className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
                <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm text-gray-700">
                      Showing page <span className="font-medium">{page}</span> of{' '}
                      <span className="font-medium">{data.totalPages}</span>
                    </p>
                  </div>
                  <div>
                    <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                      <button
                        onClick={() => setPage(Math.max(1, page - 1))}
                        disabled={page === 1}
                        className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                      >
                        <FaChevronLeft className="h-5 w-5" />
                      </button>
                      <button
                        onClick={() => setPage(Math.min(data.totalPages, page + 1))}
                        disabled={page === data.totalPages}
                        className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                      >
                        <FaChevronRight className="h-5 w-5" />
                      </button>
                    </nav>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <p className="text-gray-500 text-lg">No courses found.</p>
          </div>
        )}

        {/* Course Details Modal */}
        {selectedCourse && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white max-h-96 overflow-y-auto">
              <div className="mt-3">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-900">Course Details</h3>
                  <button
                    onClick={() => setSelectedCourse(null)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    ×
                  </button>
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Title</label>
                    <p className="text-sm text-gray-900">{selectedCourse.title}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Description</label>
                    <p className="text-sm text-gray-900">{selectedCourse.description}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Teacher</label>
                    <p className="text-sm text-gray-900">{selectedCourse.teacherId?.name || 'Unknown'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Category</label>
                    <p className="text-sm text-gray-900">{selectedCourse.category.replace('-', ' ')}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Price</label>
                    <p className="text-sm text-gray-900">₹{selectedCourse.price}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Status</label>
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      selectedCourse.isPublished
                        ? 'bg-green-100 text-green-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {selectedCourse.isPublished ? 'Published' : 'Unpublished'}
                    </span>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Enrolled Students</label>
                    <p className="text-sm text-gray-900">{selectedCourse.enrollmentCount || 0}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Created</label>
                    <p className="text-sm text-gray-900">
                      {new Date(selectedCourse.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            </div>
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

export default AdminManageCourses;