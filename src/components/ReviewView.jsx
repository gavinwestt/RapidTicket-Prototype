import React from 'react'

const ReviewView = React.memo(({ generatedTicket, saveTicket, onEdit }) => (
  <div className="view review-view">
    {generatedTicket && (
      <>
        <div className="ticket-header">
          <span className={`priority-tag ${generatedTicket.priority?.toLowerCase()}`}>
            {generatedTicket.priority}
          </span>
          <h2>{generatedTicket.issueType}</h2>
        </div>

        <div className="ticket-field">
          <label>Title</label>
          <p>{generatedTicket.title}</p>
        </div>

        <div className="ticket-field">
          <label>Location</label>
          <p>{generatedTicket.location}</p>
        </div>

        <div className="ticket-field">
          <label>Description (AI Generated)</label>
          <p className="ai-generated">{generatedTicket.description}</p>
        </div>

        <div className="ticket-field">
          <label>Work Performed</label>
          <p className="ai-generated">{generatedTicket.workPerformed}</p>
        </div>

        {generatedTicket.partsUsed && generatedTicket.partsUsed.length > 0 && (
          <div className="ticket-field">
            <label>Parts Used</label>
            <ul>
              {generatedTicket.partsUsed.map((part, i) => (
                <li key={i}>{part}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="ticket-row">
          <div className="ticket-field half">
            <label>Est. Time</label>
            <p>{generatedTicket.estimatedTime}</p>
          </div>
          <div className="ticket-field half">
            <label>Timestamp</label>
            <p>{generatedTicket.timestamp}</p>
          </div>
        </div>

        {generatedTicket.recommendations && (
          <div className="ticket-field">
            <label>Recommendations</label>
            <p>{generatedTicket.recommendations}</p>
          </div>
        )}

        {generatedTicket.safetyNotes && (
          <div className="ticket-field safety">
            <label>⚠️ Safety Notes</label>
            <p>{generatedTicket.safetyNotes}</p>
          </div>
        )}

        <div className="attached-photos">
          <label>Attached Photos</label>
          <div className="photos-row">
            {generatedTicket.beforeImages?.map((img, i) => (
              <div key={`before-${i}`} className="attached-photo">
                <img src={img} alt={`Before ${i + 1}`} />
                <span>Before {i + 1}</span>
              </div>
            ))}
            {generatedTicket.afterImages?.map((img, i) => (
              <div key={`after-${i}`} className="attached-photo">
                <img src={img} alt={`After ${i + 1}`} />
                <span>After {i + 1}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="action-buttons">
          <button className="save-btn" onClick={saveTicket}>
            ✓ Save Ticket
          </button>
          <button className="edit-btn" onClick={onEdit}>
            ✏️ Edit
          </button>
        </div>
      </>
    )}
  </div>
))

ReviewView.displayName = 'ReviewView'

export default ReviewView
