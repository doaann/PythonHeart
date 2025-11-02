from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel
from typing import List, Dict, Optional
import uvicorn

app = FastAPI(title="Fenerbahçe Quiz App", version="1.1.0")

# Mount static files directory
app.mount("/static", StaticFiles(directory="static"), name="static")


# --- Model Definitions ---

class Question(BaseModel):
    id: int
    question: str
    options: List[str]
    correct_answer: int


class Answer(BaseModel):
    question_id: int
    selected_answer: int


class QuizSubmission(BaseModel):
    answers: List[Answer]


# --- Fenerbahçe Quiz Soruları (Tam 16 Soru) ---
quiz_questions: List[Question] = [
    Question(
        id=1,
        question="100 gol rekorunun kırıldığı sezon (1988-89) 100. golü hangi futbolcu atmıştır?",
        options=["Aykut Kocaman", "Turhan Sofuoğlu", "Rıdvan Dilmen"],
        correct_answer=0
    ),
    Question(
        id=2,
        question="Fenerbahçe'de en uzun süre başkanlık yapan kimdir?",
        options=["Şükrü Saracoğlu", "Aziz Yıldırım", "Ali Şen"],
        correct_answer=1
    ),
    Question(
        id=3,
        question="Hangi futbolcu Fenerbahçe'de forma giymemiştir (sadece teknik direktörlük yapmıştır)?",
        options=["Didi", "Lefter Küçükandonyadis", "Can Bartu"],
        correct_answer=0
    ),
    Question(
        id=4,
        question="Bu futbolculardan hangisi Fenerbahçe'de oynamıştır?",
        options=["Lukas Podolski", "Mathieu Valbuena", "Arda Turan"],
        correct_answer=1
    ),
    Question(
        id=5,
        question="Fenerbahçe formasıyla en fazla maça çıkan futbolcu hangisidir?",
        options=["Alexsandro de Souza", "Cem Pamiroğlu", "Müjdat Yetkiner"],
        correct_answer=2
    ),
    Question(
        id=6,
        question="Fenerbahçe'den İtalya'nın Fiorentina takımına transfer olan efsane futbolcu kimdir?",
        options=["Cemil Turan", "Lefter Küçükandonyadis", "Aykut Kocaman"],
        correct_answer=1
    ),
    Question(
        id=7,
        question="Fenerbahçe'de hem teknik direktörlük hem futbolculuk yapan kimdir?",
        options=["Ziya Şengül", "Mustafa Denizli", "Ersun Yanal"],
        correct_answer=0
    ),
    Question(
        id=8,
        question="Fenerbahçe, 2017 Temmuz itibariyle Avrupa Kupalarında en son hangi takımla oynamıştır?",
        options=["S.S.Lazio", "FC Krasnodar", "SL Benfica"],
        correct_answer=1
    ),
    Question(
        id=9,
        question="Fenerbahçe Şükrü Saracoğlu Stadyumu nerede?",
        options=["Ataşehir", "Kadıköy", "Üsküdar"],
        correct_answer=1
    ),
    Question(
        id=10,
        question="Fenerbahçe formasıyla Avrupa Kupalarında en fazla gol atan futbolcu kimdir?",
        options=["Elvir Boliç", "Tuncay Şanlı", "Alex de Souza"],
        correct_answer=2
    ),
    Question(
        id=11,
        question="Hangi futbolcu Fenerbahçe formasıyla Süper Lig'de gol kralı olmuştur?",
        options=["Ogün Altıparmak", "Rıdvan Dilmen", "Elvir Baliç"],
        correct_answer=0
    ),
    Question(
        id=12,
        question="Fenerbahçe Süper Kupa'yı en son hangi yıl kazandı?",
        options=["2011", "2013", "2014"],
        correct_answer=2
    ),
    Question(
        id=13,
        question="Haziran 2018 öncesinde Galatasaray'a atılan son derbi golü kimindi?",
        options=["Moussa Sow", "Josef de Souza", "Robin van Persie"],
        correct_answer=1
    ),
    Question(
        id=14,
        question="3 Haziran 2018 tarihinde yapılan seçimle Fenerbahçe başkanı kim olmuştur?",
        options=["Ali Koç", "Aziz Yıldırım"],
        correct_answer=0
    ),
    Question(
        id=15,
        question="Fenerbahçe'nin UEFA Avrupa Ligi'ndeki (eski UEFA Kupası) en büyük başarısı nedir?",
        options=["Çeyrek Final", "Yarı Final", "Final"],
        correct_answer=1
    ),
    Question(
        id=16,
        question="Hangi efsane futbolcu 'Sinyor' lakabıyla bilinirdi?",
        options=["Can Bartu", "Zeki Rıza Sporel", "Cemil Turan"],
        correct_answer=0
    )
]

# Create a dictionary for quick lookups
questions_dict: Dict[int, Question] = {q.id: q for q in quiz_questions}


# --- API Endpoints ---

@app.get("/")
async def read_root():
    return FileResponse("static/index.html")


@app.get("/api/questions", response_model=Dict[str, List[Question]])
async def get_questions():
    """Get all quiz questions"""
    return {"questions": quiz_questions}


@app.post("/api/submit")
async def submit_quiz(submission: QuizSubmission):
    """Submit quiz answers and get results"""
    results = []
    correct_count = 0
    total_questions = len(quiz_questions)

    for answer in submission.answers:
        question = questions_dict.get(answer.question_id)
        if not question:
            raise HTTPException(status_code=404, detail=f"Question {answer.question_id} not found")

        is_correct = answer.selected_answer == question.correct_answer
        if is_correct:
            correct_count += 1

        results.append({
            "question_id": answer.question_id,
            "question": question.question,
            "selected_answer": answer.selected_answer,
            "correct_answer": question.correct_answer,
            "is_correct": is_correct,
            "options": question.options
        })

    score_percentage = (correct_count / total_questions) * 100 if total_questions > 0 else 0

    return {
        "results": results,
        "score": correct_count,
        "total": total_questions,
        "percentage": round(score_percentage, 2)
    }


@app.get("/api/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "questions_count": len(quiz_questions)}


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8001)

