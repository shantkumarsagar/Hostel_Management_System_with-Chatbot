import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [recentApplications, setRecentApplications] = useState([]);
  const [recentComplaints, setRecentComplaints] = useState([]);
  const [message, setMessage] = useState('');
  const token = localStorage.getItem('token');

  const fetchDashboardData = useCallback(async () => {
    try {
      const [statsRes, appsRes, complaintsRes] = await Promise.all([
        axios.get('http://localhost:3001/api/admin/dashboard/stats', {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get('http://localhost:3001/api/admin/hostel_applications/recent', {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get('http://localhost:3001/api/admin/complaints/recent', {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      setStats(statsRes.data);
      setRecentApplications(appsRes.data);
      setRecentComplaints(complaintsRes.data);
      setMessage('');
    } catch (err) {
      setMessage('Failed to load dashboard data.');
    }
  }, [token]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Rest of your code (updateApplicationStatus, updateComplaintStatus, JSX) remains unchanged


  // Approve or reject application
  const updateApplicationStatus = async (id, status) => {
    try {
      await axios.put(`http://localhost:3001/api/admin/hostel_applications/${id}/status`, { status }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessage(`Application ${status} successfully.`);
      fetchDashboardData();
    } catch (err) {
      setMessage('Failed to update application status.');
    }
  };

  // Update complaint status (simplified)
  const updateComplaintStatus = async (id, status) => {
    try {
      await axios.put(`http://localhost:3001/api/admin/complaints/${id}/status`, { status }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessage(`Complaint status updated to ${status}.`);
      fetchDashboardData();
    } catch (err) {
      setMessage('Failed to update complaint status.');
    }
  };

  if (!stats) return <div className="p-4">Loading dashboard...</div>;

  return (
    <div className="max-w-7xl mx-auto p-6 bg-gray-100">
      <h1 className="text-3xl font-semibold mb-6">Admin Dashboard</h1>

      {message && <div className="mb-4 text-red-600">{message}</div>}

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-6 gap-4 mb-8">
        <div className="bg-blue-200 p-4 rounded shadow">
          <h3 className="text-lg font-semibold">Total Students</h3>
          <p className="text-2xl">{stats.totalStudents}</p>
        </div>
        <div className="bg-green-200 p-4 rounded shadow">
          <h3 className="text-lg font-semibold">Total Hostels</h3>
          <p className="text-2xl">{stats.totalHostels}</p>
        </div>
        <div className="bg-purple-200 p-4 rounded shadow">
          <h3 className="text-lg font-semibold">Total Rooms</h3>
          <p className="text-2xl">{stats.totalRooms}</p>
        </div>
        <div className="bg-yellow-200 p-4 rounded shadow">
          <h3 className="text-lg font-semibold">Pending Applications</h3>
          <p className="text-2xl">{stats.pendingApplications}</p>
        </div>
        <div className="bg-red-200 p-4 rounded shadow">
          <h3 className="text-lg font-semibold">Unresolved Complaints</h3>
          <p className="text-2xl">{stats.unresolvedComplaints}</p>
        </div>
        <div className="bg-indigo-200 p-4 rounded shadow">
          <h3 className="text-lg font-semibold">Fees Paid</h3>
          <p className="text-2xl">{stats.feesPaid}</p>
          <h3 className="text-lg font-semibold mt-2">Fees Unpaid</h3>
          <p className="text-2xl">{stats.feesUnpaid}</p>
        </div>
      </div>

      {/* Recent Applications Table */}
      <section className="mb-10">
        <h2 className="text-2xl font-semibold mb-4">Recent Hostel Applications</h2>
        {recentApplications.length === 0 ? (
          <p>No recent applications.</p>
        ) : (
          <table className="min-w-full bg-white border border-gray-300 rounded shadow">
            <thead>
              <tr>
                <th className="border px-4 py-2">Name</th>
                <th className="border px-4 py-2">Hostel</th>
                <th className="border px-4 py-2">Room</th>
                <th className="border px-4 py-2">Status</th>
                <th className="border px-4 py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {recentApplications.map(app => (
                <tr key={app.id}>
                  <td className="border px-4 py-2">{app.name}</td>
                  <td className="border px-4 py-2">{app.hostel_name}</td>
                  <td className="border px-4 py-2">{app.room_number}</td>
                  <td className="border px-4 py-2 capitalize">{app.application_status}</td>
                  <td className="border px-4 py-2 space-x-2">
                    {app.application_status === 'pending' && (
                      <>
                        <button
                          className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
                          onClick={() => updateApplicationStatus(app.id, 'approved')}
                        >
                          Approve
                        </button>
                        <button
                          className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
                          onClick={() => updateApplicationStatus(app.id, 'rejected')}
                        >
                          Reject
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {/* Recent Complaints Table */}
      <section>
        <h2 className="text-2xl font-semibold mb-4">Recent Complaints</h2>
        {recentComplaints.length === 0 ? (
          <p>No recent complaints.</p>
        ) : (
          <table className="min-w-full bg-white border border-gray-300 rounded shadow">
            <thead>
              <tr>
                <th className="border px-4 py-2">Subject</th>
                <th className="border px-4 py-2">Status</th>
                <th className="border px-4 py-2">Raised On</th>
                <th className="border px-4 py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {recentComplaints.map(c => (
                <tr key={c.id}>
                  <td className="border px-4 py-2">{c.subject}</td>
                  <td className="border px-4 py-2 capitalize">{c.status}</td>
                  <td className="border px-4 py-2">{new Date(c.raised_on).toLocaleString()}</td>
                  <td className="border px-4 py-2 space-x-2">
                    {c.status !== 'resolved' && c.status !== 'closed' && (
                      <>
                        <button
                          className="bg-yellow-600 text-white px-3 py-1 rounded hover:bg-yellow-700"
                          onClick={() => updateComplaintStatus(c.id, 'in progress')}
                        >
                          In Progress
                        </button>
                        <button
                          className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
                          onClick={() => updateComplaintStatus(c.id, 'resolved')}
                        >
                          Resolve
                        </button>
                        <button
                          className="bg-gray-600 text-white px-3 py-1 rounded hover:bg-gray-700"
                          onClick={() => updateComplaintStatus(c.id, 'closed')}
                        >
                          Close
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
