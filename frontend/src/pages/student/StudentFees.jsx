import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { CheckCircle, XCircle } from 'lucide-react'; // Optional icons

export default function StudentFees() {
  const [feeData, setFeeData] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const token = localStorage.getItem('token');

  const fetchFees = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axios.get('http://localhost:3001/api/studentfees', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFeeData(res.data);
      setMessage('');
    } catch (err) {
      setMessage('No fee found. Generating...');
      await axios.post('http://localhost:3001/api/studentfees/generate', {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessage('Fee generated successfully.');
      const res = await axios.get('http://localhost:3001/api/studentfees', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFeeData(res.data);
    } finally {
      setLoading(false);
    }
  }, [token]);

  const markAsPaid = async () => {
    try {
      setPaying(true);
      await axios.put(`http://localhost:3001/api/studentfees/pay/${feeData.fee_id}`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessage('Payment marked as paid.');
      fetchFees();
    } catch (err) {
      setMessage('Payment failed.');
    } finally {
      setPaying(false);
    }
  };

  useEffect(() => {
    fetchFees();
  }, [fetchFees]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto mt-10 bg-white shadow-xl p-8 rounded-lg">
      <h2 className="text-2xl font-bold mb-6 text-center text-blue-800">Student Fee Details</h2>

      {message && (
        <div className="mb-4 px-4 py-2 rounded bg-blue-100 text-blue-800 border border-blue-300">
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-8 text-gray-700 text-base">
        <p><strong>Name:</strong> {feeData.name}</p>
        <p><strong>College:</strong> {feeData.college_name}</p>
        <p><strong>University:</strong> {feeData.university}</p>
        <p><strong>Course:</strong> {feeData.course}</p>
        <p><strong>Hostel:</strong> {feeData.hostel_name}</p>
        <p><strong>Room:</strong> {feeData.room_number}</p>
        <p><strong>Monthly Fee:</strong> ₹{feeData.fee_per_month}</p>
        <p className="flex items-center">
          <strong>Status:</strong>
          <span
            className={`ml-2 flex items-center px-2 py-1 text-sm font-medium rounded-full ${
              feeData.status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
            }`}
          >
            {feeData.status === 'paid' ? (
              <>
                <CheckCircle className="w-4 h-4 mr-1" /> PAID
              </>
            ) : (
              <>
                <XCircle className="w-4 h-4 mr-1" /> UNPAID
              </>
            )}
          </span>
        </p>
      </div>

      {feeData.status === 'unpaid' && (
        <button
          className="mt-6 w-full sm:w-auto bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 transition duration-200 disabled:opacity-50"
          onClick={markAsPaid}
          disabled={paying}
        >
          {paying ? 'Processing...' : 'Mark as Paid'}
        </button>
      )}
    </div>
  );
}
