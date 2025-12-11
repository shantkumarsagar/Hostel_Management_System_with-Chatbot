import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function FeeManagement() {
  const [fees, setFees] = useState([]);
  const [message, setMessage] = useState('');

  const fetchFees = async () => {
    try {
      const res = await axios.get('http://localhost:3001/api/adminfees');
      setFees(res.data);
    } catch (err) {
      setMessage('❌ Failed to fetch fee records.');
    }
  };

  const deleteFee = async (id) => {
    try {
      await axios.delete(`http://localhost:3001/api/adminfees/${id}`);
      setMessage('✅ Fee record deleted.');
      fetchFees();
    } catch (err) {
      setMessage('❌ Failed to delete fee record.');
    }
  };

  useEffect(() => {
    fetchFees();
  }, []);

  return (
    <div className="max-h-full w-full bg-gray-100 p-6">
      <h2 className="text-3xl font-bold text-gray-800 mb-4">Admin Fee Management</h2>
      {message && (
        <div className="mb-4 p-3 rounded text-white bg-blue-500 shadow-md">
          {message}
        </div>
      )}

      <div className="overflow-x-auto shadow-lg rounded">
        <table className="min-w-full text-sm text-left bg-white rounded">
          <thead className="bg-orange-300 text-gray-900">
            <tr>
              <th className="px-4 py-3 border">Student Name</th>
              <th className="px-4 py-3 border">Hostel</th>
              <th className="px-4 py-3 border">Room</th>
              <th className="px-4 py-3 border">Monthly Fee</th>
              <th className="px-4 py-3 border">Status</th>
              <th className="px-4 py-3 border">Actions</th>
            </tr>
          </thead>
          <tbody className="text-gray-700">
            {fees.map((fee) => (
              <tr key={fee.id} className="border-t hover:bg-orange-50 transition">
                <td className="px-4 py-3 border">{fee.student_name}</td>
                <td className="px-4 py-3 border">{fee.hostel_name}</td>
                <td className="px-4 py-3 border">{fee.room_number}</td>
                <td className="px-4 py-3 border">₹{fee.fee_per_month}</td>
                <td
                  className={`px-4 py-3 border font-semibold ${
                    fee.status === 'paid' ? 'text-green-600' : 'text-red-600'
                  }`}
                >
                  {fee.status.toUpperCase()}
                </td>
                <td className="px-4 py-3 border">
                  <button
                    onClick={() => deleteFee(fee.id)}
                    className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 transition"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {fees.length === 0 && (
              <tr>
                <td colSpan="6" className="text-center py-6 text-gray-400">
                  No fee records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
