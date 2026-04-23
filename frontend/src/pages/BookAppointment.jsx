import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const BookAppointment = () => {
  const [counselors, setCounselors] = useState([]);
  const [selectedCounselor, setSelectedCounselor] = useState(null);
  const [formData, setFormData] = useState({
    counselorId: '',
    date: '',
    timeSlot: '',
    reason: '',
  });
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const { user } = useAuth();
  const navigate = useNavigate();

  const timeSlots = [
    '09:00 AM - 09:30 AM',
    '09:30 AM - 10:00 AM',
    '10:00 AM - 10:30 AM',
    '10:30 AM - 11:00 AM',
    '11:00 AM - 11:30 AM',
    '11:30 AM - 12:00 PM',
    '02:00 PM - 02:30 PM',
    '02:30 PM - 03:00 PM',
    '03:00 PM - 03:30 PM',
    '03:30 PM - 04:00 PM',
    '04:00 PM - 04:30 PM',
    '04:30 PM - 05:00 PM',
  ];

  useEffect(() => {
    fetchCounselors();
  }, []);

  const fetchCounselors = async () => {
    try {
      const response = await fetch('/api/users/counselors', {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setCounselors(data);
      }
    } catch (err) {
      setError('Failed to load counselors');
    } finally {
      setFetchLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });

    if (name === 'counselorId') {
      const counselor = counselors.find((c) => c._id === value);
      setSelectedCounselor(counselor || null);
    }
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.counselorId || !formData.date || !formData.timeSlot || !formData.reason) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/appointments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess('Appointment booked successfully!');
        setFormData({ counselorId: '', date: '', timeSlot: '', reason: '' });
        setSelectedCounselor(null);
        setTimeout(() => navigate('/student-dashboard'), 2000);
      } else {
        setError(data.message || 'Failed to book appointment');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getMinDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  if (fetchLoading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading counselors...</p>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="page-header">
          <h1>Book Appointment</h1>
          <p>Schedule a counselling session with an available counselor.</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', alignItems: 'start' }}>
          <div className="card">
            <div className="card-title">Appointment Details</div>

            {error && <div className="alert alert-error">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Select Counselor *</label>
                <select
                  name="counselorId"
                  value={formData.counselorId}
                  onChange={handleChange}
                  required
                >
                  <option value="">-- Choose a Counselor --</option>
                  {counselors.map((counselor) => (
                    <option key={counselor._id} value={counselor._id}>
                      {counselor.name}{counselor.specialization ? ` - ${counselor.specialization}` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Appointment Date *</label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  min={getMinDate()}
                  required
                />
              </div>

              <div className="form-group">
                <label>Time Slot *</label>
                <select
                  name="timeSlot"
                  value={formData.timeSlot}
                  onChange={handleChange}
                  required
                >
                  <option value="">-- Select Time Slot --</option>
                  {timeSlots.map((slot) => (
                    <option key={slot} value={slot}>{slot}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Reason for Counselling *</label>
                <textarea
                  name="reason"
                  value={formData.reason}
                  onChange={handleChange}
                  placeholder="Briefly describe the reason for this session..."
                  required
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="btn btn-success"
                  disabled={loading}
                  style={{ flex: 1 }}
                >
                  {loading ? 'Booking...' : 'Book Appointment'}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => navigate('/student-dashboard')}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>

          <div>
            {selectedCounselor ? (
              <div className="card">
                <div className="card-title">Counselor Information</div>
                <div className="counselor-avatar">
                  {selectedCounselor.name.charAt(0).toUpperCase()}
                </div>
                <div className="counselor-name">{selectedCounselor.name}</div>
                <div className="counselor-spec">
                  {selectedCounselor.specialization || 'General Counselling'}
                </div>
                <div style={{ fontSize: '14px', color: '#555' }}>
                  {selectedCounselor.email}
                </div>

                {selectedCounselor.availability && selectedCounselor.availability.length > 0 && (
                  <div style={{ marginTop: '16px' }}>
                    <div style={{ fontWeight: '600', marginBottom: '8px', fontSize: '13px', color: '#444' }}>
                      Available Days:
                    </div>
                    {selectedCounselor.availability.map((slot, index) => (
                      <div key={index} style={{ fontSize: '13px', color: '#555', padding: '4px 0' }}>
                        {slot.day}: {slot.startTime} - {slot.endTime}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="card">
                <div className="card-title">Available Counselors</div>
                {counselors.length === 0 ? (
                  <div className="empty-state">
                    <p>No counselors available</p>
                  </div>
                ) : (
                  <div>
                    {counselors.map((c) => (
                      <div
                        key={c._id}
                        style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 0', borderBottom: '1px solid #f0f0f0' }}
                      >
                        <div
                          className="counselor-avatar"
                          style={{ width: '40px', height: '40px', fontSize: '16px', margin: 0 }}
                        >
                          {c.name.charAt(0)}
                        </div>
                        <div>
                          <div style={{ fontWeight: '600', fontSize: '14px' }}>{c.name}</div>
                          <div style={{ fontSize: '12px', color: '#888' }}>
                            {c.specialization || 'General Counselling'}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookAppointment;