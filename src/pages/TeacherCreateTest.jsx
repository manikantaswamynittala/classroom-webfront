import React from 'react';
import RoleProtectedRoute from '../components/RoleProtectedRoute';
import { ROLES } from '../routes';

const TeacherCreateTest = () => {
  return (
    <RoleProtectedRoute allowedRoles={[ROLES.TEACHER]}>
      <div className="p-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Create Test</h1>
      </div>
    </RoleProtectedRoute>
  );
};

export default TeacherCreateTest;