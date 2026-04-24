import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGetCourseQuery, useEnrollInCourseMutation, useGetMyCoursesQuery } from '../redux/coursesApi';
import { useGetSubjectsQuery, useLazyGetChaptersQuery, useLazyGetTopicsQuery, useLazyGetLessonsQuery } from '../redux/academicApi';
import RoleProtectedRoute from '../components/RoleProtectedRoute';
import { ROLES, ROUTES } from '../routes';
import Loader from '../components/Loader';
import Toast from '../components/Toast';
import { UPLOADS_BASE_URL } from '../redux/baseApi';

const StudentCourseDetails = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [expandedSubjects, setExpandedSubjects] = useState(new Set());
  const [expandedChapters, setExpandedChapters] = useState(new Set());
  const [expandedTopics, setExpandedTopics] = useState(new Set());
  const [toast, setToast] = useState(null);
  const [enrolling, setEnrolling] = useState(false);

  const { data: course, isLoading: courseLoading } = useGetCourseQuery(courseId);
  const { data: enrolledCourses } = useGetMyCoursesQuery();
  const [enrollInCourse] = useEnrollInCourseMutation();
  
  // Check if user is enrolled
  const isEnrolled = enrolledCourses?.some(c => c._id === courseId) || false;
  
  const { data: subjects, isLoading: subjectsLoading, error: subjectsError } = useGetSubjectsQuery(courseId, { skip: !courseId || !isEnrolled });
  const [subjectChaptersMap, setSubjectChaptersMap] = useState({});
  const [chapterTopicsMap, setChapterTopicsMap] = useState({});
  const [topicLessonsMap, setTopicLessonsMap] = useState({});
  const [expandedSubjectLoadingId, setExpandedSubjectLoadingId] = useState(null);
  const [expandedChapterLoadingId, setExpandedChapterLoadingId] = useState(null);
  const [expandedTopicLoadingId, setExpandedTopicLoadingId] = useState(null);

  const [fetchChapters, { isFetching: chaptersLoading }] = useLazyGetChaptersQuery();
  const [fetchTopics, { isFetching: topicsLoading }] = useLazyGetTopicsQuery();
  const [fetchLessons, { isFetching: lessonsLoading }] = useLazyGetLessonsQuery();

  const toggleSubject = async (subjectId) => {
    const newExpanded = new Set(expandedSubjects);
    if (newExpanded.has(subjectId)) {
      newExpanded.delete(subjectId);
      setExpandedSubjects(newExpanded);
      return;
    }

    newExpanded.add(subjectId);
    setExpandedSubjects(newExpanded);

    if (!subjectChaptersMap[subjectId]) {
      setExpandedSubjectLoadingId(subjectId);
      try {
        const chapters = await fetchChapters(subjectId).unwrap();
        setSubjectChaptersMap((prev) => ({
          ...prev,
          [subjectId]: chapters,
        }));
      } catch (error) {
        console.error('Failed to load chapters for subject', subjectId, error);
      } finally {
        setExpandedSubjectLoadingId(null);
      }
    }
  };

  const toggleChapter = async (chapterId) => {
    const newExpanded = new Set(expandedChapters);
    if (newExpanded.has(chapterId)) {
      newExpanded.delete(chapterId);
      setExpandedChapters(newExpanded);
      return;
    }

    newExpanded.add(chapterId);
    setExpandedChapters(newExpanded);

    if (!chapterTopicsMap[chapterId]) {
      setExpandedChapterLoadingId(chapterId);
      try {
        const topics = await fetchTopics(chapterId).unwrap();
        setChapterTopicsMap((prev) => ({
          ...prev,
          [chapterId]: topics,
        }));
      } catch (error) {
        console.error('Failed to load topics for chapter', chapterId, error);
      } finally {
        setExpandedChapterLoadingId(null);
      }
    }
  };

  const toggleTopic = async (topicId) => {
    const newExpanded = new Set(expandedTopics);
    if (newExpanded.has(topicId)) {
      newExpanded.delete(topicId);
      setExpandedTopics(newExpanded);
      return;
    }

    newExpanded.add(topicId);
    setExpandedTopics(newExpanded);

    if (!topicLessonsMap[topicId]) {
      setExpandedTopicLoadingId(topicId);
      try {
        const lessons = await fetchLessons(topicId).unwrap();
        setTopicLessonsMap((prev) => ({
          ...prev,
          [topicId]: lessons,
        }));
      } catch (error) {
        console.error('Failed to load lessons for topic', topicId, error);
      } finally {
        setExpandedTopicLoadingId(null);
      }
    }
  };

  const handleLessonClick = (lessonId) => {
    navigate(ROUTES.STUDENT_LESSON.replace(':lessonId', lessonId));
  };


  const handleEnroll = async () => {
    setEnrolling(true);
    try {
      await enrollInCourse(courseId).unwrap();
      setToast({ type: 'success', message: 'Enrolled successfully! Now you can access the course content.' });
    } catch (error) {
      setToast({ type: 'error', message: error.data?.message || 'Failed to enroll. Please try again.' });
    } finally {
      setEnrolling(false);
    }
  };

  const getLessonTypeIcon = (lessonType) => {
    switch (lessonType) {
      case 'video':
        return (
          <svg className="w-4 h-4 text-red-500" fill="currentColor" viewBox="0 0 20 20">
            <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
          </svg>
        );
      case 'pdf':
        return (
          <svg className="w-4 h-4 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
          </svg>
        );
      case 'notes':
        return (
          <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
        );
      case 'assignment':
        return (
          <svg className="w-4 h-4 text-purple-500" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      default:
        return (
          <svg className="w-4 h-4 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
          </svg>
        );
    }
  };

  if (courseLoading) {
    return (
      <RoleProtectedRoute allowedRoles={[ROLES.STUDENT]}>
        <div className="p-6">
          <Loader />
        </div>
      </RoleProtectedRoute>
    );
  }

  return (
    <RoleProtectedRoute allowedRoles={[ROLES.STUDENT]}>
      <div className="max-w-6xl mx-auto p-6">
        {/* Course Header */}
        {course && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-3xl font-bold text-gray-900">{course.title}</h1>
              <div className="flex gap-2">
                {!isEnrolled && (
                  <button
                    onClick={handleEnroll}
                    disabled={enrolling}
                    className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 transition-colors"
                  >
                    {enrolling ? 'Enrolling...' : 'Enroll Now'}
                  </button>
                )}
                <button
                  onClick={() => navigate(ROUTES.STUDENT_MY_COURSES)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                >
                  Back to My Courses
                </button>
              </div>
            </div>

            {!isEnrolled && (
              <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-yellow-800">
                  ℹ️ You need to enroll in this course to access the full content. Click the "Enroll Now" button above to get started!
                </p>
              </div>
            )}

            {course.thumbnail && (
              <img
                src={`${UPLOADS_BASE_URL}${course.thumbnail}`}
                alt={course.title}
                className="w-full h-64 object-cover rounded-lg mb-4"
              />
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div className="bg-white p-4 rounded-lg shadow">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Teacher</h3>
                <p className="text-gray-600">{course.teacherId?.name || 'Unknown'}</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Category</h3>
                <p className="text-gray-600">{course.category?.replace('-', ' ') || 'N/A'}</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Level</h3>
                <p className="text-gray-600">{course.level || 'N/A'}</p>
              </div>
            </div>

            {course.description && (
              <div className="bg-white p-6 rounded-lg shadow mb-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Description</h2>
                <p className="text-gray-700">{course.description}</p>
              </div>
            )}
          </div>
        )}

        {/* Course Content */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b">
            <h2 className="text-xl font-semibold text-gray-900">Course Content</h2>
          </div>

          <div className="p-6">
            {!isEnrolled ? (
              <div className="text-center py-8">
                <p className="text-gray-600 mb-4">Enroll in the course to view and access the course content.</p>
                <button
                  onClick={handleEnroll}
                  disabled={enrolling}
                  className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 transition-colors"
                >
                  {enrolling ? 'Enrolling...' : 'Enroll Now to View Content'}
                </button>
              </div>
            ) : subjectsLoading ? (
              <Loader />
            ) : subjectsError ? (
              <div className="bg-red-50 border border-red-200 rounded p-4">
                <p className="text-red-600">Error loading course content. Please try again.</p>
              </div>
            ) : subjects && subjects.length > 0 ? (
              <div className="space-y-4">
                {subjects.map((subject) => (
                  <div key={subject._id} className="border rounded-lg">
                    <button
                      onClick={() => toggleSubject(subject._id)}
                      className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                    >
                      <span className="text-lg font-medium text-gray-900">{subject.title}</span>
                      <svg
                        className={`w-5 h-5 transform transition-transform ${
                          expandedSubjects.has(subject._id) ? 'rotate-180' : ''
                        }`}
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                    </button>

                    {expandedSubjects.has(subject._id) && (
                      <div className="px-4 pb-4">
                        {expandedSubjectLoadingId === subject._id ? (
                          <Loader />
                        ) : subjectChaptersMap[subject._id] && subjectChaptersMap[subject._id].length > 0 ? (
                          <div className="space-y-2">
                            {subjectChaptersMap[subject._id].map((chapter) => (
                              <div key={chapter._id} className="border-l-2 border-gray-200 pl-4">
                                <button
                                  onClick={() => toggleChapter(chapter._id)}
                                  className="w-full flex items-center justify-between py-2 hover:bg-gray-50 transition-colors rounded px-2"
                                >
                                  <span className="font-medium text-gray-800">{chapter.title}</span>
                                  <svg
                                    className={`w-4 h-4 transform transition-transform ${
                                      expandedChapters.has(chapter._id) ? 'rotate-180' : ''
                                    }`}
                                    fill="currentColor"
                                    viewBox="0 0 20 20"
                                  >
                                    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                                  </svg>
                                </button>

                                {expandedChapters.has(chapter._id) && (
                                  <div className="mt-2 ml-4">
                                    {expandedChapterLoadingId === chapter._id ? (
                                      <Loader />
                                    ) : chapterTopicsMap[chapter._id] && chapterTopicsMap[chapter._id].length > 0 ? (
                                      <div className="space-y-2">
                                        {chapterTopicsMap[chapter._id].map((topic) => (
                                          <div key={topic._id} className="border-l-2 border-gray-100 pl-4">
                                            <button
                                              onClick={() => toggleTopic(topic._id)}
                                              className="w-full flex items-center justify-between py-2 hover:bg-gray-50 transition-colors rounded px-2"
                                            >
                                              <span className="font-medium text-gray-700">{topic.title}</span>
                                              <svg
                                                className={`w-4 h-4 transform transition-transform ${
                                                  expandedTopics.has(topic._id) ? 'rotate-180' : ''
                                                }`}
                                                fill="currentColor"
                                                viewBox="0 0 20 20"
                                              >
                                                <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                                              </svg>
                                            </button>

                                            {expandedTopics.has(topic._id) && (
                                              <div className="mt-2 ml-4">
                                                {expandedTopicLoadingId === topic._id ? (
                                                  <Loader />
                                                ) : topicLessonsMap[topic._id] && topicLessonsMap[topic._id].length > 0 ? (
                                                  <div className="space-y-1">
                                                    {topicLessonsMap[topic._id].map((lesson) => (
                                                      <button
                                                        key={lesson._id}
                                                        onClick={() => handleLessonClick(lesson._id)}
                                                        className="w-full flex items-center justify-between py-2 px-3 hover:bg-gray-50 transition-colors rounded text-left"
                                                      >
                                                        <div className="flex items-center space-x-3">
                                                          {getLessonTypeIcon(lesson.lessonType)}
                                                          <div>
                                                            <div className="font-medium text-gray-800">{lesson.title}</div>
                                                            {lesson.description && (
                                                              <div className="text-sm text-gray-600">{lesson.description}</div>
                                                            )}
                                                          </div>
                                                        </div>
                                                        <div className="flex items-center space-x-2 text-sm text-gray-500">
                                                          {lesson.isFreePreview && (
                                                            <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs">Free Preview</span>
                                                          )}
                                                          {lesson.duration > 0 && (
                                                            <span>{lesson.duration}m</span>
                                                          )}
                                                        </div>
                                                      </button>
                                                    ))}
                                                  </div>
                                                ) : (
                                                  <div className="text-gray-500 text-sm py-2">No lessons available</div>
                                                )}
                                              </div>
                                            )}
                                          </div>
                                        ))}
                                      </div>
                                    ) : (
                                      <div className="text-gray-500 text-sm py-2">No topics available</div>
                                    )}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-gray-500 italic">No chapters available</p>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 italic">No subjects available</p>
            )}
          </div>
        </div>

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

export default StudentCourseDetails;
