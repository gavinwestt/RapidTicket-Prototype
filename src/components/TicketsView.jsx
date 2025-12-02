import React, { useState } from 'react'
import TicketDetailModal from './TicketDetailModal'

const TicketsView = ({ tickets, onDeleteTicket }) => {
  const [selectedTicket, setSelectedTicket] = useState(null)

  return (
    <div className="view tickets-view">
      <h2 className="section-title">All Tickets ({tickets.length})</h2>

      <div className="tickets-list">
        {tickets.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">📋</span>
            <p>No tickets yet</p>
            <span className="empty-hint">Create your first ticket from the Capture tab</span>
          </div>
        ) : (
          tickets.map(ticket => (
            <div
              key={ticket.id}
              className={`ticket-card priority-${ticket.priority}`}
              onClick={() => setSelectedTicket(ticket.fullData)}
            >
              <div className="ticket-info">
                <h3>{ticket.title}</h3>
                <p>{ticket.location}</p>
                <span className={`status-badge ${ticket.status}`}>
                  {ticket.status === 'complete' ? 'Complete' : 'Pending'}
                </span>
              </div>
              <button
                className="delete-ticket-btn"
                onClick={(e) => {
                  e.stopPropagation()
                  if (confirm(`Delete ticket "${ticket.title}"?`)) {
                    onDeleteTicket(ticket.id)
                  }
                }}
              >
                🗑️
              </button>
            </div>
          ))
        )}
      </div>

      {selectedTicket && (
        <TicketDetailModal
          ticket={selectedTicket}
          onClose={() => setSelectedTicket(null)}
        />
      )}
    </div>
  )
}

export default TicketsView
