import React from 'react';
import { useParams } from 'react-router-dom';
import RoleProtectedRoute from '../components/RoleProtectedRoute';
import { ROLES } from '../routes';

const TeacherAddQuestions = () => {
  const { testId } = useParams();
  return (
    <RoleProtectedRoute allowedRoles={[ROLES.TEACHER]}>
      <div className="p-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Add Questions</h1>
        <p>Test ID: {testId}</p>
      </div>
    </RoleProtectedRoute>
  );
};

export default TeacherAddQuestions;