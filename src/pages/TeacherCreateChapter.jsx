import React, { useState, useEffect } from 'react';
import { useGetTeacherCoursesQuery } from '../redux/coursesApi';
import { useCreateChapterMutation, useGetSubjectsQuery } from '../redux/academicApi';
import { useNavigate } from 'react-router-dom';
import RoleProtectedRoute from '../components/RoleProtectedRoute';
import { ROLES, ROUTES } from '../routes';
import Toast from '../components/Toast';

const TeacherCreateChapter = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    courseId: '',
    subjectId: ''
  });
  const [toast, setToast] = useState(null);

  const { data: courses, isLoading: coursesLoading } = useGetTeacherCoursesQuery();
  const { data: subjects, isLoading: subjectsLoading } = useGetSubjectsQuery(
    formData.courseId,
    { skip: !formData.courseId }
  );
  const [createChapter, { isLoading }] = useCreateChapterMutation();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
      // Reset subject when course changes
      ...(name === 'courseId' && { subjectId: '' })
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createChapter({
        subjectId: formData.subjectId,
        title: formData.title,
        description: formData.description
      }).unwrap();

      setToast({ type: 'success', message: 'Chapter created successfully!' });
      setTimeout(() => navigate(ROUTES.TEACHER_DASHBOARD), 2000);
    } catch (error) {
      setToast({ type: 'error', message: error.data?.message || 'Failed to create chapter' });
    }
  };

  if (coursesLoading) {
    return (
      <RoleProtectedRoute allowedRoles={[ROLES.TEACHER]}>
        <div className="p-6 max-w-2xl mx-auto">
          <div className="text-center">Loading courses...</div>
        </div>
      </RoleProtectedRoute>
    );
  }

  return (
    <RoleProtectedRoute allowedRoles={[ROLES.TEACHER]}>
      <div className="p-6 max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Create Chapter</h1>

        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Course *
              </label>
              <select
                name="courseId"
                value={formData.courseId}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select a course</option>
                {courses?.map(course => (
                  <option key={course._id} value={course._id}>
                    {course.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Subject *
              </label>
              <select
                name="subjectId"
                value={formData.subjectId}
                onChange={handleChange}
                required
                disabled={!formData.courseId || subjectsLoading}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
              >
                <option value="">
                  {formData.courseId ? (subjectsLoading ? 'Loading subjects...' : 'Select a subject') : 'Select a course first'}
                </option>
                {subjects?.map(subject => (
                  <option key={subject._id} value={subject._id}>
                    {subject.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Chapter Title *
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter chapter title"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter chapter description"
              />
            </div>
          </div>

          <div className="mt-6 flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => navigate(ROUTES.TEACHER_DASHBOARD)}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading || !formData.subjectId}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
            >
              {isLoading ? 'Creating...' : 'Create Chapter'}
            </button>
          </div>
        </form>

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

export default TeacherCreateChapter;
