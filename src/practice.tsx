import { ArrowRight, Brain, Check, CheckCircle2, ChevronRight, Clock3, RotateCcw, Target, Timer, Trophy, X } from 'lucide-react';
import type { Question } from './data';
import { examPassPercentage } from './exam';
import type { Page } from './types';

const formatCountdown = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

export function PracticePage({ topics, topic, onTopic, session, questionIndex, selectedAnswer, answered, score, finished, onStart, onSelectAnswer, onCheck, onNext, onRetry, onNavigate, onReview, reviewDue, onExam, examSecondsLeft, isExam }: {
  topics: string[];
  topic: string;
  onTopic: (value: string) => void;
  session: Question[] | null;
  questionIndex: number;
  selectedAnswer: number | null;
  answered: boolean;
  score: number;
  finished: boolean;
  onStart: () => void;
  onSelectAnswer: (index: number) => void;
  onCheck: () => void;
  onNext: () => void;
  onRetry: () => void;
  onNavigate: (page: Page) => void;
  onReview: () => void;
  reviewDue: number;
  onExam: () => void;
  examSecondsLeft: number | null;
  isExam: boolean;
}) {
  if (!session) {
    return (
      <div className="page practice-page">
        <div className="page-heading"><div><div className="eyebrow"><Target size={14} /> PRACTICA CON PROPÓSITO</div><h1>Aprender se nota al practicar.</h1><p>Tests cortos para convertir conceptos en criterio.</p></div></div>
        <div className="practice-start-grid">
          <section className="practice-start-card"><div className="practice-target"><Target size={40} strokeWidth={1.4} /><span className="target-pulse" /></div><span className="section-kicker">TEST DE CONOCIMIENTO</span><h2>¿Listo para ponerlo a prueba?</h2><p>Cinco preguntas, explicación inmediata y espacio para repasar lo que falle.</p><label className="field-label" htmlFor="quiz-topic">Elige un tema</label><select id="quiz-topic" value={topic} onChange={(event) => onTopic(event.target.value)}>{topics.map((item) => <option key={item}>{item}</option>)}</select><button className="button primary start-quiz-button" onClick={onStart}><Target size={17} /> Comenzar test <ArrowRight size={16} /></button><div className="practice-review-row"><button className="button secondary" onClick={onReview}><Brain size={16} /> Repaso inteligente</button><span className="practice-review-note">{reviewDue > 0 ? `${reviewDue} ${reviewDue === 1 ? 'pregunta lista' : 'preguntas listas'} para repasar` : 'Las preguntas que falles volverán antes'}</span></div><div className="practice-review-row"><button className="button secondary" onClick={onExam}><Timer size={16} /> Modo examen</button><span className="practice-review-note">10 preguntas aleatorias · 10 minutos de cronómetro</span></div><div className="practice-meta"><span><Clock3 size={15} /> 5 minutos</span><span><CheckCircle2 size={15} /> Corrección incluida</span></div></section>
          <aside className="practice-tips"><span className="section-kicker">ANTES DE EMPEZAR</span><h3>Pequeños tests.<br />Grandes avances.</h3><div className="tip-item"><span>01</span><div><strong>Responde sin prisa</strong><p>No busques la respuesta perfecta. El objetivo es entender el razonamiento.</p></div></div><div className="tip-item"><span>02</span><div><strong>Lee la explicación</strong><p>Cada respuesta incluye el porqué, incluso si aciertas.</p></div></div><div className="tip-item"><span>03</span><div><strong>Repite lo que falle</strong><p>El error es una señal de qué repasar después.</p></div></div></aside>
        </div>
      </div>
    );
  }

  if (finished) {
    const percentage = Math.round((score / session.length) * 100);
    return <div className="page practice-page"><div className="results-card"><div className="results-trophy"><Trophy size={38} /></div><span className="section-kicker">{isExam ? 'EXAMEN COMPLETADO' : 'TEST COMPLETADO'}</span><h1>{percentage >= 80 ? '¡Buen trabajo!' : percentage >= 60 ? 'Vas por buen camino.' : 'Todo suma para aprender.'}</h1><p>Has respondido correctamente a <strong>{score} de {session.length}</strong> preguntas.</p>{isExam && <p className="exam-verdict"><strong>{percentage >= examPassPercentage ? 'Apto' : 'No apto'}</strong> en el examen simulado (se aprueba con {examPassPercentage}%).</p>}<div className="score-ring" style={{ background: `conic-gradient(#7467e8 ${percentage * 3.6}deg, #ececf5 0deg)` }}><div><strong>{percentage}%</strong><span>aciertos</span></div></div><div className="results-breakdown"><span><CheckCircle2 size={16} />{score} correctas</span><span><X size={16} />{session.length - score} para repasar</span></div><div className="results-actions"><button className="button primary" onClick={onRetry}><RotateCcw size={16} /> Repetir test</button><button className="button secondary" onClick={() => onNavigate('dashboard')}>Volver al panel <ArrowRight size={16} /></button></div></div></div>;
  }

  const question = session[questionIndex];
  const progress = ((questionIndex + (answered ? 1 : 0)) / session.length) * 100;
  return (
    <div className="page practice-page quiz-page">
      <div className="quiz-topline"><button className="back-link" onClick={() => onNavigate('dashboard')}>← Salir del test</button><span>{topic}</span>{examSecondsLeft !== null && <span className={`quiz-timer ${examSecondsLeft <= 60 ? 'urgent' : ''}`}><Timer size={14} /> {formatCountdown(examSecondsLeft)}</span>}<span className="quiz-counter">Pregunta {questionIndex + 1} de {session.length}</span></div>
      <div className="quiz-progress"><span style={{ width: `${progress}%` }} /></div>
      <div className="quiz-layout">
        <section className="question-card"><span className="section-kicker">ELIGE LA MEJOR RESPUESTA</span><h1>{question.question}</h1><div className="answer-list">{question.options.map((option, index) => {
          const isSelected = selectedAnswer === index;
          const isCorrect = question.correct === index;
          const showCorrect = answered && isCorrect;
          const showWrong = answered && isSelected && !isCorrect;
          return <button key={option} className={`answer-option ${isSelected ? 'selected' : ''} ${showCorrect ? 'correct' : ''} ${showWrong ? 'wrong' : ''}`} onClick={() => onSelectAnswer(index)} disabled={answered}><span className="answer-letter">{String.fromCharCode(65 + index)}</span><span>{option}</span><span className="answer-state">{showCorrect ? <CheckCircle2 size={18} /> : showWrong ? <X size={18} /> : isSelected ? <span className="selected-dot" /> : null}</span></button>;
        })}</div>{answered && <div className={`answer-explanation ${selectedAnswer === question.correct ? 'success' : 'error'}`}>{selectedAnswer === question.correct ? <CheckCircle2 size={19} /> : <LightbulbIcon />}<div><strong>{selectedAnswer === question.correct ? '¡Correcto!' : 'Casi. Este es el concepto clave:'}</strong><p>{question.explanation}</p></div></div>}<div className="quiz-actions">{!answered ? <button className="button primary" disabled={selectedAnswer === null} onClick={onCheck}>Comprobar respuesta <Check size={16} /></button> : <button className="button primary" onClick={onNext}>{questionIndex === session.length - 1 ? 'Ver resultados' : 'Siguiente pregunta'}<ChevronRight size={16} /></button>}</div></section>
        <aside className="quiz-aside"><span className="section-kicker">TU PROGRESO</span><div className="quiz-score"><strong>{score}</strong><span>aciertos hasta ahora</span></div><div className="quiz-aside-line" /><p>Lee la explicación aunque aciertes. Es la parte que más ayuda a consolidar.</p><div className="quiz-aside-footer"><Target size={16} /> Un test a la vez</div></aside>
      </div>
    </div>
  );
}

function LightbulbIcon() {
  return <span className="explanation-icon">✦</span>;
}
