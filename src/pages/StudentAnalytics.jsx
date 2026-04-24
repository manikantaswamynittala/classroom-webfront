import React from 'react';
import RoleProtectedRoute from '../components/RoleProtectedRoute';
import { ROLES } from '../routes';

const StudentAnalytics = () => {
  return (
    <RoleProtectedRoute allowedRoles={[ROLES.STUDENT]}>
      <div className="p-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Performance Analytics</h1>
        {/* Analytics implementation */}
      </div>
    </RoleProtectedRoute>
  );
};

export default StudentAnalytics;