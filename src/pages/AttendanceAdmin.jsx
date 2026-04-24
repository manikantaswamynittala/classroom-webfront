import React, { useState, useEffect } from 'react';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import { useGetAttendanceClassesQuery, useGetAttendanceStudentsQuery } from '../redux/attendanceApi';
import { useAuth } from '../context/AuthContext';

const AttendanceAdmin = () => {
  const [selectedClassId, setSelectedClassId] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [editingAttendance, setEditingAttendance] = useState(null);

  const { data: classes = [] } = useGetAttendanceClassesQuery();
  const { data: students = [] } = useGetAttendanceStudentsQuery(selectedClassId, { skip: !selectedClassId });

  const handleExport = () => {
    const csvContent = 'Student,Status\n' + students.map(s => `"${s.name}","${editingAttendance?.students.find(st => st.studentId === s._id)?.status || 'absent'}"`).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance-${selectedClassId}-${selectedDate}.csv`;
    a.click();
  };

  if (!classes.length) {
    return <EmptyState title="No Classes" description="No classes available" />;
  }

  return (
    <div className="p-8">
      <div className="mb-8 flex gap-4">
        <select 
          value={selectedClassId}
          onChange={(e) => setSelectedClassId(e.target.value)}
          className="p-3 border rounded-lg"
        >
          <option value="">Select Class</option>
          {classes.map(cls => (
            <option key={cls._id} value={cls._id}>{cls.name} {cls.section}</option>
          ))}
        </select>
        <input 
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="p-3 border rounded-lg"
        />
        <button onClick={handleExport} className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700">
          Export Report
        </button>
      </div>

      {students.length === 0 ? (
        <EmptyState title="No Students" />
      ) : (
        <div className="bg-white rounded-lg shadow">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-6 py-3 text-left">Student</th>
                <th className="px-6 py-3 text-left">Status</th>
              </tr>
            </thead>
            <tbody>
              {students.map(student => (
                <tr key={student._id}>
                  <td className="px-6 py-4">{student.name}</td>
                  <td className="px-6 py-4">
                    <select className="border px-3 py-2 rounded">
                      <option>Present</option>
                      <option>Absent</option>
                      <option>Late</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="p-6 border-t">
            <button className="bg-blue-600 text-white px-6 py-2 rounded-lg">
              Update Attendance
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AttendanceAdmin;

