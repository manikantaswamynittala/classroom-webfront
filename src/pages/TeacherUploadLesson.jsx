import React, { useState, useEffect } from 'react';
import { useGetTeacherCoursesQuery } from '../redux/coursesApi';
import { useCreateLessonMutation, useUploadLessonFileMutation, useGetSubjectsQuery, useGetChaptersQuery, useGetTopicsQuery } from '../redux/academicApi';
import { useNavigate } from 'react-router-dom';
import RoleProtectedRoute from '../components/RoleProtectedRoute';
import { ROLES } from '../routes';
import Toast from '../components/Toast';

const TeacherUploadLesson = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    lessonType: 'video',
    videoUrl: '',
    pdfUrl: '',
    notes: '',
    duration: '',
    order: '',
    isFreePreview: false,
    courseId: '',
    subjectId: '',
    chapterId: '',
    topicId: ''
  });
  const [videoFile, setVideoFile] = useState(null);
  const [pdfFile, setPdfFile] = useState(null);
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
  const [createLesson, { isLoading }] = useCreateLessonMutation();
  const [uploadFile] = useUploadLessonFileMutation();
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

  const handleFileChange = (e, fileType) => {
    const file = e.target.files[0];
    if (fileType === 'video') {
      setVideoFile(file);
    } else if (fileType === 'pdf') {
      setPdfFile(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      let videoUrl = formData.videoUrl;
      let pdfUrl = formData.pdfUrl;

      // Upload video file if selected
      if (videoFile && formData.lessonType === 'video') {
        const formDataVideo = new FormData();
        formDataVideo.append('file', videoFile);
        const uploadResult = await uploadFile({ topicId: formData.topicId, formData: formDataVideo }).unwrap();
        videoUrl = uploadResult.fileUrl;
      }

      // Upload PDF file if selected
      if (pdfFile && (formData.lessonType === 'pdf' || formData.lessonType === 'notes')) {
        const formDataPdf = new FormData();
        formDataPdf.append('file', pdfFile);
        const uploadResult = await uploadFile({ topicId: formData.topicId, formData: formDataPdf }).unwrap();
        pdfUrl = uploadResult.fileUrl;
      }

      const lessonData = {
        title: formData.title,
        description: formData.description,
        lessonType: formData.lessonType,
        videoUrl,
        pdfUrl,
        notes: formData.notes,
        duration: parseInt(formData.duration) || 0,
        order: parseInt(formData.order) || 0,
        isFreePreview: formData.isFreePreview
      };

      await createLesson({
        topicId: formData.topicId,
        ...lessonData
      }).unwrap();

      setToast({ type: 'success', message: 'Lesson uploaded successfully!' });
      setTimeout(() => navigate('/teacher/dashboard'), 2000);
    } catch (error) {
      setToast({ type: 'error', message: error.data?.message || 'Failed to upload lesson' });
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
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Upload Lesson</h1>

        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Course Selection */}
            <div className="md:col-span-2">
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

            {/* Subject Selection */}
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

            {/* Chapter Selection */}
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

            {/* Topic Selection */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Topic *
              </label>
              <select
                name="topicId"
                value={formData.topicId}
                onChange={handleChange}
                required
                disabled={!formData.chapterId || topicsLoading}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
              >
                <option value="">
                  {formData.chapterId ? (topicsLoading ? 'Loading topics...' : 'Select a topic') : 'Select a chapter first'}
                </option>
                {topics?.map(topic => (
                  <option key={topic._id} value={topic._id}>
                    {topic.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Lesson Details */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Lesson Title *
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter lesson title"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter lesson description"
              />
            </div>

            {/* Lesson Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Lesson Type *
              </label>
              <select
                name="lessonType"
                value={formData.lessonType}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="video">Video</option>
                <option value="pdf">PDF Notes</option>
                <option value="notes">Text Notes</option>
                <option value="assignment">Assignment</option>
              </select>
            </div>

            {/* File Uploads based on type */}
            {formData.lessonType === 'video' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Video File
                </label>
                <input
                  type="file"
                  accept="video/*"
                  onChange={(e) => handleFileChange(e, 'video')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <p className="text-sm text-gray-500 mt-1">Or enter video URL:</p>
                <input
                  type="url"
                  name="videoUrl"
                  value={formData.videoUrl}
                  onChange={handleChange}
                  placeholder="https://example.com/video.mp4"
                  className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}

            {(formData.lessonType === 'pdf' || formData.lessonType === 'notes') && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  PDF File
                </label>
                <input
                  type="file"
                  accept=".pdf"
                  onChange={(e) => handleFileChange(e, 'pdf')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <p className="text-sm text-gray-500 mt-1">Or enter PDF URL:</p>
                <input
                  type="url"
                  name="pdfUrl"
                  value={formData.pdfUrl}
                  onChange={handleChange}
                  placeholder="https://example.com/notes.pdf"
                  className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}

            {/* Text Notes */}
            {formData.lessonType === 'notes' && (
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Text Notes
                </label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  rows={6}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter your lesson notes here..."
                />
              </div>
            )}

            {/* Duration and Order */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Duration (minutes)
              </label>
              <input
                type="number"
                name="duration"
                value={formData.duration}
                onChange={handleChange}
                min="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="30"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Order
              </label>
              <input
                type="number"
                name="order"
                value={formData.order}
                onChange={handleChange}
                min="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="1"
              />
            </div>

            {/* Free Preview */}
            <div className="md:col-span-2">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="isFreePreview"
                  checked={formData.isFreePreview}
                  onChange={handleChange}
                  className="mr-2"
                />
                <span className="text-sm font-medium text-gray-700">Free Preview</span>
              </label>
            </div>
          </div>

          <div className="mt-6 flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => navigate('/teacher/dashboard')}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading || !formData.topicId}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
            >
              {isLoading ? 'Uploading...' : 'Upload Lesson'}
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

export default TeacherUploadLesson;
