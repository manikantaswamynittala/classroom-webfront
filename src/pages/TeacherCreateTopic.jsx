import React, { useState, useEffect } from 'react';
import { useGetTeacherCoursesQuery } from '../redux/coursesApi';
import { useCreateTopicMutation, useGetSubjectsQuery, useGetChaptersQuery } from '../redux/academicApi';
import { useNavigate } from 'react-router-dom';
import { ROLES, ROUTES } from '../routes';
import Toast from '../components/Toast';

const TeacherCreateTopic = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    courseId: '',
    subjectId: '',
    chapterId: ''
  });
  const [toast, setToast] = useState(null);

  const { data: courses, isLoading: coursesLoading } = useGetTeacherCoursesQuery();
  const { data: subjects, isLoading: subjectsLoading } = useGetSubjectsQuery(
    formData.courseId,
    { skip: !formData.courseId }
  );
  const { data: chapters, isLoading: chaptersLoading } = useGetChaptersQuery(
    formData.subjectId,
    { skip: !formData.subjectId }
  );
  const [createTopic, { isLoading }] = useCreateTopicMutation();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
      // Reset dependent fields when parent changes
      ...(name === 'courseId' && { subjectId: '', chapterId: '' }),
      ...(name === 'subjectId' && { chapterId: '' })
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createTopic({
        chapterId: formData.chapterId,
        title: formData.title,
        description: formData.description
      }).unwrap();

      setToast({ type: 'success', message: 'Topic created successfully!' });
      setTimeout(() => navigate(ROUTES.TEACHER_DASHBOARD), 2000);
    } catch (error) {
      setToast({ type: 'error', message: error.data?.message || 'Failed to create topic' });
    }
  };

  if (coursesLoading) {
    return (
      <div className="p-6 max-w-2xl mx-auto">
        <div className="text-center">Loading courses...</div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Create Topic</h1>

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
                Select Chapter *
              </label>
              <select
                name="chapterId"
                value={formData.chapterId}
                onChange={handleChange}
                required
                disabled={!formData.subjectId || chaptersLoading}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
              >
                <option value="">
                  {formData.subjectId ? (chaptersLoading ? 'Loading chapters...' : 'Select a chapter') : 'Select a subject first'}
                </option>
                {chapters?.map(chapter => (
                  <option key={chapter._id} value={chapter._id}>
                    {chapter.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Topic Title *
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter topic title"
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
                placeholder="Enter topic description"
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
              disabled={isLoading || !formData.chapterId}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
            >
              {isLoading ? 'Creating...' : 'Create Topic'}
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
  );
};

export default TeacherCreateTopic;
