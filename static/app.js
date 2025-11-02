let questions = [];
let currentQuestionIndex = 0;
let answers = {};
let quizSubmitted = false;

async function initQuiz() {
    try {
        const response = await fetch('/api/questions');
        const data = await response.json();
        questions = data.questions;
        
        
        questions.forEach(q => {
            answers[q.id] = null;
        });
        
        document.getElementById('loading').classList.add('hidden');
        document.getElementById('quiz-container').classList.remove('hidden');
        displayQuestion(0);
    } catch (error) {
        console.error('Error loading questions:', error);
        document.getElementById('loading').innerHTML = 
            '<p class="text-red-400 text-lg">Sorular yüklenirken bir hata oluştu. Lütfen sayfayı yenileyin.</p>';
    }
}

function displayQuestion(index) {
    if (index < 0 || index >= questions.length) return;
    
    currentQuestionIndex = index;
    const question = questions[index];
    
    document.getElementById('question-number').textContent = index + 1;
    document.getElementById('question-text').textContent = question.question;
    
    const optionsContainer = document.getElementById('options-container');
    optionsContainer.innerHTML = '';
    
    question.options.forEach((option, optionIndex) => {
        const optionDiv = document.createElement('div');
        const isSelected = answers[question.id] === optionIndex;
        optionDiv.className = `option-card bg-blue-50 rounded-xl p-5 cursor-pointer border-2 ${
            isSelected ? 'selected border-yellow-400' : 'border-blue-200 hover:border-yellow-300'
        } shadow-md`;
        
        optionDiv.innerHTML = `
            <div class="flex items-center">
                <div class="flex-shrink-0 w-8 h-8 rounded-full border-2 ${
                    isSelected ? 'border-blue-900 bg-blue-900' : 'border-blue-600 bg-white'
                } flex items-center justify-center mr-4 font-bold">
                    ${isSelected ? '<i class="fas fa-check text-yellow-400 text-sm"></i>' : `<span class="text-blue-600 text-sm">${String.fromCharCode(65 + optionIndex)}</span>`}
                </div>
                <span class="text-fb-blue font-semibold text-lg">${option}</span>
            </div>
        `;
        
        optionDiv.onclick = () => selectOption(question.id, optionIndex);
        optionsContainer.appendChild(optionDiv);
    });
    
    updateProgress();
    
    document.getElementById('prev-btn').classList.toggle('hidden', index === 0);
    document.getElementById('next-btn').classList.toggle('hidden', index === questions.length - 1);
    document.getElementById('submit-btn').classList.toggle('hidden', index !== questions.length - 1);
}

function selectOption(questionId, optionIndex) {
    if (quizSubmitted) return;
    answers[questionId] = optionIndex;
    displayQuestion(currentQuestionIndex);
}

function updateProgress() {
    const answeredCount = Object.values(answers).filter(a => a !== null).length;
    const progress = (answeredCount / questions.length) * 100;
    
    document.getElementById('progress-bar').style.width = `${progress}%`;
    document.getElementById('progress-text').textContent = `${answeredCount} / ${questions.length}`;
}

function nextQuestion() {
    if (currentQuestionIndex < questions.length - 1) {
        displayQuestion(currentQuestionIndex + 1);
    }
}

function previousQuestion() {
    if (currentQuestionIndex > 0) {
        displayQuestion(currentQuestionIndex - 1);
    }
}

async function submitQuiz() {
    const unansweredQuestions = Object.entries(answers).filter(([_, answer]) => answer === null);
    
    if (unansweredQuestions.length > 0) {
        const confirmSubmit = confirm(
            `${unansweredQuestions.length} adet cevaplanmamış sorun var. Yine de testi göndermek istiyor musun?`
        );
        if (!confirmSubmit) return;
    }
    
    const submission = {
        answers: Object.entries(answers).map(([questionId, selectedAnswer]) => ({
            question_id: parseInt(questionId),
            selected_answer: selectedAnswer !== null ? selectedAnswer : -1
        }))
    };
    
    try {
        const response = await fetch('/api/submit', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(submission)
        });
        
        const results = await response.json();
        quizSubmitted = true;
        displayResults(results);
    } catch (error) {
        console.error('Error submitting quiz:', error);
        alert('Test gönderilirken bir hata oluştu. Lütfen tekrar deneyin.');
    }
}

function displayResults(results) {
    document.getElementById('quiz-container').classList.add('hidden');
    document.getElementById('results-container').classList.remove('hidden');
    
    document.getElementById('score-text').textContent = results.score;
    document.getElementById('total-text').textContent = results.total;
    document.getElementById('percentage-text').textContent = results.percentage;
    
    const resultMessage = document.getElementById('result-message');
    const percentage = results.percentage;
    
    let message = '';
    let messageClass = '';
    
    if (percentage === 100) {
        message = '🏆 MÜKEMMEL! Sen gerçek bir Fenerbahçeli! Şanlı tarihimizi ve tüm detayları biliyorsun. Haydi bastır şanlı kanarya! 🐦';
        messageClass = 'fb-yellow text-fb-blue';
    } else if (percentage >= 80) {
        message = '⭐ Harika! Sen gerçekten iyi bir Fenerbahçelisin! Takımın tarihini ve başarılarını çok iyi biliyorsun. Yense de yenilse de Fenerbahçelisin! 💛💙';
        messageClass = 'bg-yellow-100 text-fb-blue border-2 border-yellow-400';
    } else if (percentage >= 60) {
        message = '👍 İyi gidiyorsun! Fenerbahçe hakkında iyi bilgilerin var ama biraz daha çalışman gerekiyor. Milyonlarca taraftarın yan yana, bağırıyorlar hep beraber kol kola! 💛💙';
        messageClass = 'bg-blue-100 text-fb-blue border-2 border-blue-400';
    } else if (percentage >= 40) {
        message = '📚 Fenerbahçe bazen umut, Fenerbahçe bazen mutluluk, Fenerbahçe bazen hüzün senin için! Bu seviyede olmadı ama seneye kesin şampiyonsun! Daha fazla öğrenmeye devam et! 💛💙';
        messageClass = 'bg-yellow-50 text-fb-blue border-2 border-yellow-300';
    } else {
        message = '💙 Soranlara Fenerbahçeliyim diyorsun! Takımı çok iyi tanımıyorsun ama ne önemi var ki? Önemli olan bu büyük takımın bir taraftarı olmak! Bu renkleri seviyorsan sen bir Fenerbahçelisin! 💛';
        messageClass = 'bg-blue-50 text-fb-blue border-2 border-blue-300';
    }
    
    resultMessage.className = `text-xl font-bold mt-4 p-4 rounded-lg ${messageClass}`;
    resultMessage.textContent = message;
    
    const resultsList = document.getElementById('results-list');
    resultsList.innerHTML = '';
    
    results.results.forEach((result, index) => {
        const resultDiv = document.createElement('div');
        const isCorrect = result.is_correct;
        resultDiv.className = `border-2 rounded-xl p-5 shadow-md ${
            isCorrect ? 'border-yellow-400 bg-yellow-50' : 'border-red-400 bg-red-50'
        }`;
        
        resultDiv.innerHTML = `
            <div class="flex items-start">
                <div class="flex-shrink-0 mr-4">
                    <div class="w-10 h-10 rounded-full flex items-center justify-center ${
                        isCorrect ? 'fb-yellow text-fb-blue' : 'bg-red-500 text-white'
                    } font-black text-lg shadow-lg">
                        ${isCorrect ? '<i class="fas fa-check"></i>' : '<i class="fas fa-times"></i>'}
                    </div>
                </div>
                <div class="flex-1">
                    <h3 class="font-bold text-fb-blue mb-3 text-lg">Soru ${index + 1}: ${result.question}</h3>
                    <div class="space-y-2">
                        <div class="text-sm ${isCorrect ? 'text-blue-800 font-semibold' : 'text-gray-700'}">
                            <span class="font-bold">Senin cevabın:</span> 
                            ${result.selected_answer >= 0 ? result.options[result.selected_answer] : 'Cevaplanmadı'}
                        </div>
                        ${!isCorrect ? `
                            <div class="text-sm text-green-700 font-semibold">
                                <span class="font-bold">Doğru cevap:</span> ${result.options[result.correct_answer]}
                            </div>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
        
        resultsList.appendChild(resultDiv);
    });
}

function resetQuiz() {
    currentQuestionIndex = 0;
    answers = {};
    quizSubmitted = false;
    questions.forEach(q => {
        answers[q.id] = null;
    });
    
    document.getElementById('results-container').classList.add('hidden');
    document.getElementById('quiz-container').classList.remove('hidden');
    displayQuestion(0);
}

document.addEventListener('keydown', (e) => {
    if (quizSubmitted) return;
    
    if (e.key === 'ArrowLeft' && currentQuestionIndex > 0) {
        previousQuestion();
    } else if (e.key === 'ArrowRight' && currentQuestionIndex < questions.length - 1) {
        nextQuestion();
    } else if (e.key >= '1' && e.key <= '4') {
        const optionIndex = parseInt(e.key) - 1;
        const currentQuestion = questions[currentQuestionIndex];
        if (optionIndex < currentQuestion.options.length) {
            selectOption(currentQuestion.id, optionIndex);
        }
    }
});

window.addEventListener('DOMContentLoaded', initQuiz);
