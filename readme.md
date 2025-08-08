AI Chatbot Application

A full-stack chatbot application built with React frontend and FastAPI backend, powered by Azure OpenAI.

## Project Structure

```
internshipusecase/
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   ├── Dockerfile
│   ├── index.html
│   ├── vite.config.js
│   └── tailwind.config.js
│
├── backend/
│   ├── Dockerfile
│   ├── main.py
│   └── requirements.txt
|
├── screenshots/
│   ├── chat-interface.png
│   ├── empty-message.png
│   ├── invalid-key.png
│   └── loading.png
│
├── docker-compose.yml
├── .env
├── .gitignore
└── README.md


```

## Setup Instructions

### Docker

```bash
# 1. Add Azure credentials to .env file
touch .env
# Edit .env with your API key and endpoint

# 2. Start everything with Docker
docker compose up --build

# 3. Open http://localhost:3000
```

## Testing the Application

1. **Verify backend is running:**

   - Open `http://localhost:8000/health`
   - Should return: `{"status":"healthy","azure_openai_connected":true}`

2. **The chatbot:**

   - Open the frontend in your browser
   - Type a question in the input box
   - Click "Send" or press Enter
   - Wait for the AI response

3. **Bonus features:**
   - Click "Clear" to erase conversation history
   - Observe "Thinking..." loading message during API calls

## Screenshots

### Main Chat Interface

![Chat Interface](screenshots/chat-interface.png)
_Clean and modern chat interface with message bubbles_

### Loading State

![Loading State](screenshots/loading.png)
_"Thinking..." indicator while processing_

### Empty Message

![Error Handling](screenshots/empty-message.png)
_User-friendly error messages_

### Error Handling

![Error Handling](screenshots/invalid-key.png)
_User-friendly error messages_

## API Endpoints

| Endpoint  | Method | Description           |
| --------- | ------ | --------------------- |
| `/`       | GET    | API information       |
| `/health` | GET    | Health check          |
| `/query`  | POST   | Process user question |

### Example API Request

```bash
curl -X POST "http://localhost:8000/query" \
  -H "Content-Type: application/json" \
  -d '{"question": "What is artificial intelligence?"}'
```

## Technologies Used

### Frontend

- **React 18** - UI framework
- **Tailwind CSS** - Styling
- **Lucide React** - Icons
- **Vite** - Build tool

### Backend

- **FastAPI** - Python web framework
- **Azure OpenAI SDK** - AI integration
- **Pydantic** - Data validation
- **Uvicorn** - ASGI server

## Code Documentation

### Frontend Components

**App.jsx**

- `useState` hooks manage input, messages, loading, and errors
- `sendMessage()` - Sends query to backend
- `clearConversation()` - Resets all state
- `handleKeyPress()` - Keyboard event handling

### Backend Functions

**main.py**

- `process_query()` - Main endpoint for chat queries
- Input validation and error handling
- Azure OpenAI API integration
- CORS middleware for cross-origin requests

## License

This project is created for educational purposes.

## Contributors

- Your Name - Full Stack Development

**Made with ❤️ using React, FastAPI, and Azure OpenAI**
