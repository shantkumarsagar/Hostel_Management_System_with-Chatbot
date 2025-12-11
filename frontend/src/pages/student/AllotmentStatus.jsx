import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function StudentAllotment() {
  const [formData, setFormData] = useState(null);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:3001/api/studentallotment', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setFormData(res.data);
      } catch (err) {
        setMessage('Failed to fetch allotment data');
      }
    };
    fetchData();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.put('http://localhost:3001/api/studentallotment', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('Details updated successfully!');
    } catch (err) {
      setMessage('Update failed.');
    }
  };

  if (!formData) return <div className="p-4">Loading...</div>;

  return (
      <div className="min-h-full w-full bg-gray-100 p-6 ">
        <h2 className="text-3xl font-semibold mb-4">Your Allotment Details</h2>
        {message && <div className="text-red-500 mb-4">{message}</div>}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 w-10/12">
          <input className="border p-2" name="name" value={formData.name} onChange={handleChange} />
          <input className="border p-2" name="email" value={formData.email} onChange={handleChange} />
          <input className="border p-2" name="mobile" value={formData.mobile} onChange={handleChange} />
          <input className="border p-2" name="dob" value={formData.dob?.split('T')[0]} type="date" onChange={handleChange} />
          <input className="border p-2" name="college_name" value={formData.college_name} onChange={handleChange} />
          <input className="border p-2" name="university" value={formData.university} onChange={handleChange} />
          <input className="border p-2" name="course" value={formData.course} onChange={handleChange} />
          <input className="border p-2" name="year" value={formData.year} onChange={handleChange} />
          <input className="border p-2" name="tenth_percent" value={formData.tenth_percent} onChange={handleChange} />
          <input className="border p-2" name="twelfth_percent" value={formData.twelfth_percent} onChange={handleChange} />
        </div>

        <div className="mb-6">
          <p><strong>Hostel:</strong> {formData.hostel_name}</p>
          <p><strong>Room:</strong> {formData.room_number}</p>
          <p><strong>Status:</strong> {formData.application_status}</p>
        </div>

        <div className="flex gap-4">
          <button className="bg-blue-500 text-white px-4 py-2 rounded" onClick={handleSubmit}>
            Save Changes
          </button>

          {formData.application_status === 'approved' && (
            <button
              className="bg-green-500 text-white px-4 py-2 rounded"
              onClick={() => navigate('/student/fees')}
            >
              Pay Fees
            </button>
          )}
        </div>
      </div>
   
  );
}
