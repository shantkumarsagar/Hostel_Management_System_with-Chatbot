import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function StudentMaintenance() {
  const [complaints, setComplaints] = useState([]);
  const [formData, setFormData] = useState({
    subject: '',
    description: '',
  });
  const [message, setMessage] = useState('');
  const token = localStorage.getItem('token');

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:3001/api/complaints', formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessage('Complaint submitted.');
      setFormData({ subject: '', description: '' });

      // Refetch complaints after submission
      const res = await axios.get('http://localhost:3001/api/complaints', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setComplaints(res.data);
    } catch (err) {
      setMessage('Failed to submit complaint.');
    }
  };

  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        const res = await axios.get('http://localhost:3001/api/complaints', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setComplaints(res.data);
      } catch (err) {
        setMessage('Error fetching complaints.');
      }
    };

    fetchComplaints();
  }, [token]);

  return (
    <div className="max-h-full w-full bg-gray-100 p-6">
      <h2 className="text-3xl font-semibold mb-4">Raise a Maintenance Complaint</h2>
{message && (
  <div className="mb-4 p-3 rounded bg-blue-100 text-blue-800 border border-blue-300">
    {message}
  </div>
)}

<form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 bg-white p-6 rounded-lg shadow-md mb-10">
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="subject">
      Subject
    </label>
    <input
      id="subject"
      type="text"
      name="subject"
      placeholder="Enter the subject"
      value={formData.subject}
      onChange={handleChange}
      required
      className="w-full border border-gray-300 px-4 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
    />
  </div>
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="description">
      Description
    </label>
    <textarea
      id="description"
      name="description"
      placeholder="Describe the issue in detail"
      value={formData.description}
      onChange={handleChange}
      required
      rows={4}
      className="w-full border border-gray-300 px-4 py-2 rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
    />
  </div>
  <div className="flex justify-end">
    <button
      type="submit"
      className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition duration-200"
    >
      Submit Complaint
    </button>
  </div>
</form>


      <h3 className="text-xl font-semibold mb-2">Your Complaints</h3>
      <div className="space-y-4">
        {complaints.length === 0 && <p className="text-gray-500">No complaints found.</p>}
        {complaints.map((c) => (
          <div key={c.id} className="border p-4 rounded shadow-sm bg-gray-50">
            <p><strong>Subject:</strong> {c.subject}</p>
            <p>
              <strong>Status:</strong>{' '}
              <span
                className={
                  c.status === 'resolved'
                    ? 'text-green-600'
                    : c.status === 'in progress'
                    ? 'text-yellow-600'
                    : c.status === 'closed'
                    ? 'text-gray-600'
                    : 'text-red-600'
                }
              >
                {c.status.toUpperCase()}
              </span>
            </p>
            <p><strong>Description:</strong> {c.description}</p>
            <p><strong>Hostel:</strong> {c.hostel_name}</p>
            <p><strong>Room:</strong> {c.room_number}</p>
            <p><strong>Raised On:</strong> {new Date(c.raised_on).toLocaleString()}</p>
            {c.resolved_on && (
              <p><strong>Resolved On:</strong> {new Date(c.resolved_on).toLocaleString()}</p>
            )}
            {c.admin_remark && <p><strong>Admin Remark:</strong> {c.admin_remark}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
