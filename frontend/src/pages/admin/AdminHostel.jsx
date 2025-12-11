import React, { useState, useEffect } from 'react';
import axios from 'axios';

const AdminHostel = () => {
  const initialFormState = {
    name: '',
    type: 'boys',
    total_rooms: 0,
    address: '',
    warden_name: '',
    contact_number: '',
    facilities: '',
  };

  const [formData, setFormData] = useState(initialFormState);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('success');
  const [hostels, setHostels] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [showAll, setShowAll] = useState(false); // state to control "Load More"

  // Fetch hostels from backend
  const fetchHostels = async () => {
    try {
      const response = await axios.get('http://localhost:3001/api/adminhostel');
      setHostels(response.data);
    } catch (error) {
      console.error('Failed to fetch hostels:', error);
      setMessageType('error');
      setMessage('Failed to load hostels.');
    }
  };

  useEffect(() => {
    fetchHostels();
  }, []);

  // Handle changes in the form inputs
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleClear = () => {
    setFormData(initialFormState);
    setEditingId(null);
    setMessage('');
    setMessageType('success');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.type || !formData.address) {
      setMessageType('error');
      setMessage('Name, type, and address are required.');
      return;
    }

    try {
      if (editingId) {
        await axios.put(`http://localhost:3001/api/adminhostel/${editingId}`, formData);
        setMessageType('success');
        setMessage('Hostel info updated successfully!');
      } else {
        await axios.post('http://localhost:3001/api/adminhostel', formData);
        setMessageType('success');
        setMessage('Hostel info added successfully!');
      }
      handleClear();
      fetchHostels();
    } catch (error) {
      console.error('Error submitting data:', error);
      setMessageType('error');
      setMessage('Failed to submit data.');
    }
  };

  const handleEdit = (hostel) => {
    setFormData({ ...hostel });
    setEditingId(hostel.id);
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm('Are you sure you want to delete this hostel?');
    if (!confirmDelete) return;

    try {
      await axios.delete(`http://localhost:3001/api/adminhostel/${id}`);
      setMessageType('success');
      setMessage('Hostel deleted successfully!');
      fetchHostels();
    } catch (error) {
      console.error('Delete failed:', error);
      setMessageType('error');
      setMessage('Failed to delete hostel.');
    }
  };

  // Limit displayed hostels if not showing all
  const displayedHostels = showAll ? hostels : hostels.slice(0, 9);

  return (
    <div className="container mx-auto px-4 py-4">
      <h2 className="text-3xl font-semibold mb-8 text-left text-gray-800">
        Admin Hostel Management
      </h2>

      {/* Form Section */}
      <div className="flex justify-center mb-8">
        <div className="w-full max-w-lg bg-white border border-gray-200 p-6 rounded-lg shadow-lg">
          <form onSubmit={handleSubmit} className="space-y-4">
  <div>
    <label className="block text-gray-700 font-medium mb-1">Hostel Name</label>
    <input
      type="text"
      name="name"
      value={formData.name}
      onChange={handleChange}
      placeholder="Enter hostel name"
      className="w-full border border-gray-300 rounded-lg py-2 px-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
      required
    />
  </div>

  <div>
    <label className="block text-gray-700 font-medium mb-1">Type</label>
    <select
      name="type"
      value={formData.type}
      onChange={handleChange}
      className="w-full border border-gray-300 rounded-lg py-2 px-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
      required
    >
      <option value="boys">Boys</option>
      <option value="girls">Girls</option>
      <option value="co-ed">Co-ed</option>
    </select>
  </div>

  <div>
    <label className="block text-gray-700 font-medium mb-1">Total Rooms</label>
    <input
      type="number"
      name="total_rooms"
      value={formData.total_rooms}
      onChange={handleChange}
      placeholder="Enter total number of rooms"
      min="0"
      className="w-full border border-gray-300 rounded-lg py-2 px-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
    />
  </div>

  <div>
    <label className="block text-gray-700 font-medium mb-1">Address</label>
    <textarea
      name="address"
      value={formData.address}
      onChange={handleChange}
      placeholder="Enter hostel address"
      className="w-full border border-gray-300 rounded-lg py-2 px-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
      required
    />
  </div>

  <div>
    <label className="block text-gray-700 font-medium mb-1">Warden Name</label>
    <input
      type="text"
      name="warden_name"
      value={formData.warden_name}
      onChange={handleChange}
      placeholder="Enter warden's name"
      className="w-full border border-gray-300 rounded-lg py-2 px-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
    />
  </div>

  <div>
    <label className="block text-gray-700 font-medium mb-1">Contact Number</label>
    <input
      type="text"
      name="contact_number"
      value={formData.contact_number}
      onChange={handleChange}
      placeholder="Enter contact number"
      className="w-full border border-gray-300 rounded-lg py-2 px-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
    />
  </div>

  <div>
    <label className="block text-gray-700 font-medium mb-1">Facilities</label>
    <textarea
      name="facilities"
      value={formData.facilities}
      onChange={handleChange}
      placeholder="E.g., WiFi, Mess, Laundry"
      className="w-full border border-gray-300 rounded-lg py-2 px-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
    />
  </div>

  <div className="flex gap-4">
    <button
      type="submit"
      className="bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg py-2 px-4 w-full transition"
    >
      {editingId ? 'Update Hostel' : 'Add Hostel'}
    </button>
    <button
      type="button"
      onClick={handleClear}
      className="bg-gray-500 hover:bg-gray-600 text-white font-semibold rounded-lg py-2 px-4 w-full transition"
    >
      Clear
    </button>
  </div>

  {message && (
    <p className={`text-center mt-2 text-sm ${messageType === 'error' ? 'text-red-600' : 'text-green-600'}`}>
      {message}
    </p>
  )}
</form>

        </div>
      </div>

      {/* Grid View Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
        {displayedHostels.length ? (
          displayedHostels.map((hostel) => (
            <div
              key={hostel.id}
              className="bg-white border border-gray-200 p-6 rounded-lg shadow-md transition transform hover:scale-105 hover:shadow-xl"
            >
              <h4 className="text-xl font-bold mb-2 text-gray-800">{hostel.name}</h4>
              <p className="text-gray-600"><span className="font-semibold">Type:</span> {hostel.type}</p>
              <p className="text-gray-600"><span className="font-semibold">Rooms:</span> {hostel.total_rooms}</p>
              <p className="text-gray-600"><span className="font-semibold">Address:</span> {hostel.address}</p>
              <p className="text-gray-600"><span className="font-semibold">Warden:</span> {hostel.warden_name}</p>
              <p className="text-gray-600"><span className="font-semibold">Contact:</span> {hostel.contact_number}</p>
              <p className="text-gray-600"><span className="font-semibold">Facilities:</span> {hostel.facilities}</p>
              <div className="mt-4 flex justify-between">
                <button
                  onClick={() => handleEdit(hostel)}
                  className="bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-2 px-4 rounded transition-colors"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(hostel.id)}
                  className="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        ) : (
          <p className="text-center text-gray-500">No hostels available.</p>
        )}
      </div>

      {/* Load More Button */}
      {hostels.length > 9 && !showAll && (
        <div className="flex justify-center mt-8">
          <button
            className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-6 rounded"
            onClick={() => setShowAll(true)}
          >
            Load More
          </button>
        </div>
      )}
    </div>
  );
};

export default AdminHostel;
