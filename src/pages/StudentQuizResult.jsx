import React from 'react';
import { useParams } from 'react-router-dom';
import RoleProtectedRoute from '../components/RoleProtectedRoute';
import { ROLES } from '../routes';

const StudentQuizResult = () => {
  const { resultId } = useParams();
  return (
    <RoleProtectedRoute allowedRoles={[ROLES.STUDENT]}>
      <div className="p-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Quiz Result</h1>
        <p>Result ID: {resultId}</p>
      </div>
    </RoleProtectedRoute>
  );
};

export default StudentQuizResult;