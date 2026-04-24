import React, { useState } from 'react';
import { useGetMyCoursesQuery } from '../redux/coursesApi';
import RoleProtectedRoute from '../components/RoleProtectedRoute';
import { ROLES, ROUTES } from '../routes';
import { useNavigate } from 'react-router-dom';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import { UPLOADS_BASE_URL } from '../redux/baseApi';

const StudentMyCourses = () => {
  const { data: courses, isLoading, error } = useGetMyCoursesQuery();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const handleViewCourse = (courseId) => {
    navigate(ROUTES.STUDENT_COURSE_DETAILS.replace(':courseId', courseId));
  };

  const handleContinueLearning = (courseId) => {
    navigate(ROUTES.STUDENT_COURSE_DETAILS.replace(':courseId', courseId));
  };

  // Filter courses based on search and category
  const filteredCourses = courses?.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         course.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || course.category === selectedCategory;
    return matchesSearch && matchesCategory;
  }) || [];

  // Calculate progress (mock data for now - would need to be calculated from lesson completion)
  const getCourseProgress = (course) => {
    // This would be calculated based on completed lessons vs total lessons
    return Math.floor(Math.random() * 100); // Mock progress
  };

  const getTotalLessons = (course) => {
    // This would be calculated from the course structure
    return course.totalLessons || Math.floor(Math.random() * 20) + 5; // Mock total lessons
  };

  if (isLoading) {
    return (
      <RoleProtectedRoute allowedRoles={[ROLES.STUDENT]}>
        <div className="p-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">My Courses</h1>
          <Loader />
        </div>
      </RoleProtectedRoute>
    );
  }

  if (error) {
    return (
      <RoleProtectedRoute allowedRoles={[ROLES.STUDENT]}>
        <div className="p-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">My Courses</h1>
          <div className="text-center text-red-600">
            Error loading courses: {error.data?.message || error.message}
          </div>
        </div>
      </RoleProtectedRoute>
    );
  }

  return (
    <RoleProtectedRoute allowedRoles={[ROLES.STUDENT]}>
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">My Courses</h1>
          <button
            onClick={() => navigate(ROUTES.STUDENT_COURSES)}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
          >
            All Courses
          </button>
        </div>

        {/* Search and Filter */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search courses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="sm:w-48">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Categories</option>
              <option value="programming">Programming</option>
              <option value="design">Design</option>
              <option value="business">Business</option>
              <option value="marketing">Marketing</option>
              <option value="data-science">Data Science</option>
            </select>
          </div>
        </div>

        {filteredCourses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map((course) => {
              const progress = getCourseProgress(course);
              const totalLessons = getTotalLessons(course);

              return (
                <div key={course._id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                  {course.thumbnail && (
                    <img
                      src={`${UPLOADS_BASE_URL}${course.thumbnail}`}
                      alt={course.title}
                      className="w-full h-48 object-cover"
                    />
                  )}
                  <div className="p-6">
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                      {course.title}
                    </h3>
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                      {course.description}
                    </p>

                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm text-gray-500">
                        {course.teacherId?.name || 'Unknown Teacher'}
                      </span>
                      <span className="text-sm text-gray-500">
                        {totalLessons} lessons
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="mb-4">
                      <div className="flex justify-between text-sm text-gray-600 mb-1">
                        <span>Progress</span>
                        <span>{progress}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${progress}%` }}
                        ></div>
                      </div>
                    </div>

                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleContinueLearning(course._id)}
                        className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors text-sm font-medium"
                      >
                        Continue Learning
                      </button>
                      <button
                        onClick={() => handleViewCourse(course._id)}
                        className="flex-1 bg-gray-200 text-gray-800 py-2 px-4 rounded-md hover:bg-gray-300 transition-colors text-sm font-medium"
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState
            title="No courses found"
            description={searchTerm || selectedCategory !== 'all'
              ? "Try adjusting your search or filter criteria."
              : "You haven't enrolled in any courses yet."
            }
            actionText={searchTerm || selectedCategory !== 'all' ? "Clear filters" : "Browse courses"}
            onAction={() => {
              if (searchTerm || selectedCategory !== 'all') {
                setSearchTerm('');
                setSelectedCategory('all');
              } else {
                navigate(ROUTES.STUDENT_COURSES);
              }
            }}
          />
        )}
      </div>
    </RoleProtectedRoute>
  );
};

export default StudentMyCourses;