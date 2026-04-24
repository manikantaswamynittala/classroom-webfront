import React, { useState } from 'react';
import { useCreateLiveClassMutation, useGetTeacherLiveClassesQuery } from '../redux/academicApi';
import { useGetTeacherSubjectsQuery } from '../redux/teacherApi';
import RoleProtectedRoute from '../components/RoleProtectedRoute';
import { ROLES } from '../routes';
import Toast from '../components/Toast';

const TeacherScheduleLiveClass = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    classId: '',
    subjectId: '',
    scheduledAt: '',
    duration: '',
    meetingUrl: '',
    platform: 'zoom'
  });
  const [toast, setToast] = useState(null);

  const { data: teacherSubjects, isLoading: teacherSubjectsLoading } = useGetTeacherSubjectsQuery();
  const { data: liveClasses, refetch } = useGetTeacherLiveClassesQuery();
  const [createLiveClass, { isLoading }] = useCreateLiveClassMutation();

  const teacherClasses = teacherSubjects
    ? teacherSubjects.reduce((classes, subject) => {
        const classItem = subject.class;
        if (!classItem) return classes;
        if (!classes.some((existingClass) => existingClass._id === classItem._id)) {
          classes.push(classItem);
        }
        return classes;
      }, [])
    : [];

  const availableSubjects = teacherSubjects?.filter(
    (subject) => subject.class?._id === formData.classId
  ) || [];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      ...(name === 'classId' ? { subjectId: '' } : {}),
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Convert date-time string to Date object
      const scheduledAt = new Date(formData.scheduledAt);

      await createLiveClass({
        ...formData,
        scheduledAt: scheduledAt.toISOString()
      }).unwrap();

      setToast({ type: 'success', message: 'Live class scheduled successfully!' });
      
      // Force refetch to update the live classes list
      setTimeout(() => {
        refetch();
      }, 500);

      setFormData({
        title: '',
        description: '',
        classId: '',
        subjectId: '',
        scheduledAt: '',
        duration: '',
        meetingUrl: '',
        platform: 'zoom'
      });
    } catch (error) {
      console.error('Error creating live class:', error);
      setToast({ type: 'error', message: error.data?.message || 'Failed to schedule live class' });
    }
  };

  if (teacherSubjectsLoading) {
    return (
      <RoleProtectedRoute allowedRoles={[ROLES.TEACHER]}>
        <div className="p-6 max-w-4xl mx-auto">
          <div className="text-center">Loading live class setup...</div>
        </div>
      </RoleProtectedRoute>
    );
  }

  return (
    <RoleProtectedRoute allowedRoles={[ROLES.TEACHER]}>
      <div className="p-6 max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Schedule Live Class</h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Schedule Form */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Schedule New Class</h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Class Title *
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter class title"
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
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter class description"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Class *
                </label>
                <select
                  name="classId"
                  value={formData.classId}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select a class</option>
                  {teacherClasses.map((classItem) => (
                    <option key={classItem._id} value={classItem._id}>
                      Class {classItem.name} - Section {classItem.section}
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
                  disabled={!formData.classId}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:text-gray-500"
                >
                  <option value="">
                    {formData.classId ? 'Select a subject' : 'Select a class first'}
                  </option>
                  {availableSubjects.map((subject) => (
                    <option key={subject._id} value={subject._id}>
                      {subject.title}
                    </option>
                  ))}
                </select>
                {formData.classId && availableSubjects.length === 0 && (
                  <p className="mt-2 text-sm text-amber-600">
                    No subjects are assigned to you for this class yet.
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Scheduled Time *
                </label>
                <input
                  type="datetime-local"
                  name="scheduledAt"
                  value={formData.scheduledAt}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Duration (minutes) *
                </label>
                <input
                  type="number"
                  name="duration"
                  value={formData.duration}
                  onChange={handleChange}
                  required
                  min="15"
                  max="480"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="60"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Platform
                </label>
                <select
                  name="platform"
                  value={formData.platform}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="zoom">Zoom</option>
                  <option value="google_meet">Google Meet</option>
                  <option value="microsoft_teams">Microsoft Teams</option>
                  <option value="custom">Custom</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Meeting URL *
                </label>
                <input
                  type="url"
                  name="meetingUrl"
                  value={formData.meetingUrl}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="https://zoom.us/j/123456789"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
              >
                {isLoading ? 'Scheduling...' : 'Schedule Class'}
              </button>
            </form>
          </div>

          {/* Upcoming Classes */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Upcoming Live Classes</h2>

            <div className="space-y-4">
              {liveClasses && liveClasses.length > 0 ? (
                liveClasses
                  .filter(liveClass => new Date(liveClass.scheduledAt) > new Date())
                  .sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt))
                  .map(liveClass => (
                    <div key={liveClass._id} className="border border-gray-200 rounded-lg p-4">
                      <h3 className="font-medium text-gray-900">{liveClass.title}</h3>
                      <p className="text-sm text-gray-600 mt-1">{liveClass.description}</p>
                      <div className="mt-2 text-sm text-gray-500">
                        <p>Class: {liveClass.classId ? `${liveClass.classId.name} - ${liveClass.classId.section}` : 'N/A'}</p>
                        <p>Subject: {liveClass.subjectId?.name || 'N/A'}</p>
                        <p>Scheduled: {new Date(liveClass.scheduledAt).toLocaleString()}</p>
                        <p>Duration: {liveClass.duration} minutes</p>
                        <p>Platform: {liveClass.platform}</p>
                      </div>
                      <a
                        href={liveClass.meetingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block mt-2 px-3 py-1 bg-green-600 text-white text-sm rounded-md hover:bg-green-700"
                      >
                        Join Meeting
                      </a>
                    </div>
                  ))
              ) : (
                <p className="text-gray-500 text-center py-4">No upcoming live classes scheduled</p>
              )}
            </div>
          </div>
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

export default TeacherScheduleLiveClass;

