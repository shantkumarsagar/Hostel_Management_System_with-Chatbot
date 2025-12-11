import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function StudentManagement() {
  const [applications, setApplications] = useState([]);
  const [message, setMessage] = useState('');

  const fetchApplications = async () => {
    try {
      const res = await axios.get('http://localhost:3001/api/adminstudent');
      setApplications(res.data);
    } catch (err) {
      console.error('Fetch error:', err);
      setMessage('Failed to fetch applications');
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await axios.put(`http://localhost:3001/api/adminstudent/${id}/status`, { status });
      fetchApplications();
    } catch (err) {
      console.error('Status update error:', err);
      setMessage('Failed to update status');
    }
  };

  const deleteApplication = async (id) => {
    try {
      await axios.delete(`http://localhost:3001/api/adminstudent/${id}`);
      fetchApplications();
    } catch (err) {
      console.error('Delete error:', err);
      setMessage('Failed to delete application');
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const renderStatusBadge = (status) => {
    const base = "text-xs font-semibold px-2.5 py-0.5 rounded-full";
    if (status === 'approved') return <span className={`${base} bg-green-100 text-green-700`}>Approved</span>;
    if (status === 'rejected') return <span className={`${base} bg-red-100 text-red-700`}>Rejected</span>;
    return <span className={`${base} bg-yellow-100 text-yellow-700`}>Pending</span>;
  };

  return (
    <div className="min-h-full bg-gray-100 py-4 px-4">
      <div className="max-w-7xl mx-auto bg-white shadow-xl rounded-lg p-6">
        <h2 className="text-3xl font-semibold mb-6 text-center text-gray-800">Student Applications</h2>

        {message && (
          <div className="mb-4 text-red-600 font-semibold text-center">{message}</div>
        )}

        <div className="overflow-x-auto rounded-lg">
          <table className="min-w-[1200px] w-full text-sm text-left border-collapse">
            <thead className="sticky top-0 bg-gray-200 text-gray-700 z-10">
              <tr>
                {[
                  "Name", "Email", "Mobile", "Gender", "DOB",
                  "College", "University", "Course", "Year",
                  "10th %", "12th %", "Hostel", "Room", "Status", "Actions"
                ].map((heading, idx) => (
                  <th key={idx} className="px-4 py-3 text-xs font-bold tracking-wide uppercase border-b">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="text-gray-800 bg-white">
              {applications.map((app) => (
                <tr key={app.id} className="border-b hover:bg-gray-50 transition">
                  <td className="px-4 py-3">{app.student_name}</td>
                  <td className="px-4 py-3">{app.student_email}</td>
                  <td className="px-4 py-3">{app.mobile}</td>
                  <td className="px-4 py-3 capitalize">{app.gender}</td>
                  <td className="px-4 py-3">{new Date(app.dob).toLocaleDateString()}</td>
                  <td className="px-4 py-3">{app.college_name}</td>
                  <td className="px-4 py-3">{app.university}</td>
                  <td className="px-4 py-3">{app.course}</td>
                  <td className="px-4 py-3">{app.year}</td>
                  <td className="px-4 py-3">{app.tenth_percent}</td>
                  <td className="px-4 py-3">{app.twelfth_percent}</td>
                  <td className="px-4 py-3">{app.hostel_name}</td>
                  <td className="px-4 py-3">Room {app.room_number}</td>
                  <td className="px-4 py-3">{renderStatusBadge(app.application_status)}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => updateStatus(app.id, 'approved')}
                        className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded-full text-xs"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => updateStatus(app.id, 'rejected')}
                        className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded-full text-xs"
                      >
                        Reject
                      </button>
                      <button
                        onClick={() => deleteApplication(app.id)}
                        className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-full text-xs"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
