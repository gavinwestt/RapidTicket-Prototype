import { useState, useRef, useEffect } from 'react'
import './App.css'
import DashboardView from './components/DashboardView'
import CaptureView from './components/CaptureView'
import ReviewView from './components/ReviewView'
import TicketsView from './components/TicketsView'

// API Configuration
const ANTHROPIC_API_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY

function App() {
  const [currentView, setCurrentView] = useState('dashboard')
  const [tickets, setTickets] = useState([
    {
      id: 1,
      title: 'HVAC Unit Malfunction',
      location: 'Building A • 10:23 AM',
      status: 'complete',
      priority: 'medium'
    },
    {
      id: 2,
      title: 'Pipe Leak - Bathroom',
      location: 'Unit 203 • 9:45 AM',
      status: 'pending',
      priority: 'high'
    },
    {
      id: 3,
      title: 'Electrical Panel Issue',
      location: 'Basement • 8:30 AM',
      status: 'complete',
      priority: 'low'
    }
  ])
  
  // Capture state
  const [captureData, setCaptureData] = useState({
    beforeImages: [],  // Changed to array for multiple photos
    afterImages: [],   // Changed to array for multiple photos
    audioBlob: null,
    audioTranscript: '',
    location: '',
    photoType: 'before'
  })
  
  // Generated ticket state
  const [generatedTicket, setGeneratedTicket] = useState(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysisStatus, setAnalysisStatus] = useState('')
  
  // Audio recording
  const [isRecording, setIsRecording] = useState(false)
  const mediaRecorderRef = useRef(null)
  const audioChunksRef = useRef([])

  // File input refs
  const beforeInputRef = useRef(null)
  const afterInputRef = useRef(null)

  // LocalStorage persistence
  useEffect(() => {
    // Load tickets on mount
    const stored = localStorage.getItem('rapidticket_tickets')
    if (stored) {
      try {
        const data = JSON.parse(stored)
        setTickets(data.tickets || [])
      } catch (e) {
        console.error('Error loading tickets:', e)
      }
    }
  }, [])

  useEffect(() => {
    // Save tickets when changed (skip initial render)
    if (tickets.length > 0 || localStorage.getItem('rapidticket_tickets')) {
      localStorage.setItem('rapidticket_tickets', JSON.stringify({
        version: '1.0',
        tickets: tickets
      }))
    }
  }, [tickets])

  const handleImageUpload = (e, type) => {
    const file = e.target.files[0]
    if (file) {
      const arrayKey = type === 'before' ? 'beforeImages' : 'afterImages'
      const totalPhotos = captureData.beforeImages.length + captureData.afterImages.length

      // Limit to 5 photos total
      if (totalPhotos >= 5) {
        alert('Maximum 5 photos allowed per ticket')
        return
      }

      // Compress image to 75% quality
      const reader = new FileReader()
      reader.onloadend = () => {
        const img = new Image()
        img.onload = () => {
          const canvas = document.createElement('canvas')
          canvas.width = img.width
          canvas.height = img.height
          const ctx = canvas.getContext('2d')
          ctx.drawImage(img, 0, 0)
          const compressedImage = canvas.toDataURL('image/jpeg', 0.75)

          setCaptureData(prev => ({
            ...prev,
            [arrayKey]: [...prev[arrayKey], compressedImage]
          }))
        }
        img.src = reader.result
      }
      reader.readAsDataURL(file)
    }
    // Reset the input so the same file can be selected again
    e.target.value = ''
  }

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      mediaRecorderRef.current = new MediaRecorder(stream)
      audioChunksRef.current = []
      
      mediaRecorderRef.current.ondataavailable = (e) => {
        audioChunksRef.current.push(e.data)
      }
      
      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' })
        setCaptureData(prev => ({ ...prev, audioBlob }))
        
        // Use Web Speech API for transcription
        transcribeAudio()
      }
      
      mediaRecorderRef.current.start()
      setIsRecording(true)
    } catch (err) {
      console.error('Error accessing microphone:', err)
      alert('Could not access microphone. Please check permissions.')
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop())
      setIsRecording(false)
    }
  }

  const transcribeAudio = () => {
    // Using Web Speech API for real-time transcription
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
      const recognition = new SpeechRecognition()
      recognition.continuous = false
      recognition.interimResults = false
      
      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript
        setCaptureData(prev => ({ ...prev, audioTranscript: transcript }))
      }
      
      recognition.start()
    }
  }

  // Live speech recognition for real-time transcription
  const startLiveTranscription = () => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
      const recognition = new SpeechRecognition()
      recognition.continuous = true
      recognition.interimResults = true
      
      recognition.onresult = (event) => {
        let finalTranscript = ''
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript + ' '
          }
        }
        if (finalTranscript) {
          setCaptureData(prev => ({
            ...prev,
            audioTranscript: (prev.audioTranscript + ' ' + finalTranscript).trim()
          }))
        }
      }
      
      recognition.start()
      setIsRecording(true)
      
      mediaRecorderRef.current = recognition
    }
  }

  const stopLiveTranscription = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
    }
  }

  const analyzeAndGenerateTicket = async () => {
    if (!captureData.beforeImages || captureData.beforeImages.length === 0) {
      alert('Please capture at least one BEFORE photo before generating ticket')
      return
    }

    setIsAnalyzing(true)
    setAnalysisStatus('Analyzing images with AI...')

    try {
      // Prepare image data for Claude Vision API
      const imageContent = []

      // Add all BEFORE images
      captureData.beforeImages.forEach((img, idx) => {
        const base64Data = img.split(',')[1]
        const mediaType = img.split(';')[0].split(':')[1]
        imageContent.push({
          type: 'image',
          source: {
            type: 'base64',
            media_type: mediaType,
            data: base64Data
          }
        })
        imageContent.push({
          type: 'text',
          text: `BEFORE photo ${idx + 1} of ${captureData.beforeImages.length} - showing the issue.`
        })
      })

      // Add all AFTER images
      captureData.afterImages.forEach((img, idx) => {
        const base64Data = img.split(',')[1]
        const mediaType = img.split(';')[0].split(':')[1]
        imageContent.push({
          type: 'image',
          source: {
            type: 'base64',
            media_type: mediaType,
            data: base64Data
          }
        })
        imageContent.push({
          type: 'text',
          text: `AFTER photo ${idx + 1} of ${captureData.afterImages.length} - showing the completed work.`
        })
      })

      const technicianNotes = captureData.audioTranscript || 'No audio notes provided'
      const locationInfo = captureData.location || 'Location not specified'

      imageContent.push({
        type: 'text',
        text: `
You are an AI assistant for field service technicians. Analyze the provided maintenance/repair photos and generate a complete service ticket.

Technician's voice notes: "${technicianNotes}"
Location: "${locationInfo}"

Based on the images and notes, generate a detailed service ticket in the following JSON format:
{
  "issueType": "Brief category (e.g., Plumbing - Water Leak, HVAC - Malfunction, Electrical - Panel Issue)",
  "priority": "HIGH, MEDIUM, or LOW based on severity",
  "title": "Concise title for the ticket",
  "location": "Location details",
  "description": "Detailed description of the issue identified from the photos (2-3 sentences)",
  "workPerformed": "Description of work completed if after photo shows repairs (2-3 sentences), or 'Pending' if no after photo",
  "partsUsed": ["List of parts that appear to have been used or would be needed"],
  "estimatedTime": "Estimated labor time in hours",
  "recommendations": "Any follow-up recommendations",
  "safetyNotes": "Any safety concerns observed"
}

Respond ONLY with the JSON object, no additional text.`
      })

      setAnalysisStatus('Sending to Claude Vision API...')

      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': ANTHROPIC_API_KEY,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true'
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1024,
          messages: [
            {
              role: 'user',
              content: imageContent
            }
          ]
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error?.message || 'API request failed')
      }

      setAnalysisStatus('Processing AI response...')
      const data = await response.json()
      const aiResponse = data.content[0].text

      // Parse the JSON response
      let ticketData
      try {
        ticketData = JSON.parse(aiResponse)
      } catch (e) {
        // Try to extract JSON from response
        const jsonMatch = aiResponse.match(/\{[\s\S]*\}/)
        if (jsonMatch) {
          ticketData = JSON.parse(jsonMatch[0])
        } else {
          throw new Error('Could not parse AI response')
        }
      }

      setGeneratedTicket({
        ...ticketData,
        id: Date.now(),
        timestamp: new Date().toLocaleString(),
        beforeImages: captureData.beforeImages,
        afterImages: captureData.afterImages,
        technicianNotes: captureData.audioTranscript
      })

      setCurrentView('review')
    } catch (error) {
      console.error('Error analyzing images:', error)
      alert(`Error: ${error.message}`)
    } finally {
      setIsAnalyzing(false)
      setAnalysisStatus('')
    }
  }

  const saveTicket = () => {
    if (generatedTicket) {
      setTickets(prev => [{
        id: generatedTicket.id,
        title: generatedTicket.title,
        location: generatedTicket.location,
        status: generatedTicket.afterImages?.length > 0 ? 'complete' : 'pending',
        priority: generatedTicket.priority?.toLowerCase() || 'medium',
        fullData: generatedTicket
      }, ...prev])

      // Reset capture data
      setCaptureData({
        beforeImages: [],
        afterImages: [],
        audioBlob: null,
        audioTranscript: '',
        location: '',
        photoType: 'before'
      })
      setGeneratedTicket(null)
      setCurrentView('dashboard')
    }
  }

  const resetCapture = () => {
    setCaptureData({
      beforeImages: [],
      afterImages: [],
      audioBlob: null,
      audioTranscript: '',
      location: '',
      photoType: 'before'
    })
    setGeneratedTicket(null)
  }

  const deleteTicket = (ticketId) => {
    setTickets(prev => prev.filter(t => t.id !== ticketId))
  }

  // Dashboard View



  return (
    <div className="app">
      <header className="app-header">
        <h1>RapidTicket</h1>
        <div className="header-status">
          <span className="status-dot"></span>
          <span>AI Ready</span>
        </div>
      </header>

      <main className="app-main">
        {currentView === 'dashboard' && (
          <DashboardView tickets={tickets} />
        )}
        {currentView === 'capture' && (
          <CaptureView
            captureData={captureData}
            setCaptureData={setCaptureData}
            isRecording={isRecording}
            isAnalyzing={isAnalyzing}
            analysisStatus={analysisStatus}
            beforeInputRef={beforeInputRef}
            afterInputRef={afterInputRef}
            handleImageUpload={handleImageUpload}
            startLiveTranscription={startLiveTranscription}
            stopLiveTranscription={stopLiveTranscription}
            analyzeAndGenerateTicket={analyzeAndGenerateTicket}
          />
        )}
        {currentView === 'review' && (
          <ReviewView
            generatedTicket={generatedTicket}
            saveTicket={saveTicket}
            onEdit={() => setCurrentView('capture')}
          />
        )}
        {currentView === 'tickets' && (
          <TicketsView
            tickets={tickets}
            onDeleteTicket={deleteTicket}
          />
        )}
      </main>

      <nav className="app-nav">
        <button 
          className={currentView === 'dashboard' ? 'active' : ''}
          onClick={() => setCurrentView('dashboard')}
        >
          <span className="nav-icon">🏠</span>
          <span>Home</span>
        </button>
        <button 
          className={currentView === 'capture' ? 'active' : ''}
          onClick={() => { resetCapture(); setCurrentView('capture'); }}
        >
          <span className="nav-icon">📷</span>
          <span>Capture</span>
        </button>
        <button
          className={currentView === 'tickets' ? 'active' : ''}
          onClick={() => setCurrentView('tickets')}
        >
          <span className="nav-icon">📋</span>
          <span>Tickets</span>
        </button>
        <button>
          <span className="nav-icon">👤</span>
          <span>Profile</span>
        </button>
      </nav>
    </div>
  )
}

export default App
