import React from 'react'

const DashboardView = React.memo(({ tickets }) => (
  <div className="view dashboard-view">
    <div className="stats-row">
      <div className="stat-card">
        <span className="stat-number">{tickets.filter(t => t.status === 'complete').length + tickets.filter(t => t.status === 'pending').length}</span>
        <span className="stat-label">Tickets Today</span>
      </div>
      <div className="stat-card">
        <span className="stat-number">{tickets.filter(t => t.status === 'pending').length}</span>
        <span className="stat-label">Pending Review</span>
      </div>
    </div>

    <h2 className="section-title">Recent Tickets</h2>

    <div className="tickets-list">
      {tickets.map(ticket => (
        <div key={ticket.id} className={`ticket-card priority-${ticket.priority}`}>
          <div className="ticket-info">
            <h3>{ticket.title}</h3>
            <p>{ticket.location}</p>
          </div>
          <span className={`status-badge ${ticket.status}`}>
            {ticket.status === 'complete' ? 'Complete' : 'Pending'}
          </span>
        </div>
      ))}
    </div>
  </div>
))

DashboardView.displayName = 'DashboardView'

export default DashboardView
