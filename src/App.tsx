import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { questionBank, type Module, type Question, type Resource } from './data';
import { deriveCourseProgress, overallCourseProgress, loadCompletedLessons, saveCompletedLessons } from './courseProgress';
import { loadResources, mergeResources } from './resourcePlacement';
import { loadSavedResourceIds, saveLibraryResources, saveSavedResourceIds } from './libraryStorage';
import { backupMediaType, buildBackup, mergeBackupState, parseBackup } from './backup';
import { buildReviewSession, dueCount as srsDueCount, loadSrsCards, reviewQuestion, saveSrsCards, type SrsState } from './srs';
import { buildExamSession, examDurationSeconds, examPassPercentage } from './exam';
import { questionsForTopic, topicCategory } from './contentGenerator';
import { generateWithAI } from './aiGenerator';
import { Sidebar, Topbar } from './components';
import { Dashboard } from './dashboard';
import { ProgrammeModal } from './ProgrammeModal';
import { ResetProgressModal, ResourceModal, ScanModal } from './modals';
import { LinkModal } from './LinkModal';
import type { GeneratedContent, GenerationFormat, Page } from './types';

const quizTopics = ['Todos los temas', 'Fundamentos', 'Inferencia', 'MLOps', 'Plataforma', 'LLMOps', 'Edge AI', 'Seguridad'];

const LibraryPage = lazy(() => import('./library').then((module) => ({ default: module.LibraryPage })));
const GeneratePage = lazy(() => import('./generate').then((module) => ({ default: module.GeneratePage })));
const PracticePage = lazy(() => import('./practice').then((module) => ({ default: module.PracticePage })));
const ProgressPage = lazy(() => import('./progress').then((module) => ({ default: module.ProgressPage })));

export default function App() {
  const [page, setPage] = useState<Page>('dashboard');
  const [resources, setResources] = useState<Resource[]>(loadResources);
  const [completed, setCompleted] = useState<string[]>(loadCompletedLessons);
  const [saved, setSaved] = useState<string[]>(loadSavedResourceIds);
  const [srsCards, setSrsCards] = useState<SrsState>(loadSrsCards);
  const [quizMode, setQuizMode] = useState<'topic' | 'review' | 'exam'>('topic');
  const [examDeadline, setExamDeadline] = useState<number | null>(null);
  const [examSecondsLeft, setExamSecondsLeft] = useState<number | null>(null);
  const courseModules = useMemo(() => deriveCourseProgress(completed), [completed]);
  const [globalSearch, setGlobalSearch] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [libraryQuery, setLibraryQuery] = useState('');
  const [libraryModuleId, setLibraryModuleId] = useState('');
  const [programmeModule, setProgrammeModule] = useState<Module | null>(null);
  const [category, setCategory] = useState('Todas');
  const [scanOpen, setScanOpen] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toast, setToast] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);

  const [generationTopic, setGenerationTopic] = useState('GPU, memoria y rendimiento');
  const [generationFormat, setGenerationFormat] = useState<GenerationFormat>('Lección');
  const [generationLevel, setGenerationLevel] = useState('Intermedio');
  const [generated, setGenerated] = useState<GeneratedContent | null>(null);
  const [generating, setGenerating] = useState(false);
  const [generationError, setGenerationError] = useState('');

  const [quizTopic, setQuizTopic] = useState('Todos los temas');
  const [quizSession, setQuizSession] = useState<Question[] | null>(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  const overallProgress = overallCourseProgress(completed);
  const globalResults = useMemo(() => {
    if (!globalSearch.trim()) return [];
    const term = globalSearch.toLowerCase();
    return resources.filter((resource) => `${resource.title} ${resource.description} ${resource.category} ${resource.source}`.toLowerCase().includes(term)).slice(0, 5);
  }, [globalSearch, resources]);

  const notify = (message: string) => setToast(message);

  useEffect(() => {
    saveCompletedLessons(completed);
  }, [completed]);

  useEffect(() => {
    saveSavedResourceIds(saved);
  }, [saved]);

  useEffect(() => {
    saveSrsCards(srsCards);
  }, [srsCards]);

  useEffect(() => {
    if (examDeadline === null || quizFinished) return;
    const tick = () => {
      const left = Math.max(0, Math.ceil((examDeadline - Date.now()) / 1000));
      setExamSecondsLeft(left);
      if (left <= 0) setQuizFinished(true);
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [examDeadline, quizFinished]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(''), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const handleKeyboard = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchRef.current?.focus();
        setSearchOpen(true);
      }
      if (event.key === 'Escape') {
        setSelectedResource(null);
        setScanOpen(false);
        setLinkOpen(false);
        setResetOpen(false);
        setProgrammeModule(null);
        setSearchOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyboard);
    return () => window.removeEventListener('keydown', handleKeyboard);
  }, []);

  const resetProgress = () => {
    const persisted = saveCompletedLessons([]);
    setCompleted([]);
    setSrsCards({});
    setGenerated(null);
    setGenerationError('');
    setQuizSession(null);
    setQuestionIndex(0);
    setSelectedAnswer(null);
    setAnswered(false);
    setScore(0);
    setQuizFinished(false);
    setQuizTopic('Todos los temas');
    setExamDeadline(null);
    setExamSecondsLeft(null);
    setResetOpen(false);
    notify(persisted ? 'Progreso reiniciado a 0% y guardado.' : 'Progreso reiniciado a 0%, pero el navegador no permitió guardarlo.');
  };

  const exportProgress = () => {
    const backup = buildBackup(completed, saved, resources, srsCards);
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: backupMediaType });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `nexo-backup-${backup.exportedAt.slice(0, 10)}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    if (typeof URL.revokeObjectURL === 'function') window.setTimeout(() => URL.revokeObjectURL(url), 0);
    notify('Backup de tu progreso descargado');
  };

  const importProgress = async (file: File) => {
    const backup = parseBackup(await file.text());
    if (!backup) {
      notify('El archivo no es un backup válido de Nexo; no se cambió nada.');
      return;
    }
    const merged = mergeBackupState({ completed, saved, resources, srsCards }, backup);
    setCompleted(merged.completed);
    setSaved(merged.saved);
    setResources(merged.resources);
    setSrsCards(merged.srsCards);
    const persisted = saveLibraryResources(merged.resources);
    notify(persisted
      ? `Backup importado: ${merged.completed.length} lecciones completadas, ${merged.resources.length} recursos personalizados y ${Object.keys(merged.srsCards).length} tarjetas de repaso.`
      : 'Backup importado solo para esta sesión: no se pudo guardar en el navegador.');
  };

  const navigate = (nextPage: Page) => {
    setPage(nextPage);
    setMobileOpen(false);
    setSearchOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openResource = (resource: Resource) => {
    setSelectedResource(resource);
    setSearchOpen(false);
  };

  const toggleSaved = (id: string) => {
    setSaved((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
    notify(saved.includes(id) ? 'Recurso eliminado de guardados' : 'Recurso guardado en tu biblioteca');
  };

  const toggleCompleted = (id: string) => {
    const isCompleted = completed.includes(id);
    setCompleted((current) => isCompleted ? current.filter((item) => item !== id) : [...current, id]);
    notify(isCompleted ? 'Lección marcada como pendiente' : '¡Lección completada! Sigue así');
  };

  const addResources = (incoming: Resource[]) => {
    const updated = mergeResources(resources, incoming);
    setResources(updated);
    const persisted = saveLibraryResources(updated);
    notify(persisted
      ? `${incoming.length} secciones procesadas para tu biblioteca`
      : 'Material añadido solo para esta sesión: no se pudo guardar en el navegador.');
  };

  const addLink = (incoming: Resource[]) => {
    const updated = mergeResources(resources, incoming);
    setResources(updated);
    const persisted = saveLibraryResources(updated);
    const message = incoming.length === 1 ? 'Enlace añadido a tu biblioteca' : `${incoming.length} enlaces añadidos a tu biblioteca`;
    notify(persisted ? message : 'Enlaces añadidos solo para esta sesión: no se pudo guardar en el navegador.');
  };

  const prepareGeneration = (topic: string, format: GenerationFormat = 'Lección') => {
    setGenerationTopic(topic);
    setGenerationFormat(format);
    setGenerated(null);
    setGenerationError('');
    navigate('generate');
  };

  const generateContent = async () => {
    if (!generationTopic.trim() || generating) return;
    setGenerating(true);
    setGenerated(null);
    setGenerationError('');
    try {
      const result = await generateWithAI(generationTopic, generationFormat, generationLevel, resources);
      setGenerated(result.content);
      if (result.error) setGenerationError(result.error);
      notify(result.source === 'strata'
        ? 'Contenido generado con Strata y fuentes verificadas'
        : result.error ? 'Strata no está disponible; se usó el generador local' : 'Tu contenido local está listo para estudiar');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'No se pudo generar el contenido.';
      setGenerationError(message);
      notify('No se pudo generar el contenido');
    } finally {
      setGenerating(false);
    }
  };

  const completeGenerated = () => {
    if (!generated) return;
    if (!completed.includes(generated.id)) setCompleted((current) => [...current, generated.id]);
    notify('Lección marcada como completada');
  };

  const saveGenerated = () => {
    if (!generated) return;
    const material = generated.sections.length
      ? generated.sections.map((section) => {
        const items = section.items?.map((item) => `- ${item}`).join('\n');
        return `## ${section.heading}\n\n${[section.body, items].filter(Boolean).join('\n\n')}`;
      }).join('\n\n')
      : generated.intro;
    const resource: Resource = {
      id: generated.id,
      title: generated.title,
      description: generated.intro,
      material,
      category: topicCategory(generated.topic),
      source: 'Generado con Nexo',
      duration: generated.format === 'Test' ? 5 : 15,
      level: generated.level,
      kind: generated.format,
      questions: generated.questions,
      generatedSources: generated.sources,
      imported: true,
    };
    const updated = [resource, ...resources.filter((item) => item.id !== resource.id)];
    setResources(updated);
    const persisted = saveLibraryResources(updated);
    notify(persisted
      ? 'Contenido generado guardado en tu biblioteca'
      : 'Contenido generado guardado solo para esta sesión: no se pudo guardar en el navegador.');
  };

  const startQuiz = (selectedTopic = quizTopic, customQuestions?: Question[]) => {
    const pool = customQuestions?.length ? customQuestions : questionsForTopic(selectedTopic);
    const session = pool.slice(0, 5);
    if (!session.length) return;
    setQuizMode('topic');
    setQuizTopic(selectedTopic);
    setQuizSession(session);
    setQuestionIndex(0);
    setSelectedAnswer(null);
    setAnswered(false);
    setScore(0);
    setQuizFinished(false);
    setExamDeadline(null);
    setExamSecondsLeft(null);
    navigate('practice');
  };

  const startReview = () => {
    const session = buildReviewSession(questionBank, srsCards);
    if (!session.length) return;
    setQuizMode('review');
    setQuizTopic('Repaso');
    setQuizSession(session);
    setQuestionIndex(0);
    setSelectedAnswer(null);
    setAnswered(false);
    setScore(0);
    setQuizFinished(false);
    setExamDeadline(null);
    setExamSecondsLeft(null);
    navigate('practice');
  };

  const startExam = () => {
    const session = buildExamSession(questionBank);
    if (!session.length) return;
    setQuizMode('exam');
    setQuizTopic('Examen');
    setQuizSession(session);
    setQuestionIndex(0);
    setSelectedAnswer(null);
    setAnswered(false);
    setScore(0);
    setQuizFinished(false);
    setExamDeadline(Date.now() + examDurationSeconds * 1000);
    navigate('practice');
  };

  const selectAnswer = (index: number) => {
    if (!answered) setSelectedAnswer(index);
  };

  const checkAnswer = () => {
    if (!quizSession || selectedAnswer === null || answered) return;
    setAnswered(true);
    const question = quizSession[questionIndex];
    const correct = selectedAnswer === question.correct;
    if (correct) setScore((current) => current + 1);
    setSrsCards((current) => ({ ...current, [question.id]: reviewQuestion(current[question.id], correct) }));
  };

  const nextQuestion = () => {
    if (!quizSession) return;
    if (questionIndex >= quizSession.length - 1) {
      setQuizFinished(true);
      return;
    }
    setQuestionIndex((current) => current + 1);
    setSelectedAnswer(null);
    setAnswered(false);
  };

  const submitGlobalSearch = () => {
    if (!globalSearch.trim()) return;
    setLibraryQuery(globalSearch);
    setLibraryModuleId('');
    setCategory('Todas');
    setGlobalSearch('');
    navigate('library');
  };

  return (
    <div className="app-shell">
      <Sidebar page={page} onNavigate={navigate} open={mobileOpen} onClose={() => setMobileOpen(false)} progress={overallProgress} />
      {mobileOpen && <button className="sidebar-scrim" aria-label="Cerrar menú" onClick={() => setMobileOpen(false)} />}
      <div className="main-shell">
        <Topbar
          page={page}
          query={globalSearch}
          onQuery={setGlobalSearch}
          onSearch={submitGlobalSearch}
          onOpenResource={openResource}
          results={globalResults}
          searchOpen={searchOpen}
          setSearchOpen={setSearchOpen}
          onMenu={() => setMobileOpen(true)}
          searchRef={searchRef}
        />
        <main className="main-content">
          <Suspense fallback={<div className="page-loading" role="status">Cargando página…</div>}>
          {page === 'dashboard' && <Dashboard resources={resources} courseModules={courseModules} overallProgress={overallProgress} completedLessons={completed.length} savedCount={saved.length} onNavigate={navigate} onOpenResource={openResource} onStartQuiz={() => startQuiz('Todos los temas')} onScan={() => setScanOpen(true)} onGenerateTopic={prepareGeneration} onOpenProgramme={setProgrammeModule} />}
          {page === 'library' && <LibraryPage resources={resources} moduleId={libraryModuleId} onModuleId={setLibraryModuleId} query={libraryQuery} onQuery={setLibraryQuery} category={category} onCategory={setCategory} saved={saved} onSave={toggleSaved} onOpen={openResource} onScan={() => setScanOpen(true)} onAddLink={() => setLinkOpen(true)} />}
          {page === 'generate' && <GeneratePage topic={generationTopic} onTopic={setGenerationTopic} format={generationFormat} onFormat={setGenerationFormat} level={generationLevel} onLevel={setGenerationLevel} generated={generated} generating={generating} generationError={generationError} onGenerate={generateContent} onStartTest={() => generated && startQuiz(generated.topic, generated.questions)} onComplete={completeGenerated} onSave={saveGenerated} />}
          {page === 'practice' && <PracticePage topics={quizTopics} topic={quizTopic} onTopic={setQuizTopic} session={quizSession} questionIndex={questionIndex} selectedAnswer={selectedAnswer} answered={answered} score={score} finished={quizFinished} onStart={() => startQuiz(quizTopic)} onSelectAnswer={selectAnswer} onCheck={checkAnswer} onNext={nextQuestion} onRetry={() => quizMode === 'review' ? startReview() : quizMode === 'exam' ? startExam() : startQuiz(quizTopic, quizSession ?? undefined)} onNavigate={navigate} onReview={startReview} reviewDue={srsDueCount(srsCards)} onExam={startExam} examSecondsLeft={examSecondsLeft} isExam={quizMode === 'exam'} />}
          {page === 'progress' && <ProgressPage courseModules={courseModules} overallProgress={overallProgress} completedLessons={completed.length} studyMinutes={resources.filter((resource) => completed.includes(resource.id)).reduce((total, resource) => total + (resource.duration ?? 0), 0)} savedCount={saved.length} onNavigate={navigate} onReset={() => setResetOpen(true)} onExport={exportProgress} onImportFile={importProgress} />}
          </Suspense>
        </main>
      </div>
      {scanOpen && <ScanModal onClose={() => setScanOpen(false)} onAdd={addResources} />}
      {linkOpen && <LinkModal onClose={() => setLinkOpen(false)} onAdd={addLink} />}
      {programmeModule && <ProgrammeModal module={programmeModule} resources={resources} onClose={() => setProgrammeModule(null)} onLibrary={() => {
        setLibraryModuleId(programmeModule.id);
        setLibraryQuery('');
        setCategory('Todas');
        setProgrammeModule(null);
        navigate('library');
      }} />}
      {resetOpen && <ResetProgressModal onClose={() => setResetOpen(false)} onConfirm={resetProgress} />}
      {selectedResource && <ResourceModal resource={selectedResource} saved={saved.includes(selectedResource.id)} completed={completed.includes(selectedResource.id)} onClose={() => setSelectedResource(null)} onSave={() => toggleSaved(selectedResource.id)} onComplete={() => toggleCompleted(selectedResource.id)} onGenerate={() => { prepareGeneration(selectedResource.title); setSelectedResource(null); }} />}
      {toast && <div className="toast"><CheckCircle2 size={18} /><span>{toast}</span><button onClick={() => setToast('')}>×</button></div>}
    </div>
  );
}
