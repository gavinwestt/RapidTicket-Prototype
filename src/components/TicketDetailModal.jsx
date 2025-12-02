import React from 'react'

const TicketDetailModal = ({ ticket, onClose }) => {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Ticket Details</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          <div className="ticket-header">
            <span className={`priority-tag ${ticket.priority?.toLowerCase()}`}>
              {ticket.priority}
            </span>
            <h3>{ticket.issueType}</h3>
          </div>

          <div className="ticket-field">
            <label>Title</label>
            <p>{ticket.title}</p>
          </div>

          <div className="ticket-field">
            <label>Location</label>
            <p>{ticket.location}</p>
          </div>

          <div className="ticket-field">
            <label>Description</label>
            <p>{ticket.description}</p>
          </div>

          <div className="ticket-field">
            <label>Work Performed</label>
            <p>{ticket.workPerformed}</p>
          </div>

          {ticket.partsUsed && ticket.partsUsed.length > 0 && (
            <div className="ticket-field">
              <label>Parts Used</label>
              <ul>
                {ticket.partsUsed.map((part, i) => (
                  <li key={i}>{part}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="ticket-row">
            <div className="ticket-field half">
              <label>Est. Time</label>
              <p>{ticket.estimatedTime}</p>
            </div>
            <div className="ticket-field half">
              <label>Timestamp</label>
              <p>{ticket.timestamp}</p>
            </div>
          </div>

          {ticket.recommendations && (
            <div className="ticket-field">
              <label>Recommendations</label>
              <p>{ticket.recommendations}</p>
            </div>
          )}

          {ticket.safetyNotes && (
            <div className="ticket-field safety">
              <label>⚠️ Safety Notes</label>
              <p>{ticket.safetyNotes}</p>
            </div>
          )}

          <div className="attached-photos">
            <label>Attached Photos</label>
            <div className="photos-row">
              {ticket.beforeImages?.map((img, i) => (
                <div key={`before-${i}`} className="attached-photo">
                  <img src={img} alt={`Before ${i + 1}`} />
                  <span>Before {i + 1}</span>
                </div>
              ))}
              {ticket.afterImages?.map((img, i) => (
                <div key={`after-${i}`} className="attached-photo">
                  <img src={img} alt={`After ${i + 1}`} />
                  <span>After {i + 1}</span>
                </div>
              ))}
            </div>
          </div>

          {ticket.technicianNotes && (
            <div className="ticket-field">
              <label>Technician Notes</label>
              <p>{ticket.technicianNotes}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default TicketDetailModal
