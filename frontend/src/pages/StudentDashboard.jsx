import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Notification from '../components/Notification';

const StudentDashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [error, setError] = useState('');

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

      const [appointmentsRes, profileRes] = await Promise.all([
        fetch('/api/appointments', { headers }),
        fetch('/api/auth/profile', { headers }),
      ]);

      if (appointmentsRes.ok && profileRes.ok) {
        const appointmentsData = await appointmentsRes.json();
        const profileData = await profileRes.json();
        setAppointments(appointmentsData);
        setProfile(profileData);
      } else {
        setError('Failed to load dashboard data');
      }
    } catch (err) {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  };

  const cancelAppointment = async (appointmentId) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?'))
      return;

    try {
      const response = await fetch(
        `/api/appointments/${appointmentId}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        }
      );

      if (response.ok) {
        setAppointments(appointments.filter((apt) => apt._id !== appointmentId));
      }
    } catch (err) {
      setError('Failed to cancel appointment');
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

  const totalAppointments = appointments.length;
  const pendingCount = appointments.filter((a) => a.status === 'pending').length;
  const completedCount = appointments.filter((a) => a.status === 'completed').length;
  const acceptedCount = appointments.filter((a) => a.status === 'accepted').length;

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="welcome-banner">
          <h2>Welcome, {user.name}</h2>
          <p>Here's an overview of your counselling activities and appointments.</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="dashboard-grid">
          <div className="stat-card">
            <div className="stat-number">{totalAppointments}</div>
            <div className="stat-label">Total Appointments</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{pendingCount}</div>
            <div className="stat-label">Pending</div>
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
          {['overview', 'appointments', 'profile', 'notifications'].map((tab) => (
            <button
              key={tab}
              className={`tab ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {{ overview: 'Overview', appointments: 'Appointments', profile: 'Profile', notifications: 'Notifications' }[tab]}
            </button>
          ))}
        </div>

        {activeTab === 'overview' && (
          <div>
            <div className="card">
              <div className="card-title">Quick Actions</div>
              <div className="flex gap-2">
                <Link
                  to="/book-appointment"
                  className="btn btn-primary"
                  style={{ width: 'auto', textDecoration: 'none' }}
                >
                  Book New Appointment
                </Link>
                <button
                  className="btn btn-secondary"
                  onClick={() => setActiveTab('appointments')}
                >
                  View All Appointments
                </button>
              </div>
            </div>

            <div className="card">
              <div className="card-title">Recent Appointments</div>
              {appointments.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">No Data</div>
                  <p>No appointments yet. Book your first session!</p>
                  <Link
                    to="/book-appointment"
                    className="btn btn-primary"
                    style={{ width: 'auto', textDecoration: 'none', marginTop: '16px', display: 'inline-block' }}
                  >
                    Book Appointment
                  </Link>
                </div>
              ) : (
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>Counselor</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {appointments.slice(0, 5).map((apt) => (
                        <tr key={apt._id}>
                          <td>
                            <strong>{apt.counselor?.name}</strong>
                            <div style={{ fontSize: '12px', color: '#666' }}>
                              {apt.counselor?.specialization}
                            </div>
                          </td>
                          <td>{new Date(apt.date).toLocaleDateString()}</td>
                          <td>{apt.timeSlot}</td>
                          <td>
                            <span className={`badge ${getStatusBadge(apt.status)}`}>
                              {apt.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'appointments' && (
          <div className="card">
            <div className="flex-between mb-4">
              <div className="card-title" style={{ border: 'none', padding: 0, margin: 0 }}>
                All Appointments
              </div>
              <Link
                to="/book-appointment"
                className="btn btn-primary"
                style={{ width: 'auto', textDecoration: 'none' }}
              >
                + New Appointment
              </Link>
            </div>

            {appointments.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">No Data</div>
                <p>No appointments found.</p>
              </div>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Counselor</th>
                      <th>Date</th>
                      <th>Time Slot</th>
                      <th>Reason</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appointments.map((apt) => (
                      <tr key={apt._id}>
                        <td>
                          <strong>{apt.counselor?.name}</strong>
                          <div style={{ fontSize: '12px', color: '#888' }}>
                            {apt.counselor?.specialization}
                          </div>
                        </td>
                        <td>{new Date(apt.date).toLocaleDateString()}</td>
                        <td>{apt.timeSlot}</td>
                        <td>
                          <span style={{ maxWidth: '150px', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {apt.reason}
                          </span>
                        </td>
                        <td>
                          <span className={`badge ${getStatusBadge(apt.status)}`}>
                            {apt.status}
                          </span>
                        </td>
                        <td>
                          {apt.status === 'pending' && (
                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() => cancelAppointment(apt._id)}
                            >
                              Cancel
                            </button>
                          )}
                          {apt.counselorNotes && (
                            <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                              Notes available
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'profile' && profile && (
          <div className="card">
            <div className="card-title">My Profile</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              {[
                { label: 'Full Name', value: profile.name },
                { label: 'Email', value: profile.email },
                { label: 'Role', value: profile.role },
                { label: 'Student ID', value: profile.studentId || 'N/A' },
                { label: 'Department', value: profile.department || 'N/A' },
                { label: 'Member Since', value: new Date(profile.createdAt).toLocaleDateString() },
              ].map((item) => (
                <div key={item.label}>
                  <div style={{ fontSize: '12px', color: '#888', textTransform: 'uppercase', fontWeight: '600', marginBottom: '4px' }}>
                    {item.label}
                  </div>
                  <div style={{ fontSize: '15px', color: '#333', fontWeight: '500' }}>
                    {item.value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'notifications' && profile && (
          <div className="card">
            <div className="card-title">
              Notifications
              {profile.notifications?.filter((n) => !n.isRead).length > 0 && (
                <span className="notif-badge">
                  {profile.notifications.filter((n) => !n.isRead).length}
                </span>
              )}
            </div>
            <Notification notifications={profile.notifications || []} />
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentDashboard;