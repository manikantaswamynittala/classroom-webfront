import React, { useState, useMemo } from 'react';
import { useGetCoursesQuery, useEnrollInCourseMutation, useGetMyCoursesQuery } from '../redux/coursesApi';
import RoleProtectedRoute from '../components/RoleProtectedRoute';
import { ROLES, ROUTES } from '../routes';
import { useNavigate } from 'react-router-dom';
import Toast from '../components/Toast';
import { UPLOADS_BASE_URL } from '../redux/baseApi';
import EmptyState from '../components/EmptyState';

const StudentCourses = () => {
  const { data: coursesData, isLoading, error } = useGetCoursesQuery();
  const { data: enrolledCourses } = useGetMyCoursesQuery();
  const [enrollInCourse] = useEnrollInCourseMutation();
  const navigate = useNavigate();
  const [toast, setToast] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedLevel, setSelectedLevel] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [enrollingCourseId, setEnrollingCourseId] = useState(null);
  const itemsPerPage = 9;

  // Extract courses array from response
  const courses = Array.isArray(coursesData) ? coursesData : coursesData?.courses || [];

  // Get set of enrolled course IDs for quick lookup
  const enrolledCourseIds = useMemo(() => {
    const enrolled = Array.isArray(enrolledCourses) ? enrolledCourses : [];
    return new Set(enrolled.map(c => c?._id).filter(Boolean));
  }, [enrolledCourses]);

  const handleEnroll = async (courseId, e) => {
    e.stopPropagation();
    
    // Check if already enrolled
    if (enrolledCourseIds.has(courseId)) {
      setToast({ type: 'info', message: 'You are already enrolled in this course!' });
      return;
    }

    setEnrollingCourseId(courseId);
    try {
      await enrollInCourse(courseId).unwrap();
      setToast({ type: 'success', message: 'Enrolled successfully! Redirecting to your courses...' });
      setTimeout(() => {
        navigate(ROUTES.STUDENT_MY_COURSES);
      }, 1500);
    } catch (error) {
      setToast({ type: 'error', message: error.data?.message || 'Failed to enroll. Please try again.' });
    } finally {
      setEnrollingCourseId(null);
    }
  };

  const handleViewCourse = (courseId) => {
    navigate(ROUTES.STUDENT_COURSE_DETAILS.replace(':courseId', courseId));
  };

  // Filter and sort courses
  const filteredAndSortedCourses = useMemo(() => {
    let filtered = [...courses];

    // Search filter
    if (searchTerm && searchTerm.trim()) {
      filtered = filtered.filter(course => {
        const title = course?.title?.toLowerCase() || '';
        const description = course?.description?.toLowerCase() || '';
        const searchLower = searchTerm.toLowerCase();
        return title.includes(searchLower) || description.includes(searchLower);
      });
    }

    // Category filter
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(course => course?.category === selectedCategory);
    }

    // Level filter
    if (selectedLevel !== 'all') {
      filtered = filtered.filter(course => course?.level === selectedLevel);
    }

    // Sorting
    const sorted = [...filtered];
    switch (sortBy) {
      case 'price-low':
        sorted.sort((a, b) => (a?.price || 0) - (b?.price || 0));
        break;
      case 'price-high':
        sorted.sort((a, b) => (b?.price || 0) - (a?.price || 0));
        break;
      case 'title':
        sorted.sort((a, b) => (a?.title || '').localeCompare(b?.title || ''));
        break;
      case 'lessons':
        sorted.sort((a, b) => (b?.totalLessons || 0) - (a?.totalLessons || 0));
        break;
      case 'newest':
      default:
        sorted.sort((a, b) => {
          const dateB = b?.createdAt ? new Date(b.createdAt) : 0;
          const dateA = a?.createdAt ? new Date(a.createdAt) : 0;
          return dateB - dateA;
        });
        break;
    }

    return sorted;
  }, [courses, searchTerm, selectedCategory, selectedLevel, sortBy]);

  // Pagination
  const paginatedCourses = useMemo(() => {
    const startIdx = (currentPage - 1) * itemsPerPage;
    return filteredAndSortedCourses.slice(startIdx, startIdx + itemsPerPage);
  }, [filteredAndSortedCourses, currentPage]);

  const totalPages = Math.ceil(filteredAndSortedCourses.length / itemsPerPage);

  // Get unique categories and levels
  const categories = useMemo(() => {
    const uniqueCategories = new Set(courses.map(c => c?.category).filter(Boolean));
    return Array.from(uniqueCategories).sort();
  }, [courses]);

  const levels = useMemo(() => {
    const uniqueLevels = new Set(courses.map(c => c?.level).filter(Boolean));
    return Array.from(uniqueLevels).sort();
  }, [courses]);

  if (isLoading) {
    return (
      <RoleProtectedRoute allowedRoles={[ROLES.STUDENT]}>
        <div className="p-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Browse All Courses</h1>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="h-40 bg-gray-200 animate-pulse"></div>
                <div className="p-6">
                  <div className="h-4 bg-gray-200 rounded mb-2 animate-pulse"></div>
                  <div className="h-3 bg-gray-200 rounded mb-4 animate-pulse"></div>
                  <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </RoleProtectedRoute>
    );
  }

  if (error) {
    return (
      <RoleProtectedRoute allowedRoles={[ROLES.STUDENT]}>
        <div className="p-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Browse All Courses</h1>
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <p className="text-red-600">Error loading courses: {error.data?.message || error.message}</p>
          </div>
        </div>
      </RoleProtectedRoute>
    );
  }

  return (
    <RoleProtectedRoute allowedRoles={[ROLES.STUDENT]}>
      <div className="p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Browse All Courses</h1>
          <p className="text-gray-600">
            {filteredAndSortedCourses.length > 0
              ? `Showing ${(currentPage - 1) * itemsPerPage + 1}-${Math.min(currentPage * itemsPerPage, filteredAndSortedCourses.length)} of ${filteredAndSortedCourses.length} courses`
              : 'No courses available'}
          </p>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <input
            type="text"
            placeholder="Search courses by title or description..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          />
        </div>

        {/* Filters and Sorting */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            >
              <option value="all">All Categories</option>
              {categories.map(category => (
                <option key={category} value={category}>
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Level</label>
            <select
              value={selectedLevel}
              onChange={(e) => {
                setSelectedLevel(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            >
              <option value="all">All Levels</option>
              {levels.map(level => (
                <option key={level} value={level}>
                  {level.charAt(0).toUpperCase() + level.slice(1)}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            >
              <option value="newest">Newest First</option>
              <option value="title">Title (A-Z)</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="lessons">Most Lessons</option>
            </select>
          </div>
        </div>

        {/* Courses Grid */}
        {paginatedCourses.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {paginatedCourses.map((course) => (
                <div
                  key={course._id}
                  className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => handleViewCourse(course._id)}
                >
                  {/* Course Thumbnail */}
                  <div className="relative h-48 bg-gray-200 overflow-hidden">
                    {course.thumbnail && (
                      <img
                        src={`${UPLOADS_BASE_URL}${course.thumbnail}`}
                        alt={course.title}
                        className="w-full h-full object-cover hover:scale-105 transition-transform"
                      />
                    )}
                    <div className="absolute top-3 right-3 bg-blue-600 text-white px-2 py-1 rounded text-xs font-semibold">
                      {course.level}
                    </div>
                  </div>

                  <div className="p-6">
                    {/* Course Title */}
                    <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
                      {course.title}
                    </h3>

                    {/* Course Description */}
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                      {course.description}
                    </p>

                    {/* Course Meta */}
                    <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-200">
                      <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                        {course.category.charAt(0).toUpperCase() + course.category.slice(1)}
                      </span>
                      <span className="text-xs text-gray-500">
                        {course.totalLessons} lessons
                      </span>
                    </div>

                    {/* Price and Actions */}
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-bold text-blue-600">
                        ₹{course.price}
                      </span>
                    </div>

                    {/* Buttons */}
                    <div className="flex gap-2 mt-4">
                      <button
                        onClick={(e) => handleEnroll(course._id, e)}
                        disabled={enrolledCourseIds.has(course._id) || enrollingCourseId === course._id}
                        className={`flex-1 py-2 px-4 rounded-md font-medium transition-colors ${
                          enrolledCourseIds.has(course._id)
                            ? 'bg-green-100 text-green-700 cursor-default'
                            : enrollingCourseId === course._id
                            ? 'bg-blue-400 text-white cursor-wait'
                            : 'bg-blue-600 text-white hover:bg-blue-700'
                        }`}
                      >
                        {enrolledCourseIds.has(course._id)
                          ? '✓ Enrolled'
                          : enrollingCourseId === course._id
                          ? 'Enrolling...'
                          : 'Enroll Now'}
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleViewCourse(course._id);
                        }}
                        className="flex-1 bg-gray-100 text-gray-800 py-2 px-4 rounded-md hover:bg-gray-200 transition-colors font-medium"
                      >
                        Details
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-8">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Previous
                </button>

                <div className="flex gap-2">
                  {[...Array(totalPages)].map((_, idx) => {
                    const pageNum = idx + 1;
                    // Show first page, last page, current page, and pages around current
                    if (
                      pageNum === 1 ||
                      pageNum === totalPages ||
                      (pageNum >= currentPage - 1 && pageNum <= currentPage + 1)
                    ) {
                      return (
                        <button
                          key={pageNum}
                          onClick={() => setCurrentPage(pageNum)}
                          className={`px-4 py-2 rounded-lg transition-colors ${
                            currentPage === pageNum
                              ? 'bg-blue-600 text-white'
                              : 'border border-gray-300 hover:bg-gray-50'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    }
                    // Show ellipsis
                    if (
                      (pageNum === 2 && currentPage > 3) ||
                      (pageNum === totalPages - 1 && currentPage < totalPages - 2)
                    ) {
                      return <span key={pageNum}>...</span>;
                    }
                    return null;
                  })}
                </div>

                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                </button>
              </div>
            )}
          </>
        ) : (
          <EmptyState
            title="No Courses Found"
            description="Try adjusting your search or filters to find courses."
          />
        )}

        {/* Toast Notification */}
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

export default StudentCourses;