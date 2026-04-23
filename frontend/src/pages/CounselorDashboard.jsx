import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Notification from '../components/Notification';

const CounselorDashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [profile, setProfile] = useState(null);
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('appointments');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [noteForm, setNoteForm] = useState({
    notes: '',
    recommendations: '',
    isConfidential: true,
  });
  const [showAvailabilityModal, setShowAvailabilityModal] = useState(false);
  const [availabilityForm, setAvailabilityForm] = useState({
    day: '',
    startTime: '',
    endTime: '',
  });

  const { user } = useAuth();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const headers = {
        Authorization: `Bearer ${user.token}`,
        'Content-Type': 'application/json',
      };

      const [appointmentsRes, profileRes, notesRes] = await Promise.all([
        fetch('/api/appointments', { headers }),
        fetch('/api/auth/profile', { headers }),
        fetch('/api/notes', { headers }),
      ]);

      if (appointmentsRes.ok) setAppointments(await appointmentsRes.json());
      if (profileRes.ok) setProfile(await profileRes.json());
      if (notesRes.ok) setNotes(await notesRes.json());
    } catch (err) {
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const updateAppointmentStatus = async (appointmentId, status) => {
    try {
      const response = await fetch(
        `/api/appointments/${appointmentId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${user.token}`,
          },
          body: JSON.stringify({ status }),
        }
      );

      if (response.ok) {
        const updatedApt = await response.json();
        setAppointments(appointments.map((apt) => apt._id === appointmentId ? updatedApt : apt));
        setSuccess(`Appointment ${status} successfully`);
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (err) {
      setError('Failed to update appointment');
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch('/api/notes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({
          appointmentId: selectedAppointment._id,
          studentId: selectedAppointment.student._id,
          notes: noteForm.notes,
          recommendations: noteForm.recommendations,
          isConfidential: noteForm.isConfidential,
        }),
      });

      if (response.ok) {
        const newNote = await response.json();
        setNotes([...notes, newNote]);
        setShowNoteModal(false);
        setNoteForm({ notes: '', recommendations: '', isConfidential: true });
        setSelectedAppointment(null);
        setSuccess('Session note added successfully');
        setTimeout(() => setSuccess(''), 3000);
        await updateAppointmentStatus(selectedAppointment._id, 'completed');
      }
    } catch (err) {
      setError('Failed to add session note');
    }
  };

  const handleAddAvailability = async (e) => {
    e.preventDefault();

    try {
      const currentAvailability = profile?.availability || [];
      const updatedAvailability = [...currentAvailability, availabilityForm];

      const response = await fetch(`/api/users/${user._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({ availability: updatedAvailability }),
      });

      if (response.ok) {
        const updatedUser = await response.json();
        setProfile(updatedUser);
        setShowAvailabilityModal(false);
        setAvailabilityForm({ day: '', startTime: '', endTime: '' });
        setSuccess('Availability updated successfully');
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (err) {
      setError('Failed to update availability');
    }
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      pending: 'badge-pending',
      accepted: 'badge-accepted',
      rejected: 'badge-rejected',
      completed: 'badge-completed',
      cancelled: 'badge-cancelled',
    };
    return statusMap[status] || 'badge-pending';
  };

  const pendingCount = appointments.filter((a) => a.status === 'pending').length;
  const acceptedCount = appointments.filter((a) => a.status === 'accepted').length;
  const completedCount = appointments.filter((a) => a.status === 'completed').length;

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="welcome-banner">
          <h2>Counselor Dashboard</h2>
          <p>Welcome, {user.name}. Manage your appointments and student sessions here.</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <div className="dashboard-grid">
          <div className="stat-card">
            <div className="stat-number">{appointments.length}</div>
            <div className="stat-label">Total Appointments</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{pendingCount}</div>
            <div className="stat-label">Pending Requests</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{acceptedCount}</div>
            <div className="stat-label">Accepted</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{completedCount}</div>
            <div className="stat-label">Completed</div>
          </div>
        </div>

        <div className="tabs">
          {['appointments', 'notes', 'availability', 'notifications'].map((tab) => (
            <button
              key={tab}
              className={`tab ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {{ appointments: `Appointments ${pendingCount > 0 ? `(${pendingCount})` : ''}`, notes: 'Session Notes', availability: 'Availability', notifications: 'Notifications' }[tab]}
            </button>
          ))}
        </div>

        {activeTab === 'appointments' && (
          <div className="card">
            <div className="card-title">Appointment Requests</div>
            {appointments.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">No Data</div>
                <p>No appointments yet.</p>
              </div>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Date</th>
                      <th>Time</th>
                      <th>Reason</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appointments.map((apt) => (
                      <tr key={apt._id}>
                        <td>
                          <strong>{apt.student?.name}</strong>
                          <div style={{ fontSize: '12px', color: '#888' }}>{apt.student?.studentId}</div>
                        </td>
                        <td>{new Date(apt.date).toLocaleDateString()}</td>
                        <td>{apt.timeSlot}</td>
                        <td>
                          <span style={{ maxWidth: '140px', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {apt.reason}
                          </span>
                        </td>
                        <td>
                          <span className={`badge ${getStatusBadge(apt.status)}`}>{apt.status}</span>
                        </td>
                        <td>
                          <div className="flex gap-2">
                            {apt.status === 'pending' && (
                              <>
                                <button className="btn btn-success btn-sm" onClick={() => updateAppointmentStatus(apt._id, 'accepted')}>
                                  Accept
                                </button>
                                <button className="btn btn-danger btn-sm" onClick={() => updateAppointmentStatus(apt._id, 'rejected')}>
                                  Reject
                                </button>
                              </>
                            )}
                            {apt.status === 'accepted' && (
                              <button
                                className="btn btn-primary btn-sm"
                                onClick={() => { setSelectedAppointment(apt); setShowNoteModal(true); }}
                              >
                                Add Note
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'notes' && (
          <div className="card">
            <div className="card-title">Session Notes</div>
            {notes.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">No Data</div>
                <p>No session notes yet.</p>
              </div>
            ) : (
              <div>
                {notes.map((note) => (
                  <div key={note._id} style={{ border: '1px solid #e8eaf6', borderRadius: '10px', padding: '20px', marginBottom: '16px', background: '#f8f9ff' }}>
                    <div className="flex-between mb-4">
                      <strong style={{ color: '#1a237e' }}>Student: {note.student?.name}</strong>
                      <div className="flex gap-2">
                        {note.isConfidential && (
                          <span style={{ fontSize: '12px', color: '#c62828', fontWeight: '600' }}>Confidential</span>
                        )}
                        <span style={{ fontSize: '12px', color: '#888' }}>
                          {new Date(note.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <div style={{ marginBottom: '12px' }}>
                      <strong style={{ fontSize: '13px', color: '#444' }}>Session Notes:</strong>
                      <p style={{ fontSize: '14px', color: '#555', marginTop: '4px' }}>{note.notes}</p>
                    </div>
                    {note.recommendations && (
                      <div>
                        <strong style={{ fontSize: '13px', color: '#444' }}>Recommendations:</strong>
                        <p style={{ fontSize: '14px', color: '#555', marginTop: '4px' }}>{note.recommendations}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'availability' && (
          <div className="card">
            <div className="flex-between mb-4">
              <div className="card-title" style={{ border: 'none', padding: 0, margin: 0 }}>My Availability</div>
              <button className="btn btn-primary" style={{ width: 'auto' }} onClick={() => setShowAvailabilityModal(true)}>
                + Add Slot
              </button>
            </div>

            {profile?.availability && profile.availability.length > 0 ? (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Day</th>
                      <th>Start Time</th>
                      <th>End Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {profile.availability.map((slot, index) => (
                      <tr key={index}>
                        <td><strong>{slot.day}</strong></td>
                        <td>{slot.startTime}</td>
                        <td>{slot.endTime}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="empty-state">
                <div className="empty-icon">No Data</div>
                <p>No availability slots added yet.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'notifications' && profile && (
          <div className="card">
            <div className="card-title">Notifications</div>
            <Notification notifications={profile.notifications || []} />
          </div>
        )}
      </div>

      {showNoteModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Add Session Note</h3>
              <button className="modal-close" onClick={() => { setShowNoteModal(false); setSelectedAppointment(null); }}>×</button>
            </div>

            <div style={{ marginBottom: '16px', fontSize: '14px', color: '#666' }}>
              Student: <strong>{selectedAppointment?.student?.name}</strong>
              <span style={{ marginLeft: '12px' }}>
                Date: <strong>{new Date(selectedAppointment?.date).toLocaleDateString()}</strong>
              </span>
            </div>

            <form onSubmit={handleAddNote}>
              <div className="form-group">
                <label>Session Notes *</label>
                <textarea
                  value={noteForm.notes}
                  onChange={(e) => setNoteForm({ ...noteForm, notes: e.target.value })}
                  placeholder="Enter detailed session notes..."
                  required
                  style={{ minHeight: '120px' }}
                />
              </div>

              <div className="form-group">
                <label>Recommendations</label>
                <textarea
                  value={noteForm.recommendations}
                  onChange={(e) => setNoteForm({ ...noteForm, recommendations: e.target.value })}
                  placeholder="Follow-up recommendations..."
                />
              </div>

              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <input
                    type="checkbox"
                    checked={noteForm.isConfidential}
                    onChange={(e) => setNoteForm({ ...noteForm, isConfidential: e.target.checked })}
                    style={{ width: 'auto' }}
                  />
                  Mark as Confidential
                </label>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowNoteModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-success">Save Note</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAvailabilityModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Add Availability Slot</h3>
              <button className="modal-close" onClick={() => setShowAvailabilityModal(false)}>×</button>
            </div>

            <form onSubmit={handleAddAvailability}>
              <div className="form-group">
                <label>Day *</label>
                <select
                  value={availabilityForm.day}
                  onChange={(e) => setAvailabilityForm({ ...availabilityForm, day: e.target.value })}
                  required
                >
                  <option value="">-- Select Day --</option>
                  {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((day) => (
                    <option key={day} value={day}>{day}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Start Time *</label>
                <input
                  type="time"
                  value={availabilityForm.startTime}
                  onChange={(e) => setAvailabilityForm({ ...availabilityForm, startTime: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>End Time *</label>
                <input
                  type="time"
                  value={availabilityForm.endTime}
                  onChange={(e) => setAvailabilityForm({ ...availabilityForm, endTime: e.target.value })}
                  required
                />
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAvailabilityModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-success">Add Slot</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CounselorDashboard;