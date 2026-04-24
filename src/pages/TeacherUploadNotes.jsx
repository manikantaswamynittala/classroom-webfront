import React, { useState } from 'react';
import { useGetTeacherCoursesQuery } from '../redux/coursesApi';
import { useCreateLessonMutation, useGetSubjectsQuery, useGetChaptersQuery, useGetTopicsQuery } from '../redux/academicApi';
import { useNavigate } from 'react-router-dom';
import RoleProtectedRoute from '../components/RoleProtectedRoute';
import { ROLES } from '../routes';
import Toast from '../components/Toast';

const TeacherUploadNotes = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    notes: '',
    courseId: '',
    subjectId: '',
    chapterId: '',
    topicId: '',
    order: '',
    isFreePreview: false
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
  const { data: topics, isLoading: topicsLoading } = useGetTopicsQuery(
    formData.chapterId,
    { skip: !formData.chapterId }
  );
  const [createLesson, { isLoading: isCreating }] = useCreateLessonMutation();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
      // Reset dependent fields when parent changes
      ...(name === 'courseId' && { subjectId: '', chapterId: '', topicId: '' }),
      ...(name === 'subjectId' && { chapterId: '', topicId: '' }),
      ...(name === 'chapterId' && { topicId: '' })
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (!formData.title || !formData.topicId || !formData.notes) {
        setToast({ type: 'error', message: 'Please fill in all required fields' });
        return;
      }

      const lessonData = {
        title: formData.title,
        description: formData.description,
        lessonType: 'notes',
        notes: formData.notes,
        order: parseInt(formData.order) || 0,
        isFreePreview: formData.isFreePreview
      };

      await createLesson({
        topicId: formData.topicId,
        ...lessonData
      }).unwrap();

      setToast({ type: 'success', message: 'Notes uploaded successfully!' });
      
      // Reset form
      setFormData({
        title: '',
        description: '',
        notes: '',
        courseId: '',
        subjectId: '',
        chapterId: '',
        topicId: '',
        order: '',
        isFreePreview: false
      });

      // Optionally navigate back
      setTimeout(() => {
        navigate('/teacher/dashboard');
      }, 2000);
    } catch (error) {
      console.error('Error uploading notes:', error);
      setToast({ type: 'error', message: error.data?.message || 'Failed to upload notes' });
    }
  };

  if (coursesLoading) {
    return (
      <RoleProtectedRoute allowedRoles={[ROLES.TEACHER]}>
        <div className="p-6 max-w-4xl mx-auto">
          <div className="text-center">Loading courses...</div>
        </div>
      </RoleProtectedRoute>
    );
  }

  return (
    <RoleProtectedRoute allowedRoles={[ROLES.TEACHER]}>
      <div className="p-6 max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Upload Notes</h1>

        <div className="bg-white rounded-lg shadow-md p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notes Title *
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="e.g., Algebra Basics"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Add a brief description of these notes"
              />
            </div>

            {/* Course Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Course *
              </label>
              <select
                name="courseId"
                value={formData.courseId}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Choose a course</option>
                {courses?.map(course => (
                  <option key={course._id} value={course._id}>
                    {course.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Subject Selection */}
            {formData.courseId && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Subject *
                </label>
                <select
                  name="subjectId"
                  value={formData.subjectId}
                  onChange={handleChange}
                  required
                  disabled={subjectsLoading}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
                >
                  <option value="">Choose a subject</option>
                  {subjects?.map(subject => (
                    <option key={subject._id} value={subject._id}>
                      {subject.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Chapter Selection */}
            {formData.subjectId && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Chapter *
                </label>
                <select
                  name="chapterId"
                  value={formData.chapterId}
                  onChange={handleChange}
                  required
                  disabled={chaptersLoading}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
                >
                  <option value="">Choose a chapter</option>
                  {chapters?.map(chapter => (
                    <option key={chapter._id} value={chapter._id}>
                      {chapter.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Topic Selection */}
            {formData.chapterId && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Topic *
                </label>
                <select
                  name="topicId"
                  value={formData.topicId}
                  onChange={handleChange}
                  required
                  disabled={topicsLoading}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
                >
                  <option value="">Choose a topic</option>
                  {topics?.map(topic => (
                    <option key={topic._id} value={topic._id}>
                      {topic.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Notes Content */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notes Content *
              </label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                required
                rows={10}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono"
                placeholder="Paste your notes content here..."
              />
            </div>

            {/* Order */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Display Order
              </label>
              <input
                type="number"
                name="order"
                value={formData.order}
                onChange={handleChange}
                min="0"
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="0"
              />
              <p className="text-xs text-gray-500 mt-1">Lower numbers appear first</p>
            </div>

            {/* Free Preview */}
            <div className="flex items-center">
              <input
                type="checkbox"
                name="isFreePreview"
                checked={formData.isFreePreview}
                onChange={handleChange}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label className="ml-2 block text-sm text-gray-700">
                Make this a free preview for non-enrolled students
              </label>
            </div>

            {/* Submit Button */}
            <div className="flex space-x-4">
              <button
                type="submit"
                disabled={isCreating}
                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 font-medium"
              >
                {isCreating ? 'Uploading Notes...' : 'Upload Notes'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/teacher/dashboard')}
                className="flex-1 bg-gray-300 text-gray-800 py-2 px-4 rounded-md hover:bg-gray-400 transition-colors font-medium"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>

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

export default TeacherUploadNotes;
