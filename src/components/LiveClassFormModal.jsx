import React, { useState, useEffect } from 'react';
import { useGetCoursesQuery } from '../redux/coursesApi.js';
import { useGetSubjectsQuery } from '../redux/academicApi.js';
import { useGetTopicsQuery } from '../redux/academicApi.js';
import { useCreateLiveClassMutation, useUpdateLiveClassMutation } from '../redux/academicApi.js';

const LiveClassFormModal = ({ liveClass, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    title: '',
    courseId: '',
    subjectId: '',
    topicId: '',
    teacherId: '',
    platform: 'zoom',
    meetingUrl: '',
    scheduledAt: '',
    startTime: '',
    endTime: '',
    description: '',
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: coursesData } = useGetCoursesQuery();
  const { data: subjects } = useGetSubjectsQuery(formData.courseId, { skip: !formData.courseId });
  const { data: topics } = useGetTopicsQuery(formData.subjectId, { skip: !formData.subjectId });
  const [createLiveClass] = useCreateLiveClassMutation();
  const [updateLiveClass] = useUpdateLiveClassMutation();

  // Extract courses array from response
  const courses = Array.isArray(coursesData) ? coursesData : coursesData?.courses || [];

  useEffect(() => {
    if (liveClass) {
      // Populate form with existing data
      const scheduledDate = new Date(liveClass.scheduledAt);
      const endTime = new Date(scheduledDate.getTime() + liveClass.duration * 60000);

      setFormData({
        title: liveClass.title || '',
        courseId: liveClass.courseId?._id || '',
        subjectId: liveClass.subjectId || '',
        topicId: liveClass.topicId || '',
        teacherId: liveClass.teacherId?._id || '',
        platform: liveClass.platform || 'zoom',
        meetingUrl: liveClass.meetingUrl || '',
        scheduledAt: scheduledDate.toISOString().split('T')[0],
        startTime: scheduledDate.toTimeString().slice(0, 5),
        endTime: endTime.toTimeString().slice(0, 5),
        description: liveClass.description || '',
      });
    }
  }, [liveClass]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear related fields when course changes
    if (name === 'courseId') {
      setFormData(prev => ({
        ...prev,
        subjectId: '',
        topicId: '',
        teacherId: '',
      }));
    }
    // Clear topic when subject changes
    if (name === 'subjectId') {
      setFormData(prev => ({
        ...prev,
        topicId: '',
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.courseId) newErrors.courseId = 'Course is required';
    if (!formData.subjectId) newErrors.subjectId = 'Subject is required';
    if (!formData.topicId) newErrors.topicId = 'Topic is required';
    if (!formData.teacherId) newErrors.teacherId = 'Teacher is required';
    if (!formData.scheduledAt) newErrors.scheduledAt = 'Date is required';
    if (!formData.startTime) newErrors.startTime = 'Start time is required';
    if (!formData.endTime) newErrors.endTime = 'End time is required';

    // Validate time
    if (formData.startTime && formData.endTime) {
      const start = new Date(`2000-01-01T${formData.startTime}`);
      const end = new Date(`2000-01-01T${formData.endTime}`);
      if (end <= start) {
        newErrors.endTime = 'End time must be after start time';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      // Combine date and time
      const scheduledAt = new Date(`${formData.scheduledAt}T${formData.startTime}`);
      const endTime = new Date(`${formData.scheduledAt}T${formData.endTime}`);
      const duration = Math.round((endTime - scheduledAt) / (1000 * 60)); // in minutes

      const submitData = {
        title: formData.title,
        courseId: formData.courseId,
        subjectId: formData.subjectId,
        topicId: formData.topicId,
        description: formData.description,
        scheduledAt: scheduledAt.toISOString(),
        duration,
        meetingUrl: formData.meetingUrl,
        platform: formData.platform,
      };

      if (liveClass) {
        // Update existing
        await updateLiveClass({ id: liveClass._id, ...submitData }).unwrap();
      } else {
        // Create new
        await createLiveClass(submitData).unwrap();
      }

      onSuccess();
    } catch (error) {
      console.error('Error saving live class:', error);
      setErrors({ submit: error.data?.message || 'Failed to save live class' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Get teachers from selected course
  const selectedCourse = courses?.find(course => course._id === formData.courseId);
  const availableTeachers = selectedCourse?.teacherId ? [selectedCourse.teacherId] : [];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {errors.submit && (
        <div className="bg-red-50 border border-red-200 rounded p-3">
          <p className="text-red-600 text-sm">{errors.submit}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Title */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Class Title *
          </label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleInputChange}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.title ? 'border-red-300' : 'border-gray-300'
            }`}
            placeholder="Enter class title"
          />
          {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title}</p>}
        </div>

        {/* Course */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Course *
          </label>
          <select
            name="courseId"
            value={formData.courseId}
            onChange={handleInputChange}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.courseId ? 'border-red-300' : 'border-gray-300'
            }`}
          >
            <option value="">Select Course</option>
            {courses?.map(course => (
              <option key={course._id} value={course._id}>
                {course.title}
              </option>
            ))}
          </select>
          {errors.courseId && <p className="text-red-500 text-sm mt-1">{errors.courseId}</p>}
        </div>

        {/* Subject */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Subject *
          </label>
          <select
            name="subjectId"
            value={formData.subjectId}
            onChange={handleInputChange}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.subjectId ? 'border-red-300' : 'border-gray-300'
            }`}
            disabled={!formData.courseId}
          >
            <option value="">Select Subject</option>
            {subjects?.map(subject => (
              <option key={subject._id} value={subject._id}>
                {subject.title}
              </option>
            ))}
          </select>
          {errors.subjectId && <p className="text-red-500 text-sm mt-1">{errors.subjectId}</p>}
        </div>

        {/* Topic */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Topic *
          </label>
          <select
            name="topicId"
            value={formData.topicId}
            onChange={handleInputChange}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.topicId ? 'border-red-300' : 'border-gray-300'
            }`}
            disabled={!formData.subjectId}
          >
            <option value="">Select Topic</option>
            {topics?.map(topic => (
              <option key={topic._id} value={topic._id}>
                {topic.title}
              </option>
            ))}
          </select>
          {errors.topicId && <p className="text-red-500 text-sm mt-1">{errors.topicId}</p>}
        </div>

        {/* Teacher */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Teacher *
          </label>
          <select
            name="teacherId"
            value={formData.teacherId}
            onChange={handleInputChange}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.teacherId ? 'border-red-300' : 'border-gray-300'
            }`}
            disabled={!formData.courseId}
          >
            <option value="">Select Teacher</option>
            {availableTeachers.map(teacher => (
              <option key={teacher._id} value={teacher._id}>
                {teacher.name}
              </option>
            ))}
          </select>
          {errors.teacherId && <p className="text-red-500 text-sm mt-1">{errors.teacherId}</p>}
        </div>

        {/* Platform */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Meeting Platform
          </label>
          <select
            name="platform"
            value={formData.platform}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="zoom">Zoom</option>
            <option value="google_meet">Google Meet</option>
            <option value="microsoft_teams">Microsoft Teams</option>
            <option value="custom">Custom</option>
          </select>
        </div>

        {/* Meeting URL */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Meeting Link
          </label>
          <input
            type="url"
            name="meetingUrl"
            value={formData.meetingUrl}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="https://..."
          />
        </div>

        {/* Scheduled Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Scheduled Date *
          </label>
          <input
            type="date"
            name="scheduledAt"
            value={formData.scheduledAt}
            onChange={handleInputChange}
            min={new Date().toISOString().split('T')[0]}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.scheduledAt ? 'border-red-300' : 'border-gray-300'
            }`}
          />
          {errors.scheduledAt && <p className="text-red-500 text-sm mt-1">{errors.scheduledAt}</p>}
        </div>

        {/* Start Time */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Start Time *
          </label>
          <input
            type="time"
            name="startTime"
            value={formData.startTime}
            onChange={handleInputChange}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.startTime ? 'border-red-300' : 'border-gray-300'
            }`}
          />
          {errors.startTime && <p className="text-red-500 text-sm mt-1">{errors.startTime}</p>}
        </div>

        {/* End Time */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            End Time *
          </label>
          <input
            type="time"
            name="endTime"
            value={formData.endTime}
            onChange={handleInputChange}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.endTime ? 'border-red-300' : 'border-gray-300'
            }`}
          />
          {errors.endTime && <p className="text-red-500 text-sm mt-1">{errors.endTime}</p>}
        </div>

        {/* Description */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter class description"
          />
        </div>
      </div>

      {/* Form Actions */}
      <div className="flex justify-end space-x-3 pt-6 border-t">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
          disabled={isSubmitting}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Saving...' : (liveClass ? 'Update Class' : 'Create Class')}
        </button>
      </div>
    </form>
  );
};

export default LiveClassFormModal;
