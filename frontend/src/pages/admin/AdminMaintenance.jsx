import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { CheckCircle, Loader, XCircle } from 'lucide-react';

export default function AdminMaintenance() {
  const [complaints, setComplaints] = useState([]);
  const [message, setMessage] = useState('');

  const fetchComplaints = async () => {
    try {
      const res = await axios.get('http://localhost:3001/api/admincomplaints');
      setComplaints(res.data);
    } catch (err) {
      setMessage('Error fetching complaints');
    }
  };

  const updateStatus = async (id, status, admin_remark = '') => {
    try {
      await axios.put(`http://localhost:3001/api/admincomplaints/${id}`, {
        status,
        admin_remark,
      });
      setMessage(`Status updated to ${status}`);
      fetchComplaints();
    } catch (err) {
      setMessage('Error updating status');
    }
  };

  const statusBadge = (status) => {
    const baseClass = "px-2 py-1 rounded-full text-white text-xs font-semibold";
    switch (status) {
      case 'pending':
        return <span className={`${baseClass} bg-red-500`}>Pending</span>;
      case 'in progress':
        return <span className={`${baseClass} bg-yellow-500`}>In Progress</span>;
      case 'resolved':
        return <span className={`${baseClass} bg-green-600`}>Resolved</span>;
      case 'closed':
        return <span className={`${baseClass} bg-gray-600`}>Closed</span>;
      default:
        return <span className={`${baseClass} bg-gray-400`}>{status}</span>;
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  return (
    <div className="max-h-full w-full bg-gray-100 p-4">
      <h2 className="text-3xl font-semibold text-gray-900 mb-6 border-b pb-2">Admin Maintenance Panel</h2>
      {message && <p className="text-blue-600 mb-4">{message}</p>}

      {complaints.length === 0 ? (
        <p className="text-gray-500 text-center">No complaints found.</p>
      ) : (
        <div className="space-y-6">
          {complaints.map((c) => (
            <div key={c.id} className="border bg-white border-gray-200 rounded-lg p-5 shadow-sm hover:shadow-md transition">
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-xl font-semibold text-gray-700">{c.subject}</h3>
                {statusBadge(c.status)}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-gray-600 mb-4">
                <p><strong>Student:</strong> {c.student_name}</p>
                <p><strong>Hostel:</strong> {c.hostel_name}</p>
                <p><strong>Room No:</strong> {c.room_number}</p>
                <p><strong>Raised On:</strong> {new Date(c.raised_on).toLocaleString()}</p>
                {c.resolved_on && (
                  <p><strong>Resolved On:</strong> {new Date(c.resolved_on).toLocaleString()}</p>
                )}
              </div>
              <p className="text-gray-700 mb-2"><strong>Description:</strong> {c.description}</p>
              {c.admin_remark && (
                <p className="text-blue-800 italic mb-2"><strong>Admin Remark:</strong> {c.admin_remark}</p>
              )}

              <div className="flex flex-wrap gap-2 mt-3">
                <button
                  onClick={() => updateStatus(c.id, 'in progress')}
                  className="flex items-center gap-1 bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded-md transition"
                >
                  <Loader className="w-4 h-4" /> In Progress
                </button>
                <button
                  onClick={() => {
                    const remark = prompt("Enter remark before resolving:");
                    if (remark) updateStatus(c.id, 'resolved', remark);
                  }}
                  className="flex items-center gap-1 bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-md transition"
                >
                  <CheckCircle className="w-4 h-4" /> Resolve
                </button>
                <button
                  onClick={() => updateStatus(c.id, 'closed')}
                  className="flex items-center gap-1 bg-gray-700 hover:bg-gray-800 text-white px-3 py-1 rounded-md transition"
                >
                  <XCircle className="w-4 h-4" /> Close
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
