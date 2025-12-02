import React from 'react'

const CaptureView = React.memo(({
  captureData,
  setCaptureData,
  isRecording,
  isAnalyzing,
  analysisStatus,
  beforeInputRef,
  afterInputRef,
  handleImageUpload,
  startLiveTranscription,
  stopLiveTranscription,
  analyzeAndGenerateTicket
}) => {
  const currentImages = captureData.photoType === 'before' ? captureData.beforeImages : captureData.afterImages
  const totalPhotos = captureData.beforeImages.length + captureData.afterImages.length
  const canAddMore = totalPhotos < 5

  const removeImage = (index) => {
    const arrayKey = captureData.photoType === 'before' ? 'beforeImages' : 'afterImages'
    setCaptureData(prev => ({
      ...prev,
      [arrayKey]: prev[arrayKey].filter((_, i) => i !== index)
    }))
  }

  return (
    <div className="view capture-view">
      <div className="location-input">
        <input
          type="text"
          placeholder="📍 Enter location (e.g., Building A, Floor 3)"
          value={captureData.location}
          onChange={(e) => setCaptureData(prev => ({ ...prev, location: e.target.value }))}
        />
      </div>

      <div className="photo-section">
        <h3>Issue Photos ({totalPhotos}/5)</h3>
        <div className="photo-type-toggle">
          <button
            className={captureData.photoType === 'before' ? 'active' : ''}
            onClick={() => setCaptureData(prev => ({ ...prev, photoType: 'before' }))}
          >
            Before ({captureData.beforeImages.length})
          </button>
          <button
            className={captureData.photoType === 'after' ? 'active' : ''}
            onClick={() => setCaptureData(prev => ({ ...prev, photoType: 'after' }))}
          >
            After ({captureData.afterImages.length})
          </button>
        </div>

        <div className="photo-grid">
          {currentImages.map((img, idx) => (
            <div key={idx} className="photo-preview-grid">
              <img src={img} alt={`${captureData.photoType} ${idx + 1}`} />
              <button className="remove-photo" onClick={() => removeImage(idx)}>×</button>
            </div>
          ))}

          {canAddMore && (
            <div className="upload-zone-grid" onClick={() => {
              if (captureData.photoType === 'before') {
                beforeInputRef.current?.click()
              } else {
                afterInputRef.current?.click()
              }
            }}>
              <span className="upload-icon">📷</span>
              <p>Add {captureData.photoType} photo</p>
            </div>
          )}
        </div>

        <input
          ref={beforeInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={(e) => handleImageUpload(e, 'before')}
          style={{ display: 'none' }}
        />
        <input
          ref={afterInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={(e) => handleImageUpload(e, 'after')}
          style={{ display: 'none' }}
        />

        <div className="photo-thumbnails">
          <div className={`thumbnail ${captureData.beforeImages.length > 0 ? 'has-image' : ''}`}>
            {captureData.beforeImages.length > 0 ? (
              <>
                <img src={captureData.beforeImages[0]} alt="Before" />
                <span className="photo-count">{captureData.beforeImages.length}</span>
              </>
            ) : (
              <span>Before</span>
            )}
          </div>
          <div className={`thumbnail ${captureData.afterImages.length > 0 ? 'has-image' : ''}`}>
            {captureData.afterImages.length > 0 ? (
              <>
                <img src={captureData.afterImages[0]} alt="After" />
                <span className="photo-count">{captureData.afterImages.length}</span>
              </>
            ) : (
              <span>After</span>
            )}
          </div>
        </div>
      </div>

      <div className="audio-section">
        <h3>Voice Notes</h3>
        <div className="audio-controls">
          <button
            className={`record-btn ${isRecording ? 'recording' : ''}`}
            onClick={isRecording ? stopLiveTranscription : startLiveTranscription}
          >
            {isRecording ? '⏹ Stop Recording' : '🎤 Start Recording'}
          </button>
        </div>

        {captureData.audioTranscript && (
          <div className="transcript-box">
            <label>Transcript:</label>
            <p>{captureData.audioTranscript}</p>
          </div>
        )}

        <textarea
          placeholder="Or type additional notes here..."
          value={captureData.audioTranscript}
          onChange={(e) => setCaptureData(prev => ({ ...prev, audioTranscript: e.target.value }))}
        />
      </div>

      <button
        className="generate-btn"
        onClick={analyzeAndGenerateTicket}
        disabled={isAnalyzing || captureData.beforeImages.length === 0}
      >
        {isAnalyzing ? analysisStatus : '✨ Generate Ticket with AI'}
      </button>
    </div>
  )
})

CaptureView.displayName = 'CaptureView'

export default CaptureView
