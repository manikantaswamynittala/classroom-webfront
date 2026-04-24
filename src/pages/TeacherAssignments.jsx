import React from 'react';
import RoleProtectedRoute from '../components/RoleProtectedRoute';
import { ROLES } from '../routes';

const TeacherAssignments = () => {
  return (
    <RoleProtectedRoute allowedRoles={[ROLES.TEACHER]}>
      <div className="p-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Assignments</h1>
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">Assignments feature coming soon...</p>
        </div>
      </div>
    </RoleProtectedRoute>
  );
};

export default TeacherAssignments;