# Quiz Web App

A modern, interactive quiz web application built with FastAPI and a beautiful frontend interface.

## Features

- 🎯 Interactive quiz interface with smooth animations
- 📊 Real-time progress tracking
- ✅ Instant results with detailed feedback
- 🎨 Modern, responsive UI design
- ⌨️ Keyboard shortcuts support (arrow keys, number keys 1-4)
- 📱 Mobile-friendly design

## Installation

1. Install the required dependencies:
```bash
pip install -r requirements.txt
```

## Running the Application

1. Start the FastAPI server:
```bash
python app.py
```

Or using uvicorn directly:
```bash
uvicorn app:app --reload
```

2. Open your browser and navigate to:
```
http://localhost:8000
```

## API Endpoints

- `GET /` - Main quiz page
- `GET /api/questions` - Get all quiz questions
- `POST /api/submit` - Submit quiz answers and get results
- `GET /api/health` - Health check endpoint

## Usage

1. The quiz will load automatically when you open the page
2. Select an answer for each question by clicking on the option
3. Use the "Next" and "Previous" buttons to navigate between questions
4. Click "Submit Quiz" when you're ready to submit
5. View your results with detailed feedback on each question
6. Click "Take Quiz Again" to retake the quiz

## Keyboard Shortcuts

- **Left Arrow**: Previous question
- **Right Arrow**: Next question
- **1-4**: Select option 1-4 for current question

## Customization

You can customize the quiz by modifying the `quiz_questions` list in `app.py`. Each question follows this structure:

```python
{
    "id": 1,
    "question": "Your question text here",
    "options": ["Option 1", "Option 2", "Option 3", "Option 4"],
    "correct_answer": 0  # Index of the correct option (0-3)
}
```

## Technologies Used

- **Backend**: FastAPI, Python
- **Frontend**: HTML, CSS (Tailwind CSS), JavaScript
- **Icons**: Font Awesome

## License

MIT




