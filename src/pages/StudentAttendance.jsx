import React, { useState } from 'react';
import CalendarView from '../components/CalendarView';
import { useGetStudentAttendanceQuery } from '../redux/attendanceApi';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';

const StudentAttendance = () => {
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());

  const { data, isLoading } = useGetStudentAttendanceQuery({ month, year });

  const events = (data?.records || []).map(record => ({
    date: record.date,
    status: record.status,
    title: record.status.toUpperCase()
  }));

  const summary = data?.summary || {};
  const percentage = summary.total > 0 ? Math.round((summary.present / summary.total) * 100) : 0;

  if (isLoading) return <Loader />;

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-4">My Attendance</h1>
        <div className="flex gap-4">
          <input type="month" value={`${year}-${month.toString().padStart(2, '0')}`} onChange={(e) => {
            const [y, m] = e.target.value.split('-').map(Number);
            setYear(y);
            setMonth(m);
          }} className="p-3 border rounded-lg" />
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="bg-white p-8 rounded-lg shadow">
          <h2 className="text-2xl font-bold mb-6">Attendance Stats</h2>
          <div className="space-y-4">
            <div className="text-4xl font-bold text-green-600">{percentage}%</div>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{summary.present}</div>
                <div>Present</div>
              </div>
              <div className="p-4 bg-red-50 rounded-lg">
                <div className="text-2xl font-bold text-red-600">{summary.absent}</div>
                <div>Absent</div>
              </div>
              <div className="p-4 bg-yellow-50 rounded-lg">
                <div className="text-2xl font-bold text-yellow-600">{summary.late}</div>
                <div>Late</div>
              </div>
            </div>
          </div>
        </div>

        <CalendarView role="student" events={events} />
      </div>
    </div>
  );
};

export default StudentAttendance;

