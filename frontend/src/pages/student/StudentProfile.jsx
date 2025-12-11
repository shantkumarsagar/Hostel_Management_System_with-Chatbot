import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function StudentProfile() {
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    roll_number: '',
    emergency_contact: '',
    address: ''
  });
  const [message, setMessage] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get('http://localhost:3001/api/student/profile', {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        });
        setProfile({
          name: res.data.name,
          email: res.data.email,
          roll_number: res.data.roll_number || '',
          emergency_contact: res.data.emergency_contact || '',
          address: res.data.address || ''
        });
      } catch (err) {
        setMessage(err.response?.data?.message || 'Error fetching profile.');
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    try {
      const res = await axios.post(
        'http://localhost:3001/api/student/profile',
        {
          roll_number: profile.roll_number,
          emergency_contact: profile.emergency_contact,
          address: profile.address
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        }
      );
      setMessage(res.data.message);
      setIsEditing(false);
      setTimeout(() => {
        window.location.reload();
      }, 500);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Update failed.');
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-8 bg-white shadow-lg rounded-lg mt-10">
      <h2 className="text-3xl font-bold mb-4 text-center text-gray-800">Student Profile</h2>

      {message && (
        <div
          className={`mb-6 text-center text-sm p-2 rounded border ${
            message.toLowerCase().includes('fail')
              ? 'text-red-700 bg-red-100 border-red-300'
              : 'text-green-700 bg-green-100 border-green-300'
          }`}
        >
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8 text-gray-700">
        <div>
          <label className="block font-semibold mb-1">Name</label>
          <p className="bg-gray-50 border border-gray-300 rounded-lg p-3">{profile.name}</p>
        </div>

        <div>
          <label className="block font-semibold mb-1">Email</label>
          <p className="bg-gray-50 border border-gray-300 rounded-lg p-3">{profile.email}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label className="block mb-2 font-medium text-gray-700">Roll Number</label>
          <input
            type="text"
            name="roll_number"
            value={profile.roll_number}
            onChange={handleChange}
            disabled={!isEditing}
            className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
          />
        </div>

        <div>
          <label className="block mb-2 font-medium text-gray-700">Emergency Contact</label>
          <input
            type="text"
            name="emergency_contact"
            value={profile.emergency_contact}
            onChange={handleChange}
            disabled={!isEditing}
            className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block mb-2 font-medium text-gray-700">Address</label>
          <input
            type="text"
            name="address"
            value={profile.address}
            onChange={handleChange}
            disabled={!isEditing}
            className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
          />
        </div>
      </div>

      <div className="mt-6 text-center">
        {isEditing ? (
          <button
            onClick={handleSave}
            className="bg-blue-600 text-white font-medium py-2 px-8 rounded-lg hover:bg-blue-700 transition duration-200"
          >
            Save
          </button>
        ) : (
          <button
            onClick={() => setIsEditing(true)}
            className="bg-gray-700 text-white font-medium py-2 px-8 rounded-lg hover:bg-gray-800 transition duration-200"
          >
            Edit Profile
          </button>
        )}
      </div>
    </div>
  );
}
