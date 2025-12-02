# RapidTicket 🎫

> AI-Powered Field Service Documentation - Transform photos into complete service tickets instantly.

![RapidTicket](https://img.shields.io/badge/Status-MVP-green) ![React](https://img.shields.io/badge/React-18-blue) ![Claude AI](https://img.shields.io/badge/AI-Claude%20Vision-purple)

## Overview

RapidTicket is an AI-powered field service management solution that eliminates manual data entry for field technicians. Using computer vision technology, it automatically generates comprehensive service documentation from field photos and voice notes.

**Key Value Proposition:** Field technicians waste 10-15% of billable hours on manual documentation. RapidTicket recovers this lost time by automating ticket creation with just a photo and optional voice note.

## Features

- 📸 **Multiple Photo Capture** - Up to 5 before/after photos per ticket with automatic compression
- 🎤 **Voice Notes** - Real-time speech-to-text transcription with manual editing support
- 🤖 **AI Analysis** - Claude Vision API analyzes images to identify issues, classify work, and generate descriptions
- 📋 **Auto-Generated Tickets** - Complete service tickets with issue type, priority, description, parts used, and recommendations
- 💾 **Persistent Storage** - Tickets saved to localStorage, survive page refresh
- 🔍 **Ticket Management** - View and delete saved tickets with detailed modal view
- 🎨 **Industrial Theme** - Professional amber/orange color scheme optimized for field workers

## Tech Stack

- **Frontend:** React 18 + Vite
- **Styling:** Custom CSS with CSS Variables
- **AI:** Anthropic Claude Vision API (claude-sonnet-4-20250514)
- **Speech:** Web Speech API for transcription

## Quick Start

### Prerequisites
- Node.js 18+
- Anthropic API Key (get one at [console.anthropic.com](https://console.anthropic.com))

### Installation

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/rapidticket.git
cd rapidticket

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env and add your Anthropic API key

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173` (or next available port).

### Build for Production

```bash
npm run build
```

## Project Structure

```
rapidticket/
├── src/
│   ├── components/
│   │   ├── DashboardView.jsx      # Home dashboard with stats
│   │   ├── CaptureView.jsx        # Photo capture & voice notes
│   │   ├── ReviewView.jsx         # AI-generated ticket review
│   │   ├── TicketsView.jsx        # Saved tickets list
│   │   └── TicketDetailModal.jsx  # Ticket detail modal
│   ├── App.jsx        # Main application component
│   ├── App.css        # Application styles
│   ├── main.jsx       # React entry point
│   └── index.css      # Global styles
├── public/
├── .env               # Environment variables (not tracked)
├── .env.example       # Example env file (tracked)
├── .gitignore
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## Architecture

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│  Mobile/Web UI  │────▶│  Image Capture   │────▶│  Claude Vision  │
│  (React App)    │     │  + Voice Notes   │     │  API Analysis   │
└─────────────────┘     └──────────────────┘     └────────┬────────┘
                                                          │
┌─────────────────┐     ┌──────────────────┐              │
│  Service Ticket │◀────│  Ticket          │◀─────────────┘
│  Dashboard      │     │  Generator       │
└─────────────────┘     └──────────────────┘
```

### AI Pipeline

1. **Image Analysis Agent** - Analyzes before/after photos to identify:
   - Issue type and category
   - Severity/priority level
   - Visible damage or problems
   - Work completed (from after photo)

2. **Ticket Generation Agent** - Combines image analysis with technician voice notes to generate:
   - Structured ticket description
   - Parts used/needed
   - Time estimates
   - Safety notes
   - Follow-up recommendations

## API Integration

The app uses Claude's Vision API with the following prompt structure:

```javascript
{
  model: 'claude-sonnet-4-20250514',
  max_tokens: 1024,
  messages: [{
    role: 'user',
    content: [
      { type: 'image', source: { type: 'base64', ... } },
      { type: 'text', text: 'Analysis prompt...' }
    ]
  }]
}
```

## Security Notes

⚠️ **Important:** This app uses environment variables for API keys:
- **Development:** Store your API key in `.env` (never commit this file)
- **Production:** For production deployments:
  - Use a backend proxy to protect API keys
  - Implement proper authentication
  - Never expose API keys in client-side code
  - Consider rate limiting and usage monitoring

The `.env` file is ignored by git to prevent accidental exposure.

## Future Roadmap

- [ ] Multi-agent architecture with specialized agents
- [ ] ServiceNow / Salesforce integration
- [ ] Offline mode with sync
- [ ] React Native mobile app
- [ ] Team management features
- [ ] Historical ticket analysis

## License

MIT License - See LICENSE file for details

## Team

**RapidTeam**
- William Gavin West

---

*Built for COT6930 - Generative Intelligence and Software Development Lifecycles (Fall 2025)*
*Florida Atlantic University*
