import React from 'react';

const Notification = ({ notifications = [] }) => {
  if (!notifications.length) {
    return <p style={{ color: '#6b7280' }}>No notifications yet.</p>;
  }

  return (
    <div style={{ display: 'grid', gap: '10px' }}>
      {notifications.map((notification, index) => (
        <div
          key={notification._id || index}
          style={{
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
            padding: '10px 12px',
            background: notification.isRead ? '#ffffff' : '#eff6ff',
          }}
        >
          <p style={{ margin: 0, color: '#1f2937' }}>{notification.message}</p>
        </div>
      ))}
    </div>
  );
};

export default Notification;
