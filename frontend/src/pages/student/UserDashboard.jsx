import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function UserDashboard() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:3001/api/studentDashboard/dashboard', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setDashboardData(res.data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching student dashboard data:', err);
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) return <div className="p-4">Loading dashboard...</div>;
  if (!dashboardData) return <div className="p-4 text-red-600">Failed to load dashboard.</div>;

  return (
    <div className="min-h-full w-full bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl font-semibold mb-6">Student Dashboard</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-blue-200 p-6 rounded shadow">
            <h3 className="font-bold text-lg mb-2">My Application</h3>
            {dashboardData.application ? (
              <>
                <p><strong>Status:</strong> {dashboardData.application.application_status}</p>
                <p><strong>Hostel:</strong> {dashboardData.application.hostel_name}</p>
                <p><strong>Room:</strong> {dashboardData.application.room_number}</p>
              </>
            ) : (
              <p>No application found.</p>
            )}
          </div>

          <div className="bg-green-200 p-6 rounded shadow">
            <h3 className="font-bold text-lg mb-2">My Fee Status</h3>
            {dashboardData.fee ? (
              <>
                <p><strong>Fee Status:</strong> {dashboardData.fee.status}</p>
                <p><strong>Amount:</strong> ₹{dashboardData.fee.fee_per_month}</p>
              </>
            ) : (
              <p>No fee record found.</p>
            )}
          </div>

          <div className="bg-yellow-200 p-6 rounded shadow col-span-1 md:col-span-2">
            <h3 className="font-bold text-lg mb-2">My Complaints</h3>
            {dashboardData.complaints.length > 0 ? (
              <ul className="list-disc pl-5">
                {dashboardData.complaints.map((c) => (
                  <li key={c.id}>
                    <strong>{c.subject}</strong> - {c.status}
                  </li>
                ))}
              </ul>
            ) : (
              <p>No complaints filed yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
