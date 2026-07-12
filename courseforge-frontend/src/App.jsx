import { useState, useRef, useEffect, useCallback } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Sparkles, Download, Type, Heading1, Image as ImageIcon, MousePointerClick, ListChecks, Trash2, GripVertical, FileUp, Globe, BookOpen, ChevronRight, ChevronLeft, CreditCard, Video, RotateCcw, Play, List, Quote, Layers, AlignLeft, AlignCenter, AlignRight, AlignJustify, ShieldCheck, ToggleLeft, PenLine, Mic, FileText, Table, Save, CheckCircle, Eye, X, ChevronDown, Copy, Plus, RefreshCw, Square, Circle, Triangle, Lock, Upload, Gamepad2, Pencil } from 'lucide-react';
import LoginPage from './components/auth/LoginPage';
import ProtectedRoute from './components/auth/ProtectedRoute';


// Core UI & Storage
import Dashboard from './Dashboard';
import AICourseGeneratorModal from './components/ui/AICourseGeneratorModal';
import RichTextEditor from './components/ui/RichTextEditor';
import { createLocalCourse, saveCourseToBrowser } from './utils/storage';
import './App.css'; // <-- External CSS Import

// Content Blocks
import ColumnsGridBlock from './components/blocks/ColumnsGridBlock';
import FlashcardBlock from './components/blocks/FlashcardBlock';
import ImageBlock from './components/blocks/ImageBlock';
import ImageStackBlock from './components/blocks/ImageStackBlock';
import ImageHotspotBlock from './components/blocks/ImageHotspotBlock';
import ThreeSixtyImageHotspotBlock from './components/blocks/ThreeSixtyImageHotspotBlock';
import InteractiveVideoBlock from './components/blocks/InteractiveVideoBlock';
import StorylineVideoBlock from './components/blocks/StorylineVideoBlock';
import VideoBlock from './components/blocks/VideoBlock';
import ProcessBlock from './components/blocks/ProcessBlock';
import TableBlock from './components/blocks/TableBlock';
import AudioBlock from './components/blocks/AudioBlock';
import QuizBlock from './components/blocks/QuizBlock';
import GameQuizBlock from './components/blocks/GameQuizBlock';
import TrueFalseBlock from './components/blocks/TrueFalseBlock';
import FillBlankBlock from './components/blocks/FillBlankBlock';
import ButtonBlock from './components/blocks/ButtonBlock';
import ListBlock from './components/blocks/ListBlock';
import QuoteBlock from './components/blocks/QuoteBlock';
import MultiSelectBlock from './components/blocks/MultiSelectBlock';
import MatchingBlock from './components/blocks/MatchingBlock';
import TabsBlock from './components/blocks/TabsBlock';
import ScenarioBlock from './components/blocks/ScenarioBlock';
import CanvasBlock from './components/blocks/CanvasBlock';
import AccordionBlock from './components/blocks/AccordianBlock';
import StatementBlock from './components/blocks/StatementBlock';

// --- API Utilities ---
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'https://course-forge-tpxk.onrender.com').replace(/\/+$/, '');
const buildApiUrl = (path) => `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
const buildBackendAssetUrl = (path) => {
  if (!path) return path;
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
};

// --- Helper Functions ---
const FILL_BLANK_TOKEN = /____/g;

const countFillBlankPlaceholders = (question = '') => {
  const matches = String(question).match(FILL_BLANK_TOKEN);
  return matches ? matches.length : 0;
};

const normalizeFillBlankAnswers = (question = '', answers = [], legacyAnswer = '') => {
  const explicitAnswerCount = Array.isArray(answers) ? answers.length : 0;
  const desiredCount = Math.max(explicitAnswerCount, countFillBlankPlaceholders(question), 1);
  const source = Array.isArray(answers) && answers.length > 0
    ? answers
    : [legacyAnswer || ''];
  return Array.from({ length: desiredCount }, (_, index) => source[index] ?? '');
};

const normalizeAuthoringSlides = (slides = []) => (
  (slides || []).map(slide => ({
    ...slide,
    elements: (slide.elements || []).map(block => {
      if (block.type !== 'fill_blanks') return block;
      const answers = normalizeFillBlankAnswers(block.question, block.answers, block.answer);
      return {
        ...block,
        answers,
        answer: answers[0] || '',
      };
    }),
  }))
);

const makeEditorId = (prefix = 'id') => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

const formatCanvasMeasure = (value) => (
  Number.isFinite(value) ? String(Number(value.toFixed(2))) : ''
);

const clampCanvasMeasure = (value, item, axis) => {
  const max = axis === 'w' ? 100 - item.x : 100 - item.y;
  return Math.min(Math.max(value, 5), max);
};

const cloneSubBlockWithFreshIds = (subBlock) => ({
  ...subBlock,
  id: makeEditorId('subblock'),
});

const cloneBlockWithFreshIds = (block) => {
  const clonedBlock = {
    ...block,
    id: makeEditorId('block'),
  };

  if (block.type === 'columns') {
    clonedBlock.columns = (block.columns || []).map(col => (col || []).map(cloneSubBlockWithFreshIds));
  }

  if (block.type === 'interactive-video') {
    clonedBlock.interactions = (block.interactions || []).map(interaction => ({
      ...interaction,
      id: makeEditorId('interaction'),
    }));
  }

  if (block.type === 'image-hotspot') {
    clonedBlock.hotspots = (block.hotspots || []).map(hotspot => ({
      ...hotspot,
      id: makeEditorId('hotspot'),
    }));
  }

  if (block.type === '360-image-hotspot') {
    clonedBlock.hotspots = (block.hotspots || []).map(hotspot => ({
      ...hotspot,
      id: makeEditorId('hotspot'),
    }));
  }

  if (block.type === 'canvas') {
    clonedBlock.items = (block.items || []).map(item => ({
      ...item,
      id: makeEditorId('canvasitem'),
    }));
  }

  if (block.type === 'statement') {
    clonedBlock.textLayers = (block.textLayers || []).map(layer => ({
      ...layer,
      id: makeEditorId('statementlayer'),
    }));
  }

  if (block.type === 'accordion' || block.type === 'accordian') {
    clonedBlock.topics = (block.topics || []).map(topic => ({
      ...topic,
      id: makeEditorId('topic'),
      items: (topic.items || []).map(item => ({
        ...item,
        id: makeEditorId('accordionitem'),
      })),
    }));
  }

  return clonedBlock;
};

const cloneSlideWithFreshIds = (slide, copyNumber = null) => {
  const cloned = {
    ...slide,
    id: makeEditorId('slide'),
    title: copyNumber ? `${slide.title || 'Untitled Slide'} Copy ${copyNumber}` : `${slide.title || 'Untitled Slide'} Copy`,
    elements: (slide.elements || []).map(cloneBlockWithFreshIds),
  };
  if (slide.type === 'canvas' && slide.items) {
    cloned.items = slide.items.map(item => ({
      ...item,
      id: makeEditorId('canvasitem'),
    }));
  }
  return cloned;
};

const createBlankSlide = (slideNumber) => ({
  id: makeEditorId('slide'),
  type: 'slide',
  title: `Slide ${slideNumber}`,
  elements: [],
});

const createBlankCanvasSlide = (slideNumber) => ({
  id: makeEditorId('slide'),
  type: 'canvas',
  title: `Canvas Slide ${slideNumber}`,
  items: [],
  canvasBg: '#ffffff',
  background: { type: 'color', value: '#ffffff' },
  elements: [],
});

// --- Main App Component ---
const STORAGE_KEY = 'courseforge_draft_v1';

const createDefaultAuthoringState = () => ({
  courseTitle: 'Untitled Course',
  passingScore: 70,
  slides: [
    {
      id: 1, type: 'slide', title: 'Slide 1', elements: [
        { id: 101, type: 'text', content: 'Welcome to your new course. Use the sidebar to add blocks, or click AI to generate content.' }
      ]
    }
  ],
});

function loadDraft() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function App() {
  const draft = loadDraft();
  const initialState = {
    ...(draft ?? createDefaultAuthoringState()),
    slides: normalizeAuthoringSlides((draft ?? createDefaultAuthoringState()).slides),
  };

  const [currentView, setCurrentView] = useState('dashboard');
  const [selectedCourseId, setSelectedCourseId] = useState(null);
  const [courseTitle, setCourseTitle] = useState(initialState.courseTitle);
  const [passingScore, setPassingScore] = useState(initialState.passingScore);
  const [slides, setSlides] = useState(initialState.slides);
  const [characterSprites, setCharacterSprites] = useState(initialState.characterSprites || null);
  const [activeSlideId, setActiveSlideId] = useState(null);
  const [selectedCanvasItemId, setSelectedCanvasItemId] = useState(null);
  const [canvasSizeDraft, setCanvasSizeDraft] = useState({ itemId: null, w: '', h: '' });
  const [basicShapesOpen, setBasicShapesOpen] = useState(true);
  const [extendedShapesOpen, setExtendedShapesOpen] = useState(false);
  const [simpleBlocksOpen, setSimpleBlocksOpen] = useState(true);
  const [interactiveBlocksOpen, setInteractiveBlocksOpen] = useState(true);
  const [quizSectionOpen, setQuizSectionOpen] = useState(true);
  const [transformOpen, setTransformOpen] = useState(false);
  const canvasBlockRef = useRef(null);

  useEffect(() => {
    setSelectedCanvasItemId(null);
  }, [activeSlideId]);

  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const [previewHtml, setPreviewHtml] = useState(null);
  const previewFrameRef = useRef(null);

  const [hasUnsaved, setHasUnsaved] = useState(false);
  const [saveToast, setSaveToast] = useState(false);
  const toastTimerRef = useRef(null);
  const handleSaveRef = useRef(null);

  const prevSavedRef = useRef({
    courseTitle: initialState.courseTitle,
    passingScore: initialState.passingScore,
    slides: initialState.slides,
    characterSprites: initialState.characterSprites || null,
  });

  // Track unsaved changes by reference (no JSON.stringify)
  useEffect(() => {
    const isDifferent =
      courseTitle !== prevSavedRef.current.courseTitle ||
      passingScore !== prevSavedRef.current.passingScore ||
      slides !== prevSavedRef.current.slides ||
      characterSprites !== prevSavedRef.current.characterSprites;
    setHasUnsaved(isDifferent);
  }, [courseTitle, passingScore, slides, characterSprites]);

  const handleSave = async () => {
    try {
      const payload = { courseTitle, passingScore, slides, characterSprites };
      const savedCourse = await saveCourseToBrowser(selectedCourseId, payload);
      setSelectedCourseId(savedCourse.id);
      prevSavedRef.current = { courseTitle, passingScore, slides, characterSprites };
      setHasUnsaved(false);

      setSaveToast('visible');
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      toastTimerRef.current = setTimeout(() => {
        setSaveToast('hiding');
        toastTimerRef.current = setTimeout(() => setSaveToast(false), 350);
      }, 2000);
      return true;
    } catch {
      alert('Could not save this course to browser storage.');
      return false;
    }
  };

  // Keep ref in sync so the stable keydown listener always calls the latest handleSave
  useEffect(() => { handleSaveRef.current = handleSave; });

  // Register the keydown listener once — reads latest handleSave via ref
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        handleSaveRef.current();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(e.target)) {
        setIsExportMenuOpen(false);
      }
      if (aiMenuRef.current && !aiMenuRef.current.contains(e.target)) {
        setIsAIMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (currentView !== 'editor' || !selectedCourseId) return;

    const isDifferent =
      courseTitle !== prevSavedRef.current.courseTitle ||
      passingScore !== prevSavedRef.current.passingScore ||
      slides !== prevSavedRef.current.slides ||
      characterSprites !== prevSavedRef.current.characterSprites;

    if (!isDifferent) return;

    const payload = { courseTitle, passingScore, slides, characterSprites };
    const autosaveTimer = setTimeout(async () => {
      try {
        await saveCourseToBrowser(selectedCourseId, payload);
        prevSavedRef.current = payload;
        setHasUnsaved(false);
      } catch {
        setHasUnsaved(true);
      }
    }, 2000);

    return () => clearTimeout(autosaveTimer);
  }, [courseTitle, currentView, passingScore, selectedCourseId, slides, characterSprites]);

  const [isGenerating, setIsGenerating] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const exportAbortController = useRef(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [importWarnings, setImportWarnings] = useState([]);
  const [draggedIdx, setDraggedIdx] = useState(null);
  const [dragEnabledIdx, setDragEnabledIdx] = useState(null);
  const [draggedSlideIdx, setDraggedSlideIdx] = useState(null);
  const [slideDragEnabledIdx, setSlideDragEnabledIdx] = useState(null);
  const [newBlockIds, setNewBlockIds] = useState(new Set());
  const [showAIModal, setShowAIModal] = useState(false);
  const [isAIGeneratorOpen, setIsAIGeneratorOpen] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiBlockType, setAiBlockType] = useState('Paragraph');
  const [exportProgress, setExportProgress] = useState(0);
  const [exportLabel, setExportLabel] = useState('');
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
  const exportMenuRef = useRef(null);
  const [isAIMenuOpen, setIsAIMenuOpen] = useState(false);
  const aiMenuRef = useRef(null);
  const [sidebarTab, setSidebarTab] = useState('content');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isHandleHovered, setIsHandleHovered] = useState(false);
  const [formatPopoverId, setFormatPopoverId] = useState(null); // block id whose format panel is open

  const activeSlide = activeSlideId ? slides.find(s => s.id === activeSlideId) : null;
  const activeSlideIndex = activeSlideId ? slides.findIndex(s => s.id === activeSlideId) : -1;
  const activeSlideHasGameQuiz = activeSlide?.elements?.some(el => el.type === 'game_quiz');

  const SUGGESTED_PROMPTS = [
    'Key learning objectives',
    'A brief introduction',
    'Common misconceptions',
    'A real-world example',
    'Summary & takeaways',
    'Step-by-step instructions',
  ];

  const openAIModal = () => { setAiPrompt(''); setAiBlockType('Paragraph'); setShowAIModal(true); };
  const closeAIModal = () => { setShowAIModal(false); setAiPrompt(''); };

  const addSlide = () => {
    const newSlide = createBlankSlide(slides.length + 1);
    setSlides(prev => [...prev, newSlide]);
  };

  const addCanvasSlide = () => {
    const newSlide = createBlankCanvasSlide(slides.length + 1);
    setSlides(prev => [...prev, newSlide]);
  };

  const insertSlideNextTo = (slideId) => {
    const insertedSlide = createBlankSlide(slides.length + 1);
    setSlides(prev => {
      const slideIndex = prev.findIndex(s => s.id === slideId);
      if (slideIndex < 0) return prev;
      const nextSlides = [...prev];
      nextSlides.splice(slideIndex + 1, 0, insertedSlide);
      return nextSlides;
    });
    setActiveSlideId(insertedSlide.id);
  };

  const insertCanvasSlideNextTo = (slideId) => {
    const insertedSlide = createBlankCanvasSlide(slides.length + 1);
    setSlides(prev => {
      const slideIndex = prev.findIndex(s => s.id === slideId);
      if (slideIndex < 0) return prev;
      const nextSlides = [...prev];
      nextSlides.splice(slideIndex + 1, 0, insertedSlide);
      return nextSlides;
    });
    setActiveSlideId(insertedSlide.id);
  };

  const deleteSlide = (slideId) => {
    setSlides(prev => prev
      .filter(s => s.id !== slideId)
      .map(s => ({
        ...s,
        elements: (s.elements || []).map(el => (
          el.type === 'button' && String(el.targetSlideId || '') === String(slideId)
            ? { ...el, targetSlideId: '' }
            : el
        )),
      })));
    if (activeSlideId === slideId) setActiveSlideId(null);
  };

  const duplicateSlide = (slideId) => {
    const slideIndex = slides.findIndex(s => s.id === slideId);
    if (slideIndex < 0) return;
    const sourceSlide = slides[slideIndex];
    const matchingCopies = slides.filter(s => String(s.title || '').startsWith(`${sourceSlide.title || 'Untitled Slide'} Copy`)).length;
    const duplicatedSlide = cloneSlideWithFreshIds(sourceSlide, matchingCopies > 0 ? matchingCopies + 1 : null);

    setSlides(prev => {
      const idx = prev.findIndex(s => s.id === slideId);
      if (idx < 0) return prev;
      const nextSlides = [...prev];
      nextSlides.splice(idx + 1, 0, duplicatedSlide);
      return nextSlides;
    });
    setActiveSlideId(duplicatedSlide.id);
  };

  const updateSlideTitle = (slideId, title) => {
    setSlides(prev => prev.map(s => s.id === slideId ? { ...s, title } : s));
  };

  const updateSlide = (slideId, patch) => {
    setSlides(prev => prev.map(s => {
      if (s.id === slideId) {
        const updated = { ...s, ...patch };
        if (patch.canvasBg) {
          updated.background = { type: 'color', value: patch.canvasBg };
        }
        return updated;
      }
      return s;
    }));
  };

  const goToAdjacentSlide = (direction) => {
    if (activeSlideIndex < 0) return;
    const nextIndex = activeSlideIndex + direction;
    if (nextIndex < 0 || nextIndex >= slides.length) return;
    setActiveSlideId(slides[nextIndex].id);
  };

  const handleAddGameQuiz = () => {
    const newBlock = {
      id: Date.now(),
      type: 'game_quiz',
      questions: [{ question: '', options: ['', ''], correctAnswer: 0 }],
      mandatory: false
    };
    const newSlide = createBlankSlide(slides.length + 1);
    newSlide.title = '2D Platformer Quiz';
    newSlide.elements = [newBlock];

    setSlides(prev => {
      const currentSlideIndex = activeSlideId ? prev.findIndex(s => s.id === activeSlideId) : prev.length - 1;
      const nextSlides = [...prev];
      if (currentSlideIndex >= 0) {
        nextSlides.splice(currentSlideIndex + 1, 0, newSlide);
      } else {
        nextSlides.push(newSlide);
      }
      return nextSlides;
    });
    setActiveSlideId(newSlide.id);
  };

  const addBlock = (type) => {
    const newBlock = { id: Date.now(), type };
    if (type === 'heading') { newBlock.content = ""; newBlock.headingLevel = 'h1'; }
    if (type === 'text') newBlock.content = "";
    if (type === 'image') newBlock.content = "";
    if (type === 'button') {
      newBlock.content = "";
      newBlock.targetSlideId = "";
      newBlock.alignment = "center";
    }
    if (type === 'quiz') {
      newBlock.question = "";
      newBlock.options = ["", "", ""];
      newBlock.correctAnswer = 0;
      newBlock.marks = 0;
      newBlock.questionImage = null;
    }
    if (type === 'game_quiz') {
      newBlock.questions = [
        { question: '', options: ['', ''], correctAnswer: 0 }
      ];
      newBlock.mandatory = false;
    }
    if (type === 'flashcard') {
      newBlock.front = '';
      newBlock.back = '';
    }
    if (type === 'statement') {
      newBlock.image = null;
      newBlock.textLayers = [];
      newBlock.imageHeight = '380px';
    }
    if (type === 'video') {
      newBlock.videoUrl = '';
      newBlock.isLocal = false;
    }
    if (type === 'list') {
      newBlock.items = ["", "", ""];
    }
    if (type === 'quote') {
      newBlock.content = "";
      newBlock.author = "";
      newBlock.layout = 'below-left';
      newBlock.bgImage = null;
      newBlock.bgOverlay = 0.45;
    }
    if (type === 'process') {
      newBlock.steps = [{ title: '', content: '' }, { title: '', content: '' }];
    }
    if (type === 'tabs') {
      newBlock.tabs = [{ title: 'Tab 1', content: '', image: null }, { title: 'Tab 2', content: '', image: null }];
    }
    if (type === 'accordion' || type === 'accordian') {
      newBlock.topics = [];
    }
    if (type === 'true_false') {
      newBlock.question = '';
      newBlock.correctAnswer = true;
      newBlock.isMandatory = false;
      newBlock.marks = 0;
      newBlock.questionImage = null;
    }
    if (type === 'fill_blanks') {
      newBlock.question = '';
      newBlock.answer = '';
      newBlock.answers = [''];
      newBlock.caseSensitive = false;
      newBlock.isMandatory = false;
      newBlock.marks = 0;
    }
    if (type === 'multi_select') {
      newBlock.question = '';
      newBlock.options = ['', '', ''];
      newBlock.correctAnswer = [];
      newBlock.mandatory = false;
      newBlock.marks = 0;
      newBlock.questionImage = null;
    }
    if (type === 'matching') {
      newBlock.question = '';
      newBlock.pairs = [
        { leftItem: '', rightItem: '' },
        { leftItem: '', rightItem: '' }
      ];
      newBlock.mandatory = false;
      newBlock.marks = 0;
    }
    if (type === 'audio') {
      newBlock.label = '';
      newBlock.audioUrl = '';
      newBlock.mediaId = '';
      newBlock.isUploading = false;
      newBlock.mandatory = false;
    }
    if (type === 'table') {
      newBlock.headers = ['', ''];
      newBlock.rows = [
        ['', ''],
        ['', '']
      ];
      newBlock.tableColor = '#ffffff';
      newBlock.headerColor = '#d5b4b4';
    }
    if (type === 'columns') {
      newBlock.columns = [[], []];
    }
    if (type === 'interactive-video') {
      newBlock.videoUrl = '';
      newBlock.interactions = [];
      newBlock.mandatory = false;
    }
    if (type === 'storyline-video') {
      newBlock.videoUrl = '';
      newBlock.overlays = [];
      newBlock.mandatory = false;
    }
    if (type === 'image-hotspot') {
      newBlock.imageUrl = '';
      newBlock.hotspots = [];
    }
    if (type === '360-image-hotspot') {
      newBlock.imageUrl = '';
      newBlock.hotspots = [];
    }
    if (type === 'image-stack') {
      newBlock.slides = [{ id: Date.now().toString(), type: 'image', imageUrl: '', caption: '' }];
    }
    if (type === 'scenario') {
      newBlock.slides = [];
    }
    if (type === 'canvas') {
      newBlock.items = [];
      newBlock.canvasBg = '#ffffff';
    }
    if (!activeSlideId) {
      const newSlide = createBlankSlide(slides.length + 1);
      newSlide.elements = [newBlock];
      setSlides(prev => [...prev, newSlide]);
      setActiveSlideId(newSlide.id);
    } else {
      setSlides(prev => prev.map(s => {
        if (s.id !== activeSlideId) return s;
        return { ...s, elements: [...s.elements, newBlock] };
      }));
    }
    setNewBlockIds(prev => new Set([...prev, newBlock.id]));
    setTimeout(() => setNewBlockIds(prev => { const n = new Set(prev); n.delete(newBlock.id); return n; }), 400);
  };

  const updateBlock = useCallback((id, updatedData) => {
    setSlides(prev => prev.map(s => {
      if (s.id !== activeSlideId) return s;
      return { ...s, elements: s.elements.map(b => b.id === id ? { ...b, ...updatedData } : b) };
    }));
  }, [activeSlideId]);

  const deleteBlock = useCallback((id) => {
    setSlides(prev => prev.map(s => {
      if (s.id !== activeSlideId) return s;
      return { ...s, elements: s.elements.filter(b => b.id !== id) };
    }));
  }, [activeSlideId]);

  const duplicateBlock = useCallback((id) => {
    setSlides(prev => prev.map(s => {
      if (s.id !== activeSlideId) return s;
      const idx = s.elements.findIndex(b => b.id === id);
      if (idx < 0) return s;
      const cloned = cloneBlockWithFreshIds(s.elements[idx]);
      const nextElements = [...s.elements];
      nextElements.splice(idx + 1, 0, cloned);
      // Flash the new block
      setTimeout(() => {
        setNewBlockIds(prev => new Set([...prev, cloned.id]));
        setTimeout(() => setNewBlockIds(prev => { const n = new Set(prev); n.delete(cloned.id); return n; }), 400);
      }, 0);
      return { ...s, elements: nextElements };
    }));
  }, [activeSlideId]);

  const handleDragStart = (e, index) => { setDraggedIdx(index); e.dataTransfer.effectAllowed = "move"; };
  const handleDragOver = (e) => { e.preventDefault(); e.dataTransfer.dropEffect = "move"; };
  const handleDrop = (e, targetIndex) => {
    e.preventDefault();
    if (draggedIdx === null || draggedIdx === targetIndex || !activeSlideId) return;
    setSlides(prev => prev.map(s => {
      if (s.id !== activeSlideId) return s;
      const newElements = [...s.elements];
      const draggedBlock = newElements[draggedIdx];
      newElements.splice(draggedIdx, 1);
      newElements.splice(targetIndex, 0, draggedBlock);
      return { ...s, elements: newElements };
    }));
    setDraggedIdx(null);
  };
  const handleDragEnd = () => { setDraggedIdx(null); };

  const handleSlideDragStart = (e, index) => { setDraggedSlideIdx(index); e.dataTransfer.effectAllowed = "move"; };
  const handleSlideDragOver = (e) => { e.preventDefault(); e.dataTransfer.dropEffect = "move"; };
  const handleSlideDrop = (e, targetIndex) => {
    e.preventDefault();
    if (draggedSlideIdx === null || draggedSlideIdx === targetIndex) return;
    setSlides(prev => {
      const newSlides = [...prev];
      const draggedSlide = newSlides[draggedSlideIdx];
      newSlides.splice(draggedSlideIdx, 1);
      newSlides.splice(targetIndex, 0, draggedSlide);
      return newSlides;
    });
    setDraggedSlideIdx(null);
  };
  const handleSlideDragEnd = () => { setDraggedSlideIdx(null); };

  const handleBgUpload = (e) => {
    if (e.target.files && e.target.files[0] && activeSlideId) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setSlides(prev => prev.map(s => s.id === activeSlideId ? { ...s, background: { type: 'image', value: reader.result } } : s));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleBgAudioUpload = async (e) => {
    if (e.target.files && e.target.files[0] && activeSlideId) {
      const file = e.target.files[0];
      const fd = new FormData();
      fd.append('file', file);
      try {
        const res = await fetch(buildApiUrl('/api/upload/audio'), { method: 'POST', body: fd });
        if (!res.ok) throw new Error();
        const d = await res.json();
        setSlides(prev => prev.map(s => s.id === activeSlideId ? {
          ...s,
          bgAudio: { url: buildBackendAssetUrl(d.previewUrl), name: file.name, mediaId: d.mediaId }
        } : s));
      } catch {
        alert('Audio upload failed.');
      }
    }
  };

  const handleFileUpload = async (event, type) => {
    const file = event.target.files[0];
    if (!file) return;
    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    try {
      let endpoint;
      if (type === 'pptx') endpoint = '/api/upload/pptx';
      else if (type === 'pdf') endpoint = '/api/upload/pdf';
      const response = await fetch(buildApiUrl(endpoint), { method: 'POST', body: formData });
      if (!response.ok) throw new Error("Upload failed");
      const data = await response.json();
      const newSlides = data.blocks.map((b, i) => {
        let background = b.background || null;
        if (background?.type === 'none' || !background?.value) {
          background = null;
        }
        if (!background) {
          if (b.backgroundColor) {
            background = { type: 'color', value: b.backgroundColor };
          } else if (b.backgroundImage) {
            background = { type: 'image', value: b.backgroundImage };
          }
        }

        if (b.type === 'canvas') {
          const items = (b.items || []).map((item, j) => {
            const updatedItem = { ...item, id: makeEditorId('canvasitem') };
            if (updatedItem.type === 'image' && updatedItem.src && updatedItem.src.startsWith('/api/')) {
              updatedItem.src = buildBackendAssetUrl(updatedItem.src);
            }
            return updatedItem;
          });

          let bgAudio = null;
          if (b.bgAudio) {
            bgAudio = { ...b.bgAudio };
            if (bgAudio.url && bgAudio.url.startsWith('/api/')) {
              bgAudio.url = buildBackendAssetUrl(bgAudio.url);
            }
          }

          return {
            id: makeEditorId('slide'),
            type: 'canvas',
            title: b.title || `Imported Slide ${i + 1}`,
            canvasBg: b.canvasBg || '#ffffff',
            background: background || { type: 'color', value: '#ffffff' },
            items,
            bgAudio,
            elements: [],
          };
        }

        let elements = (b.elements || []).map((el, j) => {
          let updatedEl = { ...el, id: Date.now() + i * 1000 + j + 1 };
          if (updatedEl.type === 'audio' && updatedEl.audioUrl && updatedEl.audioUrl.startsWith('/api/')) {
            updatedEl.audioUrl = buildBackendAssetUrl(updatedEl.audioUrl);
          }
          return updatedEl;
        });
        if (b.transition) {
          elements = [
            {
              id: Date.now() + i * 1000,
              type: 'text',
              content: `<div style="font-size:10px;font-weight:700;letter-spacing:0.1em;color:#E36E2C;background:#FFFDD0;padding:4px 10px;border-radius:4px;display:inline-block;">▶ TRANSITION: ${b.transition}</div>`,
            },
            ...elements,
          ];
        }

        if (b.type === 'slide') {
          return {
            ...b,
            id: b.id || (Date.now() + i),
            background: background || undefined,
            elements,
          };
        }
        return { id: Date.now() + i, type: 'slide', title: `Imported Slide ${i + 1}`, background: background || undefined, elements: [b] };
      });
      setSlides(prev => [...prev, ...newSlides]);
    } catch {
      alert(`Failed to import ${type.toUpperCase()}.`);
    } finally {
      setIsUploading(false);
      event.target.value = null;
    }
  };

  const handleScormImport = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    setIsImporting(true);
    setImportWarnings([]);
    const formData = new FormData();
    formData.append('file', file);
    try {
      const response = await fetch(buildApiUrl('/api/upload/scorm'), { method: 'POST', body: formData });
      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.detail || 'SCORM import failed');
      }
      const data = await response.json();
      if (data.warnings && data.warnings.length > 0) {
        setImportWarnings(data.warnings);
      }

      // If the backend returned a courseTitle, update it
      if (data.courseTitle) {
        setCourseTitle(data.courseTitle);
      }
      if (data.passingScore !== undefined && data.passingScore !== null) {
        setPassingScore(data.passingScore);
      }

      const newSlides = data.blocks.map((b, i) => {
        let background = b.background || null;
        if (background?.type === 'none' || !background?.value) {
          background = null;
        }
        if (!background) {
          if (b.backgroundColor) {
            background = { type: 'color', value: b.backgroundColor };
          } else if (b.backgroundImage) {
            background = { type: 'image', value: b.backgroundImage };
          }
        }

        if (b.type === 'canvas') {
          const items = (b.items || []).map((item, j) => {
            const updatedItem = { ...item, id: makeEditorId('canvasitem') };
            if (updatedItem.type === 'image' && updatedItem.src && updatedItem.src.startsWith('/api/')) {
              updatedItem.src = buildBackendAssetUrl(updatedItem.src);
            }
            return updatedItem;
          });

          let bgAudio = null;
          if (b.bgAudio) {
            bgAudio = { ...b.bgAudio };
            if (bgAudio.url && bgAudio.url.startsWith('/api/')) {
              bgAudio.url = buildBackendAssetUrl(bgAudio.url);
            }
          }

          return {
            id: makeEditorId('slide'),
            type: 'canvas',
            title: b.title || `Imported Slide ${i + 1}`,
            canvasBg: b.canvasBg || '#ffffff',
            background: background || { type: 'color', value: '#ffffff' },
            items,
            bgAudio,
            elements: [],
          };
        }

        let elements = (b.elements || []).map((el, j) => {
          let updatedEl = { ...el, id: makeEditorId('block') };
          if (updatedEl.type === 'audio' && updatedEl.audioUrl && updatedEl.audioUrl.startsWith('/api/')) {
            updatedEl.audioUrl = buildBackendAssetUrl(updatedEl.audioUrl);
          }
          return updatedEl;
        });

        let bgAudio = null;
        if (b.bgAudio) {
          bgAudio = { ...b.bgAudio };
          if (bgAudio.url && bgAudio.url.startsWith('/api/')) {
            bgAudio.url = buildBackendAssetUrl(bgAudio.url);
          }
        }

        return {
          id: makeEditorId('slide'),
          type: 'slide',
          title: b.title || `Imported Slide ${i + 1}`,
          background: background || undefined,
          bgAudio,
          locked: b.locked || false,
          elements,
        };
      });
      setSlides(prev => [...prev, ...newSlides]);
    } catch (err) {
      alert(`SCORM import failed: ${err.message}`);
    } finally {
      setIsImporting(false);
      event.target.value = null;
    }
  };

  const generateAIBlock = async () => {
    if (!aiPrompt.trim() || !activeSlideId) return;
    setShowAIModal(false);
    setIsGenerating(true);
    try {
      const formData = new FormData();
      formData.append('prompt', aiPrompt.trim());
      formData.append('block_type', aiBlockType);
      const response = await fetch(buildApiUrl('/api/ai/generate'), { method: 'POST', body: formData });
      const data = await response.json();
      const newBlock = { id: Date.now(), type: 'text', content: data.data.content || JSON.stringify(data.data) };
      setSlides(prev => prev.map(s => {
        if (s.id !== activeSlideId) return s;
        return { ...s, elements: [...s.elements, newBlock] };
      }));
      setNewBlockIds(prev => new Set([...prev, newBlock.id]));
      setTimeout(() => setNewBlockIds(prev => { const n = new Set(prev); n.delete(newBlock.id); return n; }), 400);
    } catch {
      alert("Backend not reached.");
    } finally {
      setIsGenerating(false);
      setAiPrompt('');
    }
  };

  const handleGenerateCourse = async (promptText, numSlides, imagePreference) => {
    try {
      const targetUrl = buildApiUrl('/api/ai/generate-course');
      console.log("[AI Generator] Submitting request to URL:", targetUrl);

      const response = await fetch(targetUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          prompt: promptText.trim(),
          num_slides: numSlides,
          image_type: imagePreference
        })
      });

      if (!response.ok) {
        throw new Error('Course generation failed on server.');
      }

      const data = await response.json();
      if (data.status !== 'success') {
        throw new Error(data.message || 'Course generation failed.');
      }

      const payload = {
        courseTitle: data.courseTitle,
        passingScore: data.passingScore,
        slides: data.slides
      };
      
      const newCourse = await createLocalCourse(payload);
      loadAuthoringStateIntoEditor(newCourse.id, newCourse.authoringState);
      
      if (data.slides.length > 0) {
        setActiveSlideId(data.slides[0].id);
      }
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const validateCourseForExport = () => {
    let warnings = [];
    let emptyCount = 0;
    slides.forEach((slide, sIdx) => {
      (slide.elements || []).forEach((block, bIdx) => {
        if (block.type === 'text' && !block.content?.trim()) emptyCount++;
        if (block.type === 'video' && !block.videoUrl) warnings.push(`Slide ${sIdx + 1}: Video block missing URL.`);
        if (block.type === 'audio' && !block.audioUrl && !block.mediaId) warnings.push(`Slide ${sIdx + 1}: Audio block missing media file.`);
        if (block.type === 'true_false' && !block.question?.trim()) warnings.push(`Slide ${sIdx + 1}: True/False block missing question.`);
        if (block.type === 'fill_blanks') {
          const answers = normalizeFillBlankAnswers(block.question, block.answers, block.answer);
          if (!block.question?.trim()) warnings.push(`Slide ${sIdx + 1}: Fill in Blank missing question.`);
          if (answers.length === 0 || answers.some(answer => !String(answer || '').trim())) warnings.push(`Slide ${sIdx + 1}: Fill in Blank has one or more empty answers.`);
        }
      });
    });
    if (emptyCount > 0) warnings.push(`${emptyCount} empty text block(s) detected.`);

    if (warnings.length > 0) {
      return window.confirm(`There are some issues with your course:\n\n- ${warnings.join('\n- ')}\n\nDo you want to proceed with export anyway?`);
    }
    return true;
  };

  const handleExportScorm = async () => {
    setIsExportMenuOpen(false);
    if (!validateCourseForExport()) return;
    setIsExporting(true);
    setExportProgress(0);
    setExportLabel('Preparing SCORM 1.2 data…');
    try {
      setExportProgress(10);
      await new Promise(r => setTimeout(r, 200));

      setExportLabel('Uploading to server…');
      setExportProgress(25);
      const body = JSON.stringify({ title: courseTitle, blocks: slides, policy: { passingScore }, theme: null });

      let pct = 25;
      const ticker = setInterval(() => {
        pct = Math.min(pct + 3, 85);
        setExportProgress(pct);
      }, 400);

      setExportLabel('Generating SCORM 1.2 package…');
      exportAbortController.current = new AbortController();
      const response = await fetch(buildApiUrl('/api/export/scorm'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        signal: exportAbortController.current.signal
      });
      clearInterval(ticker);

      if (!response.ok) throw new Error("Export failed");

      setExportLabel('Downloading ZIP…');
      setExportProgress(90);
      const blob = await response.blob();

      setExportProgress(95);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${courseTitle.replace(/\s+/g, '_')}_SCORM.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);

      setExportLabel('Done!');
      setExportProgress(100);
      await new Promise(r => setTimeout(r, 1200));
    } catch (err) {
      if (err.name === 'AbortError') {
        console.log('SCORM export cancelled by user.');
      } else {
        alert("Failed to export SCORM 1.2 package.");
      }
    } finally {
      setIsExporting(false);
      setExportProgress(0);
      setExportLabel('');
    }
  };

  const handleExportScorm2004 = async () => {
    setIsExportMenuOpen(false);
    if (!validateCourseForExport()) return;
    setIsExporting(true);
    setExportProgress(0);
    setExportLabel('Preparing SCORM 2004 data…');
    try {
      setExportProgress(10);
      await new Promise(r => setTimeout(r, 200));

      setExportLabel('Uploading to server…');
      setExportProgress(25);
      const body = JSON.stringify({ title: courseTitle, blocks: slides, policy: { passingScore }, theme: null });

      let pct = 25;
      const ticker = setInterval(() => {
        pct = Math.min(pct + 3, 85);
        setExportProgress(pct);
      }, 400);

      setExportLabel('Generating SCORM 2004 package…');
      exportAbortController.current = new AbortController();
      const response = await fetch(buildApiUrl('/api/export/scorm-2004'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        signal: exportAbortController.current.signal
      });
      clearInterval(ticker);

      if (!response.ok) throw new Error("Export failed");

      setExportLabel('Downloading ZIP…');
      setExportProgress(90);
      const blob = await response.blob();

      setExportProgress(95);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${courseTitle.replace(/\s+/g, '_')}_SCORM_2004.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);

      setExportLabel('Done!');
      setExportProgress(100);
      await new Promise(r => setTimeout(r, 1200));
    } catch (err) {
      if (err.name === 'AbortError') {
        console.log('SCORM 2004 export cancelled by user.');
      } else {
        alert("Failed to export SCORM 2004 package.");
      }
    } finally {
      setIsExporting(false);
      setExportProgress(0);
      setExportLabel('');
    }
  };

  const handleExportOffline = async () => {
    setIsExportMenuOpen(false);
    if (!validateCourseForExport()) return;
    setIsExporting(true);
    setExportProgress(0);
    setExportLabel('Preparing executable data…');
    try {
      setExportProgress(10);
      await new Promise(r => setTimeout(r, 200));

      setExportLabel('Uploading to server…');
      setExportProgress(25);
      const body = JSON.stringify({ title: courseTitle, blocks: slides, policy: { passingScore }, theme: null });

      let pct = 25;
      const ticker = setInterval(() => {
        pct = Math.min(pct + 3, 85);
        setExportProgress(pct);
      }, 400);

      setExportLabel('Generating executable file…');
      exportAbortController.current = new AbortController();
      const response = await fetch(buildApiUrl('/api/export/scorm-offline'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        signal: exportAbortController.current.signal
      });
      clearInterval(ticker);

      if (!response.ok) throw new Error("Export failed");

      setExportLabel('Downloading HTML…');
      setExportProgress(90);
      const blob = await response.blob();

      setExportProgress(95);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${courseTitle.replace(/\s+/g, '_')}_executable.html`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);

      setExportLabel('Done!');
      setExportProgress(100);
      await new Promise(r => setTimeout(r, 1200));
    } catch (err) {
      if (err.name === 'AbortError') {
        console.log('Offline export cancelled by user.');
      } else {
        alert("Failed to export standalone executable package.");
      }
    } finally {
      setIsExporting(false);
      setExportProgress(0);
      setExportLabel('');
    }
  };

  const handleExportXapi = async () => {
    setIsExportMenuOpen(false);
    if (!validateCourseForExport()) return;
    setIsExporting(true);
    setExportProgress(0);
    setExportLabel('Preparing xAPI data…');
    try {
      setExportProgress(10);
      await new Promise(r => setTimeout(r, 200));

      setExportLabel('Uploading to server…');
      setExportProgress(25);
      const body = JSON.stringify({ title: courseTitle, blocks: slides, policy: { passingScore }, theme: null });

      let pct = 25;
      const ticker = setInterval(() => {
        pct = Math.min(pct + 5, 85);
        setExportProgress(pct);
      }, 300);

      setExportLabel('Generating xAPI package…');
      exportAbortController.current = new AbortController();
      const response = await fetch(buildApiUrl('/api/export/xapi'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        signal: exportAbortController.current.signal
      });
      clearInterval(ticker);

      if (!response.ok) throw new Error("Export failed");

      setExportLabel('Downloading ZIP…');
      setExportProgress(90);
      const blob = await response.blob();

      setExportProgress(95);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${courseTitle.replace(/\s+/g, '_')}_xAPI.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);

      setExportLabel('Done!');
      setExportProgress(100);
      await new Promise(r => setTimeout(r, 1200));
    } catch (err) {
      if (err.name === 'AbortError') {
        console.log('xAPI export cancelled by user.');
      } else {
        alert("Failed to export xAPI package.");
      }
    } finally {
      setIsExporting(false);
      setExportProgress(0);
      setExportLabel('');
    }
  };

  const handleOpenPreview = async () => {
    if (slides.length === 0) { alert('Add at least one slide before previewing.'); return; }
    setIsPreviewLoading(true);
    try {
      const body = JSON.stringify({ title: courseTitle, blocks: slides, policy: { passingScore }, theme: null });
      const res = await fetch(buildApiUrl('/api/preview-html'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
      });
      if (!res.ok) throw new Error('Preview generation failed');
      const html = await res.text();
      setPreviewHtml(html);
      setIsPreviewOpen(true);
    } catch (e) {
      alert('Could not build preview. Make sure the backend is running.\n' + e.message);
    } finally {
      setIsPreviewLoading(false);
    }
  };

  const handlePreviewRestart = () => {
    const iframeWindow = previewFrameRef.current?.contentWindow;
    const runtime = iframeWindow?.__cfRuntime;
    if (runtime && typeof runtime.restartCourse === 'function') {
      runtime.restartCourse();
      return;
    }
    if (previewFrameRef.current && previewHtml) {
      // Reload by briefly clearing then resetting srcdoc
      previewFrameRef.current.srcdoc = '';
      requestAnimationFrame(() => { if (previewFrameRef.current) previewFrameRef.current.srcdoc = previewHtml; });
    }
  };

  // --- Modular renderBlock ---
  const renderBlock = (block) => {
    switch (block.type) {
      case 'heading':
      case 'heading-1': {
        const hLevel = block.headingLevel || 'h1';
        const hSizeMap = { h1: '3rem', h2: '1.875rem', h3: '1.125rem' };
        const hWeightMap = { h1: 800, h2: 700, h3: 600 };
        const hLineMap = { h1: 1.1, h2: 1.2, h3: 1.3 };
        return (
          <div>
            <div style={{ display: 'flex', gap: '4px', marginBottom: '8px', alignItems: 'center' }}>
              <span style={{ fontSize: '0.62rem', color: '#8E8986', fontFamily: 'Roboto, sans-serif', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', marginRight: 4 }}>Heading</span>
              {['h1', 'h2', 'h3'].map(l => (
                <button
                  key={l}
                  onClick={() => updateBlock(block.id, { headingLevel: l })}
                  style={{
                    padding: '3px 9px',
                    borderRadius: '5px',
                    border: '1px solid',
                    borderColor: hLevel === l ? '#E36E2C' : '#e0c8c8',
                    background: hLevel === l ? '#E36E2C' : '#fff',
                    color: hLevel === l ? '#fff' : '#736F6D',
                    fontFamily: 'Roboto, sans-serif',
                    fontWeight: 700,
                    fontSize: '0.65rem',
                    cursor: 'pointer',
                    letterSpacing: '0.05em',
                    transition: 'all 0.13s',
                    boxShadow: hLevel === l ? '0 1px 4px rgba(139,26,26,0.18)' : 'none',
                  }}
                >{l.toUpperCase()}</button>
              ))}
              <div style={{ marginLeft: 6, fontSize: '0.6rem', color: '#A6A09C', fontFamily: 'Roboto, sans-serif', fontStyle: 'italic' }}>
                {hLevel === 'h1' ? '— Large title' : hLevel === 'h2' ? '— Section heading' : '— Sub-heading'}
              </div>
            </div>
            <RichTextEditor
                className={`cf-heading-${hLevel}`}
                value={block.content}
                onChange={(val) => updateBlock(block.id, { content: val })}
                placeholder={hLevel === 'h1' ? 'Main heading…' : hLevel === 'h2' ? 'Section heading…' : 'Sub-heading…'}
                style={{
                  fontSize: hSizeMap[hLevel],
                  fontWeight: hWeightMap[hLevel],
                  lineHeight: hLineMap[hLevel],
                  transition: 'font-size 0.18s ease',
                  letterSpacing: hLevel === 'h1' ? '-0.03em' : hLevel === 'h2' ? '-0.02em' : '-0.01em',
                }}
              />
          </div>
        );
      }
      case 'text':
      case 'ai-generated':
        return <RichTextEditor className="cf-text-area" value={block.content} onChange={(val) => updateBlock(block.id, { content: val })} placeholder="Enter your text here..." />;
      case 'image': return <ImageBlock block={block} onUpdate={updateBlock} />;
      case 'button': return <ButtonBlock block={block} onUpdate={updateBlock} slides={slides} />;
      case 'quiz': return <QuizBlock block={block} onUpdate={updateBlock} />;
      case 'game_quiz': return <GameQuizBlock block={block} onUpdate={updateBlock} />;
      case 'flashcard': return <FlashcardBlock block={block} onUpdate={updateBlock} />;
      case 'video': return <VideoBlock block={block} onUpdate={updateBlock} />;
      case 'interactive-video': return <InteractiveVideoBlock block={block} onUpdate={updateBlock} readOnly={isPreviewOpen} />;
      case 'storyline-video': return <StorylineVideoBlock block={block} onUpdate={updateBlock} readOnly={isPreviewOpen} slides={slides} />;
      case 'image-hotspot': return <ImageHotspotBlock block={block} onUpdate={updateBlock} readOnly={isPreviewOpen} />;
      case '360-image-hotspot': return <ThreeSixtyImageHotspotBlock block={block} onUpdate={updateBlock} readOnly={isPreviewOpen} />;
      case 'image-stack': return <ImageStackBlock block={block} onUpdate={updateBlock} readOnly={isPreviewOpen} />;
      case 'process': return <ProcessBlock block={block} onUpdate={updateBlock} />;
      case 'table': return <TableBlock block={block} onUpdate={updateBlock} />;
      case 'list': return <ListBlock block={block} onUpdate={updateBlock} />;
      case 'quote': return <QuoteBlock block={block} onUpdate={updateBlock} />;
      case 'multi_select': return <MultiSelectBlock block={block} onUpdate={updateBlock} />;
      case 'matching': return <MatchingBlock block={block} onUpdate={updateBlock} />;
      case 'true_false': return <TrueFalseBlock block={block} onUpdate={updateBlock} />;
      case 'fill_blanks': return <FillBlankBlock block={block} onUpdate={updateBlock} />;
      case 'columns': return <ColumnsGridBlock block={block} onUpdate={updateBlock} readOnly={isPreviewOpen} />;
      case 'audio': return <AudioBlock block={block} onUpdate={updateBlock} />;
      case 'tabs': return <TabsBlock block={block} onUpdate={updateBlock} />;
      case 'accordion':
      case 'accordian': return <AccordionBlock block={block} onUpdate={updateBlock} />;
      case 'scenario': return <ScenarioBlock block={block} onUpdate={updateBlock} />;
      case 'canvas': return <CanvasBlock block={block} onUpdate={updateBlock} />;
      case 'statement': return <StatementBlock block={block} onUpdate={updateBlock} />;
      default:
        return (
          <div style={{ color: '#8E8986', fontSize: '0.8125rem', padding: '1rem', background: '#FFFDD0', borderRadius: 8, border: '1px dashed #E8DDCD' }}>
            Unsupported block: {block.type}
          </div>
        );
    }
  };

  const loadAuthoringStateIntoEditor = (courseId, authoringState) => {
    const fallbackState = createDefaultAuthoringState();
    const nextState = authoringState || fallbackState;
    const normalizedSlides = normalizeAuthoringSlides(nextState.slides || fallbackState.slides);

    setSelectedCourseId(courseId);
    setCourseTitle(nextState.courseTitle || fallbackState.courseTitle);
    setPassingScore(nextState.passingScore ?? fallbackState.passingScore);
    setSlides(normalizedSlides);
    setCharacterSprites(nextState.characterSprites || null);
    setActiveSlideId(null);
    setShowAIModal(false);
    setExportProgress(0);
    setExportLabel('');
    prevSavedRef.current = {
      courseTitle: nextState.courseTitle || fallbackState.courseTitle,
      passingScore: nextState.passingScore ?? fallbackState.passingScore,
      slides: normalizedSlides,
      characterSprites: nextState.characterSprites || null,
    };
    setHasUnsaved(false);
    setCurrentView('editor');
  };

  const handleCreateNewCourse = async () => {
    const authoringState = createDefaultAuthoringState();
    const course = await createLocalCourse(authoringState);
    loadAuthoringStateIntoEditor(course.id, course.authoringState);
  };

  const handleOpenCourse = (course) => {
    loadAuthoringStateIntoEditor(course.id, course.authoringState);
  };

  const handleBackToDashboard = async () => {
    const saved = await handleSave();
    if (saved) {
      setCurrentView('dashboard');
    }
  };

  if (currentView === 'dashboard') {
    return (
      <>
        <Dashboard
          onCreateNew={handleCreateNewCourse}
          onOpenCourse={handleOpenCourse}
          onOpenAIGenerator={() => setIsAIGeneratorOpen(true)}
          onImportScorm={handleScormImport}
        />
        <AICourseGeneratorModal
          isOpen={isAIGeneratorOpen}
          onClose={() => setIsAIGeneratorOpen(false)}
          onGenerate={handleGenerateCourse}
        />
      </>
    );
  }

  return (
    <>
      <div className="cf-root">
        {/* Header */}
        <header className="cf-header" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '0 16px', justifyContent: 'space-between' }}>

          {/* ── Left: Brand & Breadcrumbs ── */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
            {/* Logo */}
            <div className="cf-logo" onClick={handleBackToDashboard} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div className="cf-logo-icon" style={{ background: '#E36E2C', width: '24px', height: '24px', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <BookOpen style={{ width: 13, height: 13, color: '#ffffff' }} />
              </div>
              <span className="cf-logo-text" style={{ fontWeight: 700, color: '#1A1A1A', fontSize: '0.95rem' }}>CourseForge</span>
            </div>

            {/* Extremely low opacity vertical divider */}
            <div style={{ width: '1px', height: '16px', background: 'rgba(0, 0, 0, 0.08)', margin: '0 4px' }} />

            {/* Breadcrumb Navigation */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                onClick={handleBackToDashboard}
                className="cf-breadcrumb-link"
              >
                Dashboard
              </button>

              <span className="cf-breadcrumb-separator" style={{ color: 'rgba(0, 0, 0, 0.15)', fontSize: '0.85rem', userSelect: 'none' }}>/</span>

              {/* Editable Course Title Container */}
              <div className="cf-title-input-container" style={{ display: 'flex', alignItems: 'center', gap: '6px', position: 'relative' }}>
                <input
                  value={courseTitle}
                  onChange={(e) => setCourseTitle(e.target.value)}
                  className="cf-title-input-editable"
                  placeholder="Untitled Course"
                />
                <Pencil className="cf-title-edit-icon" style={{ width: 11, height: 11, color: 'rgba(0, 0, 0, 0.3)', pointerEvents: 'none' }} />
              </div>

              {/* Icon-Only Save Button */}
              <button
                id="cf-save-btn"
                onClick={handleSave}
                className={`cf-btn-icon-save${hasUnsaved ? ' unsaved' : ''}${!hasUnsaved && saveToast ? ' saved' : ''}`}
                title="Save draft (Ctrl+S)"
              >
                <Save style={{ width: 13, height: 13 }} />
                {hasUnsaved && <span className="cf-save-icon-unsaved-dot" />}
              </button>
            </div>
          </div>

          {/* ── Right: Consolidated Actions ── */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>

            {/* Preview */}
            <button
              onClick={handleOpenPreview}
              disabled={isPreviewLoading}
              className="cf-btn cf-btn-secondary cf-btn-preview"
              style={{ height: 30, padding: '0 11px', gap: '5px' }}
            >
              {isPreviewLoading
                ? <span className="cf-spin" style={{ display: 'inline-block', width: 12, height: 12, border: '2px solid rgba(255, 255, 255, 0.3)', borderTopColor: 'white', borderRadius: '50%' }} />
                : <Eye style={{ width: 13, height: 13 }} />}
              {isPreviewLoading ? 'Building…' : 'Preview'}
            </button>

            {/* Export dropdown (light grey button style) */}
            <div ref={exportMenuRef} style={{ position: 'relative' }}>
              <button
                onClick={() => !isExporting && setIsExportMenuOpen(prev => !prev)}
                disabled={isExporting}
                className="cf-btn cf-btn-light-grey cf-btn-export"
                style={{ height: 30, padding: '0 11px', gap: '5px', minWidth: 'unset' }}
              >
                <Download style={{ width: 13, height: 13 }} />
                Export
                <ChevronDown style={{ width: 11, height: 11, marginLeft: 2, transform: isExportMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.15s' }} />
              </button>
              {isExportMenuOpen && !isExporting && (
                <div className="cf-dark-dropdown">
                  <button
                    type="button"
                    onClick={() => { setIsExportMenuOpen(false); handleExportScorm(); }}
                    className="cf-dark-dropdown-item"
                  >
                    <Download style={{ width: 13, height: 13 }} /> Export as SCORM 1.2
                  </button>
                  <button
                    type="button"
                    onClick={() => { setIsExportMenuOpen(false); handleExportScorm2004(); }}
                    className="cf-dark-dropdown-item"
                  >
                    <Download style={{ width: 13, height: 13 }} /> Export as SCORM 2004
                  </button>
                  <button
                    type="button"
                    onClick={() => { setIsExportMenuOpen(false); handleExportOffline(); }}
                    className="cf-dark-dropdown-item"
                  >
                    <Download style={{ width: 13, height: 13 }} /> Export as executable file
                  </button>
                  <button
                    type="button"
                    onClick={() => { setIsExportMenuOpen(false); handleExportXapi(); }}
                    className="cf-dark-dropdown-item"
                  >
                    <Globe style={{ width: 13, height: 13 }} /> Export as xAPI
                  </button>
                </div>
              )}
            </div>

            {/* AI Assistant consolidated dropdown (light grey style) */}
            <div ref={aiMenuRef} style={{ position: 'relative' }}>
              <button
                onClick={() => setIsAIMenuOpen(prev => !prev)}
                className="cf-btn cf-btn-light-grey cf-btn-ai-assistant"
                style={{ height: 30, padding: '0 11px', gap: '5px' }}
              >
                <Sparkles style={{ width: 13, height: 13 }} />
                AI Assistant
                <ChevronDown style={{ width: 11, height: 11, marginLeft: 2, transform: isAIMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.15s' }} />
              </button>
              {isAIMenuOpen && (
                <div className="cf-dark-dropdown">
                  <button
                    type="button"
                    disabled={isGenerating || !activeSlideId}
                    onClick={() => { setIsAIMenuOpen(false); openAIModal(); }}
                    className="cf-dark-dropdown-item"
                    title={!activeSlideId ? 'Please select a slide first' : 'Generate block content with AI'}
                  >
                    <Sparkles style={{ width: 13, height: 13 }} /> Generate Block with AI
                  </button>
                  <button
                    type="button"
                    onClick={() => { setIsAIMenuOpen(false); setIsAIGeneratorOpen(true); }}
                    className="cf-dark-dropdown-item"
                    title="Generate entire course with AI"
                  >
                    <Sparkles style={{ width: 13, height: 13 }} /> Generate Course with AI
                  </button>
                </div>
              )}
            </div>

          </div>
        </header>

        {/* Export Progress Bar */}
        {isExporting && exportProgress > 0 && (
          <div style={{
            position: 'fixed', top: 48, right: 24, zIndex: 9999,
            width: 320, background: 'white', borderRadius: 12,
            boxShadow: '0 8px 32px rgba(139,26,26,0.18), 0 2px 8px rgba(0,0,0,0.08)',
            border: '1px solid #E8DDCD', overflow: 'hidden',
            animation: 'cf-block-enter 0.3s ease',
          }}>
            <div style={{ padding: '14px 16px 10px', display: 'flex', alignItems: 'center', gap: 10 }}>
              {exportProgress < 100 ? (
                <span className="cf-spin" style={{ display: 'inline-block', width: 16, height: 16, border: '2.5px solid #E8DDCD', borderTopColor: '#E36E2C', borderRadius: '50%', flexShrink: 0 }} />
              ) : (
                <span style={{ fontSize: 16 }}>✅</span>
              )}
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#1a0a0a', fontFamily: 'Roboto' }}>
                  {exportLabel}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 }}>
                  <div style={{ fontSize: '0.6875rem', color: '#736F6D' }}>
                    {exportProgress}%
                  </div>
                  {exportProgress < 100 && (
                    <button
                      onClick={() => exportAbortController.current?.abort()}
                      style={{ background: 'transparent', border: '1px solid #E8DDCD', color: '#E36E2C', borderRadius: 4, padding: '2px 8px', fontSize: 10, cursor: 'pointer', fontWeight: 600 }}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </div>
            <div style={{ height: 4, background: '#E8DDCD' }}>
              <div style={{
                height: '100%',
                width: `${exportProgress}%`,
                background: exportProgress === 100
                  ? 'linear-gradient(90deg, #16a34a, #22c55e)'
                  : 'linear-gradient(90deg, #E36E2C, #D85E1B)',
                borderRadius: 4,
                transition: 'width 0.4s ease',
              }} />
            </div>
          </div>
        )}

        <div className="cf-layout">
          {/* Sidebar Wrapper */}
          <div className="cf-sidebar-wrapper">
            <aside className={`cf-sidebar ${isSidebarCollapsed ? 'collapsed' : ''}`}>
            {/* Tab Strip */}
            <div style={{ display: 'flex', gap: '3px', padding: '0 0 12px 0', borderBottom: '1px solid #E8DDCD', marginBottom: '10px' }}>
              {[
                { id: 'content', label: 'Content' },
                { id: 'slide', label: 'Slide' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setSidebarTab(tab.id)}
                  style={{
                    flex: 1,
                    padding: '5px 2px',
                    background: sidebarTab === tab.id ? '#E36E2C' : 'transparent',
                    color: sidebarTab === tab.id ? '#fff' : '#736F6D',
                    border: '1px solid ' + (sidebarTab === tab.id ? '#E36E2C' : '#E8DDCD'),
                    borderRadius: '4px',
                    fontSize: '0.67rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    letterSpacing: '0.04em',
                    fontFamily: 'Roboto, sans-serif',
                    transition: 'all 0.15s',
                    textTransform: 'uppercase',
                  }}
                >{tab.label}</button>
              ))}
            </div>

            {/* ── Content Tab ── */}
            {sidebarTab === 'content' && (
              <div className="cf-sidebar-section">
                {activeSlide?.type === 'canvas' ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {/* Add to Canvas Section */}
                    <span className="cf-sidebar-label" style={{ marginTop: 0 }}>Add Elements</span>
                    {/* Basic shapes */}
                    <div 
                      onClick={() => setBasicShapesOpen(!basicShapesOpen)} 
                      style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'space-between', 
                        cursor: 'pointer', 
                        padding: '6px 8px', 
                        borderRadius: '6px', 
                        background: '#fcf8f8', 
                        marginBottom: '4px',
                        userSelect: 'none',
                        transition: 'background-color 0.15s ease'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#fff1f2'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#fcf8f8'}
                    >
                      <span style={{ fontSize: '0.6rem', fontWeight: 700, color: '#736F6D', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Basic</span>
                      {basicShapesOpen ? (
                        <ChevronDown style={{ width: 12, height: 12, color: '#736F6D' }} />
                      ) : (
                        <ChevronRight style={{ width: 12, height: 12, color: '#736F6D' }} />
                      )}
                    </div>
                    {basicShapesOpen && (
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', marginBottom: '8px' }}>
                        {[
                          { type: 'rect',     label: 'Rectangle',  icon: '▭' },
                          { type: 'circle',   label: 'Circle',     icon: '●' },
                          { type: 'triangle', label: 'Triangle',   icon: '▲' },
                          { type: 'text',     label: 'Text Box',   icon: '𝐓' },
                        ].map(({ type, label, icon }) => (
                          <button
                            key={type}
                            onClick={() => canvasBlockRef.current?.addItem(type)}
                            className="cf-sidebar-btn"
                            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', border: '1px solid #E8DDCD', background: '#fff', borderRadius: 8, padding: '0.5rem', cursor: 'pointer', fontFamily: 'Roboto', fontSize: '0.75rem', fontWeight: 600 }}
                          >
                            <span style={{ fontSize: '1rem', lineHeight: 1 }}>{icon}</span> {label}
                          </button>
                        ))}
                        <button
                          onClick={() => canvasBlockRef.current?.triggerImageUpload()}
                          className="cf-sidebar-btn"
                          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', border: '1px solid #E8DDCD', background: '#fff', borderRadius: 8, padding: '0.5rem', cursor: 'pointer', fontFamily: 'Roboto', fontSize: '0.75rem', fontWeight: 600, gridColumn: 'span 2', justifyContent: 'center' }}
                        >
                          <ImageIcon style={{ width: 14, height: 14, color: '#E36E2C' }} /> Add Image
                        </button>
                      </div>
                    )}

                    {/* Extended shapes */}
                    <div 
                      onClick={() => setExtendedShapesOpen(!extendedShapesOpen)} 
                      style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'space-between', 
                        cursor: 'pointer', 
                        padding: '6px 8px', 
                        borderRadius: '6px', 
                        background: '#fcf8f8', 
                        marginBottom: '4px',
                        userSelect: 'none',
                        transition: 'background-color 0.15s ease'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#fff1f2'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#fcf8f8'}
                    >
                      <span style={{ fontSize: '0.6rem', fontWeight: 700, color: '#736F6D', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Extended</span>
                      {extendedShapesOpen ? (
                        <ChevronDown style={{ width: 12, height: 12, color: '#736F6D' }} />
                      ) : (
                        <ChevronRight style={{ width: 12, height: 12, color: '#736F6D' }} />
                      )}
                    </div>
                    {extendedShapesOpen && (
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', marginBottom: '8px' }}>
                        {[
                          { type: 'diamond',       label: 'Diamond',  icon: '◆' },
                          { type: 'hexagon',       label: 'Hexagon',  icon: '⬡' },
                          { type: 'pentagon',      label: 'Pentagon', icon: '⬠' },
                          { type: 'star',          label: 'Star',     icon: '★' },
                          { type: 'arrow-right',   label: 'Arrow →',  icon: '➜' },
                          { type: 'arrow-up',      label: 'Arrow ↑',  icon: '⬆' },
                          { type: 'speech-bubble', label: 'Speech',   icon: '💬' },
                          { type: 'banner',        label: 'Banner',   icon: '⬭' },
                        ].map(({ type, label, icon }) => (
                          <button
                            key={type}
                            onClick={() => canvasBlockRef.current?.addItem(type)}
                            className="cf-sidebar-btn"
                            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', border: '1px solid #E8DDCD', background: '#fff', borderRadius: 8, padding: '0.5rem', cursor: 'pointer', fontFamily: 'Roboto', fontSize: '0.75rem', fontWeight: 600 }}
                          >
                            <span style={{ fontSize: '1rem', lineHeight: 1 }}>{icon}</span> {label}
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="cf-sidebar-divider" style={{ margin: '8px 0' }} />

                    {/* Canvas Background Section */}
                    <div style={{ marginBottom: '8px', padding: '0 8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#000000', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Canvas BG</span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <input
                            type="color"
                            value={activeSlide.canvasBg || '#ffffff'}
                            onChange={e => canvasBlockRef.current?.commitCanvasBg?.(e.target.value)}
                            style={{
                              width: 28, height: 28, padding: 2,
                              border: '1px solid #E8DDCD', borderRadius: 6, cursor: 'pointer',
                            }}
                          />
                          <span style={{ color: '#736F6D', fontSize: '0.7rem', fontVariantNumeric: 'tabular-nums' }}>
                            {activeSlide.canvasBg || '#ffffff'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="cf-sidebar-divider" style={{ margin: '8px 0' }} />

                    {/* Selected Item Properties Section */}
                    {selectedCanvasItemId ? (() => {
                      const selectedItem = activeSlide.items?.find(i => i.id === selectedCanvasItemId);
                      if (!selectedItem) return <div style={{ fontSize: '0.72rem', color: '#736F6D', fontStyle: 'italic', textAlign: 'center', padding: '10px 0' }}>Select an element to edit properties.</div>;
                      
                      const typeLabel = {
                        rect: 'Rectangle', circle: 'Circle', triangle: 'Triangle',
                        text: 'Text Box', image: 'Image',
                        'arrow-right': 'Arrow →', 'arrow-up': 'Arrow ↑',
                        star: 'Star', hexagon: 'Hexagon', diamond: 'Diamond',
                        pentagon: 'Pentagon', 'speech-bubble': 'Speech Bubble', banner: 'Banner',
                      }[selectedItem.type] || selectedItem.type;

                      const widthInputValue = canvasSizeDraft.itemId === selectedItem.id
                        ? canvasSizeDraft.w
                        : formatCanvasMeasure(selectedItem.w);
                      const heightInputValue = canvasSizeDraft.itemId === selectedItem.id
                        ? canvasSizeDraft.h
                        : formatCanvasMeasure(selectedItem.h);
                      const beginCanvasSizeDraft = () => {
                        setCanvasSizeDraft({
                          itemId: selectedItem.id,
                          w: formatCanvasMeasure(selectedItem.w),
                          h: formatCanvasMeasure(selectedItem.h),
                        });
                      };
                      const updateCanvasSizeDraft = (axis, rawValue) => {
                        setCanvasSizeDraft(prev => ({
                          itemId: selectedItem.id,
                          w: axis === 'w'
                            ? rawValue
                            : prev.itemId === selectedItem.id ? prev.w : formatCanvasMeasure(selectedItem.w),
                          h: axis === 'h'
                            ? rawValue
                            : prev.itemId === selectedItem.id ? prev.h : formatCanvasMeasure(selectedItem.h),
                        }));

                        if (rawValue.trim() === '') return;
                        const parsedValue = Number(rawValue);
                        if (!Number.isFinite(parsedValue)) return;

                        canvasBlockRef.current?.patchItem?.(selectedItem.id, {
                          [axis]: clampCanvasMeasure(parsedValue, selectedItem, axis),
                        });
                      };
                      const commitCanvasSizeDraft = (axis, rawValue) => {
                        const parsedValue = Number(rawValue);
                        const currentValue = Number.isFinite(parsedValue)
                          ? clampCanvasMeasure(parsedValue, selectedItem, axis)
                          : axis === 'w' ? selectedItem.w : selectedItem.h;
                        if (Number.isFinite(parsedValue)) {
                          canvasBlockRef.current?.patchItem?.(selectedItem.id, { [axis]: currentValue });
                        }
                        setCanvasSizeDraft({ itemId: null, w: '', h: '' });
                      };

                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', padding: '0 8px' }}>
                          <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#E36E2C', textTransform: 'uppercase', letterSpacing: '0.06em', borderBottom: '1px solid #E8DDCD', paddingBottom: 6 }}>
                            ✏️ Edit {typeLabel}
                          </div>

                          {selectedItem.type !== 'image' && (
                            <div>
                              <span style={{ display: 'block', fontSize: '0.65rem', fontWeight: 700, color: '#736F6D', marginBottom: 6, textTransform: 'uppercase' }}>
                                {selectedItem.type === 'text' ? 'Text Color' : 'Fill Color'}
                              </span>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                                <input
                                  type="color"
                                  value={selectedItem.color}
                                  onChange={e => canvasBlockRef.current?.patchItem?.(selectedItem.id, { color: e.target.value })}
                                  style={{
                                    width: 32, height: 32, border: '1px solid #E8DDCD',
                                    borderRadius: 6, cursor: 'pointer', padding: 2,
                                  }}
                                />
                                <span style={{ color: '#736F6D', fontSize: '0.7rem', fontVariantNumeric: 'tabular-nums' }}>
                                  {selectedItem.color}
                                </span>
                              </div>
                              {/* Quick palette */}
                              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                                {['#3b82f6', '#ef4444', '#22c55e', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316', '#111827', '#6b7280'].map(c => (
                                  <div
                                    key={c}
                                    onClick={() => canvasBlockRef.current?.patchItem?.(selectedItem.id, { color: c })}
                                    style={{
                                      width: 18, height: 18, borderRadius: 4, background: c, cursor: 'pointer',
                                      border: c === selectedItem.color ? '2px solid #E36E2C' : '1px solid #E8DDCD',
                                      boxSizing: 'border-box',
                                    }}
                                  />
                                ))}
                              </div>
                            </div>
                          )}

                          {/* ── Border / Stroke (shapes & image only) ───────── */}
                          {selectedItem.type !== 'text' && (
                            <div>
                              <span style={{ display: 'block', fontSize: '0.65rem', fontWeight: 700, color: '#736F6D', marginBottom: 6, textTransform: 'uppercase' }}>
                                Border
                              </span>

                              {/* Color row */}
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                                <input
                                  type="color"
                                  value={selectedItem.strokeColor || '#111827'}
                                  onChange={e => canvasBlockRef.current?.patchItem?.(selectedItem.id, { strokeColor: e.target.value })}
                                  style={{ width: 32, height: 32, border: '1px solid #E8DDCD', borderRadius: 6, cursor: 'pointer', padding: 2, flexShrink: 0 }}
                                  title="Border color"
                                />
                                <span style={{ color: '#736F6D', fontSize: '0.7rem', fontVariantNumeric: 'tabular-nums', flex: 1 }}>
                                  {selectedItem.strokeColor || '#111827'}
                                </span>
                                {(selectedItem.strokeWidth || 0) > 0 && (
                                  <button
                                    onClick={() => canvasBlockRef.current?.patchItem?.(selectedItem.id, { strokeWidth: 0 })}
                                    title="Remove border"
                                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#8E8986', fontSize: '0.75rem', padding: '2px 4px', lineHeight: 1, flexShrink: 0 }}
                                  >
                                    ✕
                                  </button>
                                )}
                              </div>

                              {/* Thickness row */}
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <input
                                  type="range" min={0} max={16} step={1}
                                  value={selectedItem.strokeWidth || 0}
                                  onChange={e => canvasBlockRef.current?.patchItem?.(selectedItem.id, { strokeWidth: Number(e.target.value) })}
                                  style={{ flex: 1, accentColor: '#E36E2C' }}
                                />
                                <span style={{ fontSize: '0.68rem', color: '#736F6D', fontVariantNumeric: 'tabular-nums', minWidth: 28, textAlign: 'right' }}>
                                  {selectedItem.strokeWidth || 0}px
                                </span>
                              </div>

                              {/* Quick color swatches for border */}
                              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 8 }}>
                                {['#111827', '#ffffff', '#3b82f6', '#ef4444', '#22c55e', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4'].map(c => (
                                  <div
                                    key={c}
                                    onClick={() => canvasBlockRef.current?.patchItem?.(selectedItem.id, { strokeColor: c })}
                                    title={c}
                                    style={{
                                      width: 18, height: 18, borderRadius: 4, background: c, cursor: 'pointer',
                                      border: c === (selectedItem.strokeColor || '#111827') ? '2px solid #E36E2C' : '1px solid #E8DDCD',
                                      boxSizing: 'border-box',
                                    }}
                                  />
                                ))}
                              </div>
                            </div>
                          )}

                          {selectedItem.type === 'text' && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                              {/* Font Family Dropdown */}
                              <div>
                                <span style={{ display: 'block', fontSize: '0.65rem', fontWeight: 700, color: '#736F6D', marginBottom: 4, textTransform: 'uppercase' }}>
                                  Font Family
                                </span>
                                <select
                                  value={selectedItem.fontFamily || 'inherit'}
                                  onChange={e => canvasBlockRef.current?.patchItem?.(selectedItem.id, { fontFamily: e.target.value })}
                                  style={{
                                    width: '100%',
                                    padding: '6px',
                                    background: '#fff',
                                    border: '1px solid #E8DDCD',
                                    borderRadius: 5,
                                    fontSize: '0.75rem',
                                    outline: 'none',
                                    color: '#E36E2C',
                                    cursor: 'pointer',
                                    fontFamily: 'Roboto, sans-serif'
                                  }}
                                >
                                  <option value="inherit">Default (DM Sans)</option>
                                  <option value="Roboto, sans-serif">Roboto</option>
                                  <option value="Arial, sans-serif">Arial</option>
                                  <option value="Georgia, serif">Georgia</option>
                                  <option value='"Times New Roman", Times, serif'>Times New Roman</option>
                                  <option value='"Courier New", Courier, monospace'>Courier New</option>
                                  <option value="Verdana, Geneva, sans-serif">Verdana</option>
                                  <option value='"Trebuchet MS", Helvetica, sans-serif'>Trebuchet MS</option>
                                  <option value="Impact, Haettenschweiler, sans-serif">Impact</option>
                                  <option value='"Palatino Linotype", Palatino, serif'>Palatino</option>
                                  <option value="Tahoma, Geneva, sans-serif">Tahoma</option>
                                </select>
                              </div>

                              {/* Font Size Slider */}
                              <div>
                                <span style={{ display: 'block', fontSize: '0.65rem', fontWeight: 700, color: '#736F6D', marginBottom: 4, textTransform: 'uppercase' }}>
                                  Font Size — {selectedItem.fontSize}px
                                </span>
                                <input
                                  type="range" min="8" max="60"
                                  value={selectedItem.fontSize}
                                  onChange={e => canvasBlockRef.current?.patchItem?.(selectedItem.id, { fontSize: Number(e.target.value) })}
                                  style={{ width: '100%', accentColor: '#E36E2C' }}
                                />
                              </div>

                              {/* Text Style (Bold, Italic, Underline) */}
                              <div>
                                <span style={{ display: 'block', fontSize: '0.65rem', fontWeight: 700, color: '#736F6D', marginBottom: 4, textTransform: 'uppercase' }}>
                                  Text Style
                                </span>
                                <div style={{ display: 'flex', gap: 6 }}>
                                  <button
                                    onClick={() => canvasBlockRef.current?.patchItem?.(selectedItem.id, { fontWeight: selectedItem.fontWeight === 'bold' ? 'normal' : 'bold' })}
                                    style={{
                                      flex: 1, padding: '6px 4px', border: '1px solid #E8DDCD', borderRadius: 5, cursor: 'pointer', fontSize: '0.75rem', fontWeight: 'bold',
                                      background: selectedItem.fontWeight === 'bold' ? '#E8DDCD' : '#fff', color: '#E36E2C', transition: 'all 0.1s'
                                    }}
                                    title="Bold"
                                  >
                                    B
                                  </button>
                                  <button
                                    onClick={() => canvasBlockRef.current?.patchItem?.(selectedItem.id, { fontStyle: selectedItem.fontStyle === 'italic' ? 'normal' : 'italic' })}
                                    style={{
                                      flex: 1, padding: '6px 4px', border: '1px solid #E8DDCD', borderRadius: 5, cursor: 'pointer', fontSize: '0.75rem', fontStyle: 'italic',
                                      background: selectedItem.fontStyle === 'italic' ? '#E8DDCD' : '#fff', color: '#E36E2C', transition: 'all 0.1s'
                                    }}
                                    title="Italic"
                                  >
                                    I
                                  </button>
                                  <button
                                    onClick={() => canvasBlockRef.current?.patchItem?.(selectedItem.id, { textDecoration: selectedItem.textDecoration === 'underline' ? 'none' : 'underline' })}
                                    style={{
                                      flex: 1, padding: '6px 4px', border: '1px solid #E8DDCD', borderRadius: 5, cursor: 'pointer', fontSize: '0.75rem', textDecoration: 'underline',
                                      background: selectedItem.textDecoration === 'underline' ? '#E8DDCD' : '#fff', color: '#E36E2C', transition: 'all 0.1s'
                                    }}
                                    title="Underline"
                                  >
                                    U
                                  </button>
                                </div>
                              </div>

                              {/* Text Alignment */}
                              <div>
                                <span style={{ display: 'block', fontSize: '0.65rem', fontWeight: 700, color: '#736F6D', marginBottom: 4, textTransform: 'uppercase' }}>
                                  Alignment
                                </span>
                                <div style={{ display: 'flex', gap: 4 }}>
                                  {['left', 'center', 'right', 'justify'].map(align => (
                                    <button
                                      key={align}
                                      onClick={() => canvasBlockRef.current?.patchItem?.(selectedItem.id, { textAlign: align })}
                                      style={{
                                        flex: 1, padding: '4px 2px', border: '1px solid #E8DDCD', borderRadius: 5, cursor: 'pointer', fontSize: '0.65rem', textTransform: 'capitalize',
                                        background: (selectedItem.textAlign || 'left') === align ? '#E8DDCD' : '#fff', color: '#E36E2C', transition: 'all 0.1s'
                                      }}
                                      title={`${align.charAt(0).toUpperCase() + align.slice(1)} Align`}
                                    >
                                      {align}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Transform: Position, Size & Rotation — collapsible */}
                          <div>
                            <div
                              onClick={() => setTransformOpen(o => !o)}
                              style={{
                                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                cursor: 'pointer', padding: '6px 8px', borderRadius: '6px',
                                background: '#fcf8f8', userSelect: 'none', transition: 'background-color 0.15s ease',
                              }}
                              onMouseEnter={e => e.currentTarget.style.backgroundColor = '#fff1f2'}
                              onMouseLeave={e => e.currentTarget.style.backgroundColor = '#fcf8f8'}
                            >
                              <span style={{ fontSize: '0.6rem', fontWeight: 700, color: '#736F6D', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                                Position, Size &amp; Rotation
                              </span>
                              {transformOpen
                                ? <ChevronDown style={{ width: 12, height: 12, color: '#736F6D' }} />
                                : <ChevronRight style={{ width: 12, height: 12, color: '#736F6D' }} />
                              }
                            </div>

                            {transformOpen && (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 8, padding: '0 2px' }}>
                                {/* X / Y / W / H grid */}
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                                  <div>
                                    <span style={{ color: '#8E8986', fontSize: '0.58rem', display: 'block', marginBottom: 2 }}>X</span>
                                    <div style={{ background: '#FFFDD0', border: '1px solid #E8DDCD', borderRadius: 5, padding: '4px 6px', color: '#736F6D', fontSize: '0.7rem', textAlign: 'center' }}>
                                      {selectedItem.x.toFixed(1)}%
                                    </div>
                                  </div>
                                  <div>
                                    <span style={{ color: '#8E8986', fontSize: '0.58rem', display: 'block', marginBottom: 2 }}>Y</span>
                                    <div style={{ background: '#FFFDD0', border: '1px solid #E8DDCD', borderRadius: 5, padding: '4px 6px', color: '#736F6D', fontSize: '0.7rem', textAlign: 'center' }}>
                                      {selectedItem.y.toFixed(1)}%
                                    </div>
                                  </div>
                                  <div>
                                    <span style={{ color: '#8E8986', fontSize: '0.58rem', display: 'block', marginBottom: 2 }}>W</span>
                                    <input
                                      type="number" min="5" max={formatCanvasMeasure(100 - selectedItem.x)} step="0.1"
                                      value={widthInputValue}
                                      onFocus={beginCanvasSizeDraft}
                                      onChange={e => updateCanvasSizeDraft('w', e.target.value)}
                                      onBlur={e => commitCanvasSizeDraft('w', e.target.value)}
                                      style={{ width: '100%', boxSizing: 'border-box', background: '#fff', border: '1px solid #E8DDCD', borderRadius: 5, padding: '4px 6px', color: '#E36E2C', fontSize: '0.7rem', textAlign: 'center', outline: 'none' }}
                                    />
                                  </div>
                                  <div>
                                    <span style={{ color: '#8E8986', fontSize: '0.58rem', display: 'block', marginBottom: 2 }}>H</span>
                                    <input
                                      type="number" min="5" max={formatCanvasMeasure(100 - selectedItem.y)} step="0.1"
                                      value={heightInputValue}
                                      onFocus={beginCanvasSizeDraft}
                                      onChange={e => updateCanvasSizeDraft('h', e.target.value)}
                                      onBlur={e => commitCanvasSizeDraft('h', e.target.value)}
                                      style={{ width: '100%', boxSizing: 'border-box', background: '#fff', border: '1px solid #E8DDCD', borderRadius: 5, padding: '4px 6px', color: '#E36E2C', fontSize: '0.7rem', textAlign: 'center', outline: 'none' }}
                                    />
                                  </div>
                                </div>

                                {/* Rotation row */}
                                <div>
                                  <span style={{ display: 'block', fontSize: '0.58rem', color: '#8E8986', marginBottom: 4, textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.06em' }}>
                                    Rotation — {selectedItem.rotation || 0}°
                                  </span>
                                  <div style={{ display: 'flex', gap: 6 }}>
                                    <button
                                      onClick={() => canvasBlockRef.current?.patchItem?.(selectedItem.id, { rotation: ((selectedItem.rotation || 0) + 90) % 360 })}
                                      style={{ flex: 1, background: '#fff', border: '1px solid #E8DDCD', borderRadius: 5, padding: '6px 4px', cursor: 'pointer', color: '#E36E2C', fontSize: '0.68rem', fontWeight: 600 }}
                                    >
                                      ↻ Rotate 90°
                                    </button>
                                    {(selectedItem.rotation || 0) !== 0 && (
                                      <button
                                        onClick={() => canvasBlockRef.current?.patchItem?.(selectedItem.id, { rotation: 0 })}
                                        style={{ background: '#fff', border: '1px solid #E8DDCD', borderRadius: 5, padding: '6px 8px', cursor: 'pointer', color: '#736F6D', fontSize: '0.68rem', fontWeight: 600 }}
                                      >
                                        Reset
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>

                          <div>
                            <span style={{ display: 'block', fontSize: '0.65rem', fontWeight: 700, color: '#736F6D', marginBottom: 4, textTransform: 'uppercase' }}>
                              Animation
                            </span>
                            <select
                              value={selectedItem.animation || 'none'}
                              onChange={e => canvasBlockRef.current?.patchItem?.(selectedItem.id, { animation: e.target.value })}
                              style={{
                                width: '100%',
                                padding: '6px',
                                background: '#fff',
                                border: '1px solid #E8DDCD',
                                borderRadius: 5,
                                fontSize: '0.75rem',
                                outline: 'none',
                                color: '#E36E2C',
                                cursor: 'pointer',
                                fontFamily: 'Roboto, sans-serif',
                                marginBottom: (selectedItem.animation || 'none') !== 'none' ? '8px' : '0px',
                              }}
                            >
                              <option value="none">None</option>
                              <option value="fade-in">Fade In</option>
                              <option value="slide-in-left">Slide In Left</option>
                              <option value="slide-in-right">Slide In Right</option>
                              <option value="slide-in-up">Slide In Up</option>
                              <option value="slide-in-down">Slide In Down</option>
                              <option value="zoom-in">Zoom In</option>
                              <option value="zoom-out">Zoom Out</option>
                              <option value="flip-in">Flip In</option>
                              <option value="bounce-in">Bounce In</option>
                              <option value="fade-in-up">Fade In Up</option>
                            </select>

                            {(selectedItem.animation || 'none') !== 'none' && (
                              <div>
                                <span style={{ display: 'block', fontSize: '0.65rem', fontWeight: 700, color: '#736F6D', marginBottom: 4, textTransform: 'uppercase' }}>
                                  Animation Delay — {(selectedItem.animationDelay || 0).toFixed(1)}s
                                </span>
                                <input
                                  type="range" min="0" max="10" step="0.1"
                                  value={selectedItem.animationDelay || 0}
                                  onChange={e => canvasBlockRef.current?.patchItem?.(selectedItem.id, { animationDelay: parseFloat(e.target.value) })}
                                  style={{ width: '100%', accentColor: '#E36E2C' }}
                                />
                              </div>
                            )}
                          </div>

                          <div>
                            <span style={{ display: 'block', fontSize: '0.65rem', fontWeight: 700, color: '#736F6D', marginBottom: 6, textTransform: 'uppercase' }}>
                              Layer Order
                            </span>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                              <button onClick={() => canvasBlockRef.current?.bringForward?.(selectedItem.id)} style={{ background: '#fff', border: '1px solid #E8DDCD', borderRadius: 5, padding: '6px 4px', cursor: 'pointer', color: '#E36E2C', fontSize: '0.65rem', fontWeight: 600 }}>↑ Forward</button>
                              <button onClick={() => canvasBlockRef.current?.sendBackward?.(selectedItem.id)} style={{ background: '#fff', border: '1px solid #E8DDCD', borderRadius: 5, padding: '6px 4px', cursor: 'pointer', color: '#E36E2C', fontSize: '0.65rem', fontWeight: 600 }}>↓ Backward</button>
                              <button onClick={() => canvasBlockRef.current?.bringToFront?.(selectedItem.id)} style={{ background: '#fff', border: '1px solid #E8DDCD', borderRadius: 5, padding: '6px 4px', cursor: 'pointer', color: '#E36E2C', fontSize: '0.65rem', fontWeight: 600 }}>⤒ Front</button>
                              <button onClick={() => canvasBlockRef.current?.sendToBack?.(selectedItem.id)} style={{ background: '#fff', border: '1px solid #E8DDCD', borderRadius: 5, padding: '6px 4px', cursor: 'pointer', color: '#E36E2C', fontSize: '0.65rem', fontWeight: 600 }}>⤓ Back</button>
                            </div>
                          </div>

                          <div style={{ display: 'flex', gap: 6, marginTop: '10px' }}>
                            <button
                              onClick={() => canvasBlockRef.current?.duplicateItem?.(selectedItem.id)}
                              title="Duplicate element (Ctrl+D)"
                              style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, background: '#fff', border: '1px solid #d1d5db', borderRadius: 6, padding: '8px 8px', cursor: 'pointer', color: '#374151', fontSize: '0.72rem', fontWeight: 600, transition: 'all 0.15s' }}
                            >
                              <Copy style={{ width: 13, height: 13 }} /> Duplicate
                            </button>
                            <button
                              onClick={() => {
                                canvasBlockRef.current?.deleteItem?.(selectedItem.id);
                                setSelectedCanvasItemId(null);
                              }}
                              style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, background: '#fff', border: '1px solid #fca5a5', borderRadius: 6, padding: '8px 8px', cursor: 'pointer', color: '#E36E2C', fontSize: '0.72rem', fontWeight: 600, transition: 'all 0.15s' }}
                            >
                              <Trash2 style={{ width: 13, height: 13 }} /> Delete
                            </button>
                          </div>
                        </div>
                      );
                    })() : (
                      <div style={{ padding: '20px 10px', textAlign: 'center', background: '#FFFDD0', borderRadius: 8, border: '1px solid #E8DDCD', margin: '10px 0' }}>
                        <Square style={{ width: 20, height: 20, color: '#8E8986', margin: '0 auto 8px' }} />
                        <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#736F6D' }}>No Element Selected</div>
                        <div style={{ fontSize: '0.68rem', color: '#8E8986', marginTop: 4, lineHeight: 1.3 }}>
                          Click on any text, shape, or image inside the canvas to edit its properties here.
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <>
                    {!activeSlideId && (
                      <div style={{ fontSize: '0.72rem', color: '#c4a0a0', textAlign: 'center', marginBottom: '10px' }}>
                        Select a slide to add blocks.
                      </div>
                    )}
                    <span className="cf-sidebar-label">Content Blocks</span>

                    {/* Simple Blocks collapsible group */}
                    <div 
                      onClick={() => setSimpleBlocksOpen(!simpleBlocksOpen)} 
                      style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'space-between', 
                        cursor: 'pointer', 
                        padding: '6px 8px', 
                        borderRadius: '6px', 
                        background: '#fcf8f8', 
                        marginBottom: '6px',
                        userSelect: 'none',
                        transition: 'background-color 0.15s ease'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#fff1f2'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#fcf8f8'}
                    >
                      <span style={{ fontSize: '0.62rem', fontWeight: 700, color: '#736F6D', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Simple Blocks</span>
                      {simpleBlocksOpen ? (
                        <ChevronDown style={{ width: 11, height: 11, color: '#736F6D' }} />
                      ) : (
                        <ChevronRight style={{ width: 11, height: 11, color: '#736F6D' }} />
                      )}
                    </div>
                    {simpleBlocksOpen && (
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px', marginBottom: '12px' }}>
                        {[
                          { type: 'heading', icon: <Heading1 style={{ width: 14, height: 14 }} />, label: 'Heading' },
                          { type: 'text', icon: <Type style={{ width: 14, height: 14 }} />, label: 'Text' },
                          { type: 'image', icon: <ImageIcon style={{ width: 14, height: 14 }} />, label: 'Image' },
                          { type: 'video', icon: <Video style={{ width: 14, height: 14 }} />, label: 'Video' },
                          { type: 'audio', icon: <Mic style={{ width: 14, height: 14 }} />, label: 'Audio' },
                          { type: 'quote', icon: <Quote style={{ width: 14, height: 14 }} />, label: 'Quote' },
                          { type: 'columns', icon: <Layers style={{ width: 14, height: 14 }} />, label: 'Columns' },
                          { type: 'table', icon: <Table style={{ width: 14, height: 14 }} />, label: 'Table' },
                        ].map(({ type, icon, label }) => (
                          <button
                            key={type}
                            onClick={() => addBlock(type)}
                            className="cf-sidebar-btn"
                            style={{ flexDirection: 'column', gap: '5px', padding: '9px 4px', fontSize: '0.69rem', justifyContent: 'center', alignItems: 'center', textAlign: 'center', lineHeight: 1.2 }}
                          >
                            {icon}
                            {label}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Interactible Blocks collapsible group */}
                    <div 
                      onClick={() => setInteractiveBlocksOpen(!interactiveBlocksOpen)} 
                      style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'space-between', 
                        cursor: 'pointer', 
                        padding: '6px 8px', 
                        borderRadius: '6px', 
                        background: '#fcf8f8', 
                        marginBottom: '6px',
                        userSelect: 'none',
                        transition: 'background-color 0.15s ease',
                        marginTop: '8px'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#fff1f2'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#fcf8f8'}
                    >
                      <span style={{ fontSize: '0.62rem', fontWeight: 700, color: '#736F6D', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Interactive Blocks</span>
                      {interactiveBlocksOpen ? (
                        <ChevronDown style={{ width: 11, height: 11, color: '#736F6D' }} />
                      ) : (
                        <ChevronRight style={{ width: 11, height: 11, color: '#736F6D' }} />
                      )}
                    </div>
                    {interactiveBlocksOpen && (
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px', marginBottom: '12px' }}>
                        {[
                          { type: 'button', icon: <MousePointerClick style={{ width: 14, height: 14 }} />, label: 'Button' },
                          { type: 'flashcard', icon: <CreditCard style={{ width: 14, height: 14 }} />, label: 'Flashcard' },
                          { type: 'interactive-video', icon: <Play style={{ width: 14, height: 14 }} />, label: 'Int. Video' },
                          { type: 'storyline-video', icon: <Play style={{ width: 14, height: 14, color: '#e11d48' }} />, label: 'Storyline Video' },
                          { type: 'image-hotspot', icon: <MousePointerClick style={{ width: 14, height: 14 }} />, label: 'Image Hotspot' },
                          { type: '360-image-hotspot', icon: <Globe style={{ width: 14, height: 14 }} />, label: '360° Hotspot' },
                          { type: 'process', icon: <Layers style={{ width: 14, height: 14 }} />, label: 'Process' },
                          { type: 'accordion', icon: <ChevronDown style={{ width: 14, height: 14 }} />, label: 'Accordion' },
                          { type: 'tabs', icon: <Layers style={{ width: 14, height: 14 }} />, label: 'Tabs' },
                          { type: 'scenario', icon: <BookOpen style={{ width: 14, height: 14 }} />, label: 'Scenario' },
                          { type: 'image-stack', icon: <Layers style={{ width: 14, height: 14 }} />, label: 'Img Stack' },
                        ].map(({ type, icon, label }) => (
                          <button
                            key={type}
                            onClick={() => addBlock(type)}
                            className="cf-sidebar-btn"
                            style={{ flexDirection: 'column', gap: '5px', padding: '9px 4px', fontSize: '0.69rem', justifyContent: 'center', alignItems: 'center', textAlign: 'center', lineHeight: 1.2 }}
                          >
                            {icon}
                            {label}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Quiz & Assessments collapsible group */}
                    <div 
                      onClick={() => setQuizSectionOpen(!quizSectionOpen)} 
                      style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'space-between', 
                        cursor: 'pointer', 
                        padding: '6px 8px', 
                        borderRadius: '6px', 
                        background: '#fcf8f8', 
                        marginBottom: '6px',
                        userSelect: 'none',
                        transition: 'background-color 0.15s ease',
                        marginTop: '8px'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#fff1f2'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#fcf8f8'}
                    >
                      <span style={{ fontSize: '0.62rem', fontWeight: 700, color: '#736F6D', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Quiz & Assessments</span>
                      {quizSectionOpen ? (
                        <ChevronDown style={{ width: 11, height: 11, color: '#736F6D' }} />
                      ) : (
                        <ChevronRight style={{ width: 11, height: 11, color: '#736F6D' }} />
                      )}
                    </div>
                    {quizSectionOpen && (
                      <>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px', marginBottom: '8px' }}>
                          {[
                            { type: 'quiz', icon: <ListChecks style={{ width: 14, height: 14 }} />, label: 'MCQ' },
                            { type: 'true_false', icon: <ToggleLeft style={{ width: 14, height: 14 }} />, label: 'True / False' },
                            { type: 'fill_blanks', icon: <PenLine style={{ width: 14, height: 14 }} />, label: 'Fill Blank' },
                            { type: 'multi_select', icon: <ListChecks style={{ width: 14, height: 14 }} />, label: 'Multi-Select' },
                            { type: 'matching', icon: <Layers style={{ width: 14, height: 14 }} />, label: 'Matching' },
                            { type: 'game_quiz', icon: <Gamepad2 style={{ width: 14, height: 14 }} />, label: '2D Platformer' },
                          ].map(({ type, icon, label }) => (
                            <button
                              key={type}
                              onClick={() => type === 'game_quiz' ? handleAddGameQuiz() : addBlock(type)}
                              className="cf-sidebar-btn"
                              style={{ flexDirection: 'column', gap: '5px', padding: '9px 4px', fontSize: '0.69rem', justifyContent: 'center', alignItems: 'center', textAlign: 'center', lineHeight: 1.2 }}
                            >
                              {icon}
                              {label}
                            </button>
                          ))}
                        </div>

                        {/* Passing Score Block */}
                        <div style={{ background: '#FFFDD0', borderRadius: 6, border: '1px solid #E8DDCD', overflow: 'hidden', marginBottom: '12px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 8px 4px', borderBottom: '1px solid #E8DDCD' }}>
                            <ShieldCheck style={{ width: 11, height: 11, color: '#E36E2C', flexShrink: 0 }} />
                            <span style={{ fontSize: '0.65rem', fontWeight: 700, color: '#E36E2C', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Passing Score</span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 8px' }}>
                            <input
                              type="number" min="0" max="100"
                              value={passingScore}
                              onChange={(e) => setPassingScore(parseInt(e.target.value) || 0)}
                              style={{ width: 50, textAlign: 'center', fontSize: '1rem', fontWeight: 700, padding: '2px 4px', borderRadius: 4, border: '1px solid #E8DDCD', background: '#fff', color: '#1a0a0a', outline: 'none', fontFamily: 'Roboto, sans-serif', cursor: 'text' }}
                            />
                            <span style={{ fontSize: '0.75rem', color: '#736F6D', fontWeight: 600 }}>% to pass</span>
                          </div>
                        </div>
                      </>
                    )}
                  </>
                )}

                {/* ── Independent Import Buttons (directly underneath collapsible menus) ── */}
                <span className="cf-sidebar-label" style={{ marginTop: '16px', marginBottom: '6px' }}>Upload</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: 0 }}>
                  <label className="cf-sidebar-import-btn" style={{ marginTop: 0 }}>
                    <FileUp className="cf-sidebar-icon" />
                    {isUploading ? 'Uploading…' : 'PowerPoint (.pptx)'}
                    <input type="file" accept=".pptx" style={{ display: 'none' }} onChange={(e) => handleFileUpload(e, 'pptx')} />
                  </label>
                  <label className="cf-sidebar-import-btn" style={{ marginTop: 0 }}>
                    <FileText className="cf-sidebar-icon" />
                    {isUploading ? 'Uploading…' : 'PDF File (.pdf)'}
                    <input type="file" accept=".pdf" style={{ display: 'none' }} onChange={(e) => handleFileUpload(e, 'pdf')} />
                  </label>
                  <label className="cf-sidebar-import-btn" style={{ marginTop: 0 }}>
                    <Upload className="cf-sidebar-icon" />
                    {isImporting ? 'Importing SCORM…' : 'SCORM Package (.zip)'}
                    <input type="file" accept=".zip" style={{ display: 'none' }} onChange={handleScormImport} disabled={isImporting} />
                  </label>
                  {importWarnings.length > 0 && (
                    <div style={{ marginTop: '8px', padding: '8px', background: '#fff8e1', borderRadius: 6, border: '1px solid #ffe082', fontSize: '0.68rem', color: '#8d6e00', lineHeight: 1.4 }}>
                      <strong>Import Notes:</strong>
                      <ul style={{ margin: '4px 0 0', paddingLeft: '14px' }}>
                        {importWarnings.map((w, i) => <li key={i}>{w}</li>)}
                      </ul>
                    </div>
                  )}
                </div>

              </div>
            )}



            {/* ── Slide Tab ── */}
            {sidebarTab === 'slide' && (
              activeSlideId && activeSlide ? (
                <div className="cf-sidebar-section">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '16px' }}>
                    <button
                      type="button"
                      onClick={() => duplicateSlide(activeSlideId)}
                      className="cf-sidebar-import-btn"
                      style={{ marginTop: 0 }}
                    >
                      <Copy className="cf-sidebar-icon" />
                      Duplicate Slide
                    </button>
                    <button
                      type="button"
                      onClick={addSlide}
                      className="cf-sidebar-import-btn"
                      style={{ marginTop: 0 }}
                    >
                      <Plus className="cf-sidebar-icon" />
                      Add Slide
                    </button>
                    <button
                      type="button"
                      onClick={addCanvasSlide}
                      className="cf-sidebar-import-btn"
                      style={{ marginTop: 0 }}
                    >
                      <Plus className="cf-sidebar-icon" />
                      Add Canvas
                    </button>
                  </div>
                  <div className="cf-sidebar-divider" style={{ margin: '12px 0 16px 0' }} />

                  {activeSlide.type === 'canvas' ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <div style={{ padding: '20px 10px', textAlign: 'center', background: '#FFFDD0', borderRadius: 8, border: '1px solid #E8DDCD' }}>
                        <Square style={{ width: 28, height: 28, color: '#E36E2C', margin: '0 auto 10px' }} />
                        <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#E36E2C', marginBottom: 4 }}>Canvas Slide Background</div>
                        <div style={{ fontSize: '0.72rem', color: '#736F6D', lineHeight: 1.4 }}>
                          The background color for this canvas slide can be configured using the color picker under the Content tab of the sidebar.
                        </div>
                      </div>
                      <div className="cf-sidebar-divider" />
                      <div style={{ marginTop: '12px' }}>
                        <span className="cf-sidebar-label" style={{ fontSize: '11px', color: '#736F6D', marginTop: 0 }}>Background Audio</span>
                        {activeSlide?.bgAudio ? (
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#FFFDD0', padding: '6px', borderRadius: '4px', border: '1px solid #E8DDCD', marginTop: '4px' }}>
                            <div style={{ fontSize: '11px', color: '#1a0a0a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '140px' }}>
                              🎵 {activeSlide.bgAudio.name}
                            </div>
                            <button onClick={() => setSlides(prev => prev.map(s => s.id === activeSlideId ? { ...s, bgAudio: null } : s))} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '11px' }}>
                              Remove
                            </button>
                          </div>
                        ) : (
                          <label className="cf-sidebar-file-label" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: '4px' }}>
                            <Mic style={{ width: 15, height: 15, color: '#736F6D', marginRight: '6px' }} />
                            Upload Audio
                            <input type="file" accept="audio/*" style={{ display: 'none' }} onChange={handleBgAudioUpload} />
                          </label>
                        )}
                      </div>
                    </div>
                  ) : (
                    <>
                      <span className="cf-sidebar-label">Slide Background</span>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button
                            onClick={() => setSlides(prev => prev.map(s => s.id === activeSlideId ? { ...s, background: { ...s.background, type: 'color' } } : s))}
                            className={`cf-sidebar-toggle-btn ${(activeSlide?.background?.type || 'color') === 'color' ? 'active' : ''}`}
                          >Color</button>
                          <button
                            onClick={() => setSlides(prev => prev.map(s => s.id === activeSlideId ? { ...s, background: { ...s.background, type: 'image' } } : s))}
                            className={`cf-sidebar-toggle-btn ${(activeSlide?.background?.type || 'color') === 'image' ? 'active' : ''}`}
                          >Image</button>
                        </div>
                        {(activeSlide?.background?.type || 'color') === 'color' ? (
                          <input
                            type="color"
                            value={activeSlide?.background?.value || '#ffffff'}
                            onChange={(e) => setSlides(prev => prev.map(s => s.id === activeSlideId ? { ...s, background: { type: 'color', value: e.target.value } } : s))}
                            style={{ width: '100%', height: '36px', cursor: 'pointer', border: '1px solid #E8DDCD', borderRadius: '4px', padding: '2px', background: 'white' }}
                          />
                        ) : (
                          <label className="cf-sidebar-file-label" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                            <ImageIcon style={{ width: 15, height: 15, color: '#736F6D', marginRight: '6px' }} />
                            Upload Image
                            <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleBgUpload} />
                          </label>
                        )}
                        {activeSlide?.background?.type === 'image' && activeSlide?.background?.value && activeSlide?.background?.value.startsWith('data:') && (
                          <div style={{ fontSize: '11px', color: '#10b981', textAlign: 'center', fontWeight: 600 }}>Image Set Successfully!</div>
                        )}
                      </div>
                      <div className="cf-sidebar-divider" />
                      <div style={{ marginTop: '12px' }}>
                        <span className="cf-sidebar-label" style={{ fontSize: '11px', color: '#736F6D' }}>Background Audio</span>
                        {activeSlide?.bgAudio ? (
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#FFFDD0', padding: '6px', borderRadius: '4px', border: '1px solid #E8DDCD', marginTop: '4px' }}>
                            <div style={{ fontSize: '11px', color: '#1a0a0a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '140px' }}>
                              🎵 {activeSlide.bgAudio.name}
                            </div>
                            <button onClick={() => setSlides(prev => prev.map(s => s.id === activeSlideId ? { ...s, bgAudio: null } : s))} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '11px' }}>
                              Remove
                            </button>
                          </div>
                        ) : (
                          <label className="cf-sidebar-file-label" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: '4px' }}>
                            <Mic style={{ width: 15, height: 15, color: '#736F6D', marginRight: '6px' }} />
                            Upload Audio
                            <input type="file" accept="audio/*" style={{ display: 'none' }} onChange={handleBgAudioUpload} />
                          </label>
                        )}
                      </div>
                    </>
                  )}

                  <div className="cf-sidebar-divider" style={{ margin: '12px 0' }} />
                  <div style={{ marginTop: '12px' }}>
                    <span className="cf-sidebar-label" style={{ fontSize: '11px', color: '#736F6D', marginTop: 0, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Settings</span>
                    <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', cursor: 'pointer', fontSize: '0.72rem', color: '#1a0a0a', marginTop: '8px', lineHeight: 1.4 }}>
                      <input
                        type="checkbox"
                        checked={!!activeSlide.locked}
                        onChange={e => setSlides(prev => prev.map(s => s.id === activeSlideId ? { ...s, locked: e.target.checked } : s))}
                        style={{ accentColor: '#E36E2C', marginTop: '2px', cursor: 'pointer' }}
                      />
                      <div>
                        <div style={{ fontWeight: 600 }}>Lock Slide</div>
                        <div style={{ color: '#736F6D', fontSize: '0.65rem', marginTop: '2px' }}>Requires completing all previous slides and quizzes to unlock.</div>
                      </div>
                    </label>
                  </div>
                </div>
              ) : (
                <div style={{ padding: '2.5rem 1rem', textAlign: 'center' }}>
                  <Layers style={{ width: 28, height: 28, color: '#E8DDCD', margin: '0 auto 10px' }} />
                  <div style={{ fontSize: '0.78rem', color: '#c4a0a0', lineHeight: 1.5 }}>Select a slide to edit its background and audio.</div>
                </div>
              )
            )}

            </aside>
            <button
              type="button"
              onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
              className="cf-sidebar-collapse-handle"
              style={{
                right: isSidebarCollapsed ? '-28px' : '-27px'
              }}
              onMouseEnter={() => setIsHandleHovered(true)}
              onMouseLeave={() => setIsHandleHovered(false)}
              title={isSidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
            >
              {/* SVG Bellcurve shape background */}
              <svg
                width="28"
                height="80"
                viewBox="0 0 28 80"
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  pointerEvents: 'none',
                }}
              >
                {/* Filled shape */}
                <path
                  d="M 0,0 C 0,15 28,15 28,40 C 28,65 0,65 0,80 Z"
                  fill={isHandleHovered ? '#fff1f2' : '#ffffff'}
                  style={{ transition: 'fill 0.3s ease' }}
                />
                {/* Stroked outer curve */}
                <path
                  d="M 0,0 C 0,15 28,15 28,40 C 28,65 0,65 0,80"
                  fill="none"
                  stroke={isHandleHovered ? '#fca5a5' : '#E8DDCD'}
                  strokeWidth="1"
                  style={{ transition: 'stroke 0.3s ease' }}
                />
                {/* Left border line when collapsed */}
                {isSidebarCollapsed && (
                  <path
                    d="M 0,80 L 0,0"
                    stroke={isHandleHovered ? '#fca5a5' : '#E8DDCD'}
                    strokeWidth="1"
                    style={{ transition: 'stroke 0.3s ease' }}
                  />
                )}
              </svg>

              {/* Icon Overlay */}
              <div style={{ zIndex: 101, display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: '6px', color: isHandleHovered ? '#E36E2C' : '#736F6D', transition: 'color 0.2s' }}>
                {isSidebarCollapsed ? (
                  <ChevronRight style={{ width: 14, height: 14 }} />
                ) : (
                  <ChevronLeft style={{ width: 14, height: 14 }} />
                )}
              </div>
            </button>
          </div>

          {/* Canvas */}
          <div className="cf-canvas-wrap">
            {!activeSlideId || !activeSlide ? (
              // Overview View
              <div style={{ width: '100%', maxWidth: '1000px', margin: '0 auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                  <div>
                    <h2 style={{ fontFamily: 'Roboto', fontSize: '2rem', color: '#1a0a0a', margin: '0 0 0.5rem 0' }}>Course Slides</h2>
                    <p style={{ margin: 0, color: '#6b3a3a', fontSize: '0.9375rem' }}>Select a slide to edit its content.</p>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button onClick={addSlide} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#E36E2C', color: 'white', border: 'none', padding: '0.75rem 1.5rem', borderRadius: '8px', cursor: 'pointer', fontFamily: 'Roboto', fontWeight: 600 }}>
                      <BookOpen style={{ width: 16, height: 16 }} /> Add Slide
                    </button>
                    <button onClick={addCanvasSlide} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#ffffff', color: '#E36E2C', border: '1px solid #E8DDCD', padding: '0.75rem 1.5rem', borderRadius: '8px', cursor: 'pointer', fontFamily: 'Roboto', fontWeight: 600 }}>
                      <Square style={{ width: 16, height: 16 }} /> Add Canvas
                    </button>
                  </div>
                </div>

                {slides.length === 0 ? (
                  <div className="cf-empty-state" style={{ background: 'white', borderRadius: 16, border: '1px dashed #e8d8d8' }}>
                    <div className="cf-empty-icon"><BookOpen style={{ width: 24, height: 24, color: '#C4A0A0' }} /></div>
                    <div className="cf-empty-title">No slides yet</div>
                    <div className="cf-empty-sub">Click "Add Slide" to begin building your course.</div>
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1.5rem' }}>
                    {slides.map((slide, index) => (
                      <div key={slide.id}
                        draggable={slideDragEnabledIdx === index}
                        onDragStart={(e) => handleSlideDragStart(e, index)}
                        onDragOver={handleSlideDragOver}
                        onDrop={(e) => handleSlideDrop(e, index)}
                        onDragEnd={handleSlideDragEnd}
                        style={{ background: slide.background?.type === 'color' ? slide.background.value : (slide.background?.type === 'image' ? `url("${slide.background.value}")` : 'white'), backgroundSize: 'cover', backgroundPosition: 'center', backgroundRepeat: 'no-repeat', border: '1px solid #e8d8d8', borderRadius: '12px', padding: '1.5rem', cursor: 'pointer', position: 'relative', boxShadow: '0 2px 8px rgba(139,26,26,0.03)', transition: 'transform 0.15s, border-color 0.15s', opacity: draggedSlideIdx === index ? 0.4 : 1 }}
                        onClick={() => setActiveSlideId(slide.id)}
                        onMouseOver={(e) => e.currentTarget.style.borderColor = '#D85E1B'}
                        onMouseOut={(e) => e.currentTarget.style.borderColor = '#e8d8d8'}>
                        <div
                          style={{ position: 'absolute', top: 12, left: 12, cursor: 'grab', color: '#d4b0b0' }}
                          onMouseEnter={() => setSlideDragEnabledIdx(index)}
                          onMouseLeave={() => setSlideDragEnabledIdx(null)}
                        >
                          <GripVertical style={{ width: 16, height: 16 }} />
                        </div>
                        <div style={{ position: 'absolute', top: 12, right: 12, display: 'flex', alignItems: 'center', gap: '0.25rem', zIndex: 2 }}>
                          <button style={{ background: 'transparent', color: '#c4a0a0', border: 'none', cursor: 'pointer', transition: 'color 0.15s' }}
                            onClick={(e) => { e.stopPropagation(); duplicateSlide(slide.id); }}
                            onMouseOver={(e) => e.currentTarget.style.color = '#E36E2C'}
                            onMouseOut={(e) => e.currentTarget.style.color = '#c4a0a0'}
                            title="Duplicate slide">
                            <Copy style={{ width: 15, height: 15 }} />
                          </button>
                          <button style={{ background: 'transparent', color: '#c4a0a0', border: 'none', cursor: 'pointer', transition: 'color 0.15s' }}
                            onClick={(e) => { e.stopPropagation(); deleteSlide(slide.id); }}
                            onMouseOver={(e) => e.currentTarget.style.color = '#E36E2C'}
                            onMouseOut={(e) => e.currentTarget.style.color = '#c4a0a0'}>
                            <Trash2 style={{ width: 16, height: 16 }} />
                          </button>
                        </div>
                        <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#8E8986', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          Slide {index + 1}
                          {slide.locked && <Lock style={{ width: 11, height: 11, color: '#E36E2C' }} title="Locked slide" />}
                        </div>
                        <h3 style={{ margin: '0 0 1rem 0', fontFamily: 'Roboto', fontSize: '1.25rem', color: '#1a0a0a', lineHeight: 1.3 }}>{slide.title || 'Untitled Slide'}</h3>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.8125rem', color: '#736F6D', background: '#FFFDD0', padding: '0.25rem 0.5rem', borderRadius: 6, width: 'fit-content' }}>
                          <ListChecks style={{ width: 12, height: 12 }} /> {slide.type === 'canvas' ? `${slide.items?.length || 0} Canvas Elements` : `${slide.elements?.length || 0} Blocks`}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              // Detail View (Edit Slide)
              <div className="cf-canvas" style={{
                backgroundColor: (activeSlide?.background || { type: 'color', value: '#ffffff' }).type === 'color' ? (activeSlide.background || { type: 'color', value: '#ffffff' }).value : '#ffffff',
                backgroundImage: (activeSlide?.background || { type: 'color', value: '#ffffff' }).type === 'image' ? `url("${activeSlide.background.value}")` : 'none',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
                minHeight: '650px',
                height: activeSlide?.type === 'canvas' ? '650px' : 'auto',
                display: activeSlide?.type === 'canvas' ? 'flex' : 'block',
                flexDirection: 'column',
              }}>
                <div style={{ marginBottom: '2rem', paddingBottom: '1rem', borderBottom: '1px solid #E8DDCD', display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                  <button onClick={() => setActiveSlideId(null)} style={{ background: '#fdf8f8', border: '1px solid #e8d8d8', borderRadius: 8, padding: '0.5rem', cursor: 'pointer', color: '#E36E2C', display: 'flex', alignItems: 'center' }}>
                    <ChevronRight style={{ width: 18, height: 18, transform: 'rotate(180deg)' }} />
                  </button>
                  <input
                    className="cf-heading-input"
                    value={activeSlide.title}
                    onChange={(e) => updateSlideTitle(activeSlideId, e.target.value)}
                    placeholder="Slide Title..."
                    style={{ fontSize: '1.75rem', flex: 1 }}
                  />
                  {activeSlide.locked && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', background: '#FFFDD0', border: '1px solid #E8DDCD', color: '#E36E2C', borderRadius: '6px', padding: '4px 8px', fontSize: '0.72rem', fontWeight: 600 }}>
                      <Lock style={{ width: 12, height: 12 }} />
                      Locked
                    </div>
                  )}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginLeft: 'auto' }}>
                    <button
                      type="button"
                      onClick={() => goToAdjacentSlide(-1)}
                      disabled={activeSlideIndex <= 0}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        background: activeSlideIndex <= 0 ? '#FDF8F5' : '#fff',
                        border: '1px solid #e8d8d8',
                        borderRadius: 8,
                        padding: '0.55rem 0.9rem',
                        cursor: activeSlideIndex <= 0 ? 'not-allowed' : 'pointer',
                        color: activeSlideIndex <= 0 ? '#c4a0a0' : '#E36E2C',
                        fontFamily: 'Roboto',
                        fontWeight: 600,
                      }}
                    >
                      <ChevronRight style={{ width: 16, height: 16, transform: 'rotate(180deg)' }} />
                      Previous
                    </button>
                    <button
                      type="button"
                      onClick={() => goToAdjacentSlide(1)}
                      disabled={activeSlideIndex >= slides.length - 1}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        background: activeSlideIndex >= slides.length - 1 ? '#FDF8F5' : '#E36E2C',
                        border: '1px solid #e8d8d8',
                        borderRadius: 8,
                        padding: '0.55rem 0.9rem',
                        cursor: activeSlideIndex >= slides.length - 1 ? 'not-allowed' : 'pointer',
                        color: activeSlideIndex >= slides.length - 1 ? '#c4a0a0' : '#fff',
                        fontFamily: 'Roboto',
                        fontWeight: 600,
                      }}
                    >
                      Next
                      <ChevronRight style={{ width: 16, height: 16 }} />
                    </button>
                  </div>
                </div>

                {activeSlide.type === 'canvas' ? (
                  <CanvasBlock
                    key={activeSlide.id}
                    ref={canvasBlockRef}
                    block={activeSlide}
                    onUpdate={(slideId, patch) => updateSlide(slideId, patch)}
                    isSlide={true}
                    selectedId={selectedCanvasItemId}
                    onSelectId={setSelectedCanvasItemId}
                  />
                ) : activeSlide.elements.length === 0 ? (
                  <div className="cf-empty-state">
                    <div className="cf-empty-icon">
                      <BookOpen style={{ width: 24, height: 24, color: '#C4A0A0' }} />
                    </div>
                    <div className="cf-empty-title">This slide is empty</div>
                    <div className="cf-empty-sub">Add blocks from the sidebar to populate this slide.</div>
                  </div>
                ) : (
                  activeSlide.elements.map((block, index) => {
                    const fmt = block.blockFormat || {};
                    // Build wrapper inline styles from blockFormat
                    const wrapperStyle = {};
                    if (fmt.bgImage) {
                      wrapperStyle.backgroundImage = `url('${fmt.bgImage}')`;
                      wrapperStyle.backgroundSize = fmt.bgImageSize || 'cover';
                      wrapperStyle.backgroundPosition = 'center';
                      wrapperStyle.backgroundRepeat = 'no-repeat';
                    } else if (fmt.bgColor && fmt.bgColor !== 'none') {
                      const alpha = fmt.bgOpacity !== undefined ? fmt.bgOpacity : 1;
                      const hex = fmt.bgColor.replace('#', '');
                      const r = parseInt(hex.substring(0, 2), 16);
                      const g = parseInt(hex.substring(2, 4), 16);
                      const b = parseInt(hex.substring(4, 6), 16);
                      wrapperStyle.background = `rgba(${r},${g},${b},${alpha})`;
                    }
                    if (fmt.paddingV !== undefined || fmt.paddingH !== undefined) {
                      wrapperStyle.padding = `${fmt.paddingV ?? 10}px ${fmt.paddingH ?? 12}px`;
                    }
                    if (fmt.borderRadius !== undefined) {
                      wrapperStyle.borderRadius = `${fmt.borderRadius}px`;
                    }
                    if (fmt.borderWidth && fmt.borderWidth > 0) {
                      wrapperStyle.border = `${fmt.borderWidth}px solid ${fmt.borderColor || '#E8DDCD'}`;
                    }
                    if (fmt.minHeight && fmt.minHeight > 0) {
                      wrapperStyle.minHeight = `${fmt.minHeight}px`;
                    }
                    // Width/alignment
                    let blockAlignStyle = {};
                    if (fmt.width && fmt.width !== '100%') {
                      blockAlignStyle = { width: fmt.width, marginLeft: 'auto', marginRight: 'auto' };
                    }

                    const isFormatOpen = formatPopoverId === block.id;

                    return (
                      <div
                        key={block.id}
                        draggable={dragEnabledIdx === index}
                        onDragStart={(e) => {
                          if (e.target.closest('input, textarea, .cf-rich-text-editor, button, select, .cf-360-image-hotspot-block')) {
                            e.preventDefault();
                            return;
                          }
                          handleDragStart(e, index);
                        }}
                        onDragOver={handleDragOver}
                        onDrop={(e) => handleDrop(e, index)}
                        onDragEnd={handleDragEnd}
                        className={`cf-block-wrapper ${draggedIdx === index ? 'dragging' : ''} ${newBlockIds.has(block.id) ? 'cf-block-enter' : ''} ${isFormatOpen ? 'format-panel-open' : ''}`}
                        style={wrapperStyle}
                      >
                        <div
                          className="cf-block-grip"
                          onMouseEnter={() => setDragEnabledIdx(index)}
                          onMouseLeave={() => setDragEnabledIdx(null)}
                        >
                          <GripVertical style={{ width: 15, height: 15 }} />
                        </div>
                        <div className="cf-block-controls">
                          <select
                            className="cf-animation-select"
                            value={block.animation || 'none'}
                            onChange={(e) => updateBlock(block.id, { animation: e.target.value })}
                          >
                            <option value="none">No Animation</option>
                            <option value="fade-in">Fade In</option>
                            <option value="fade-in-up">Fade In Up</option>
                            <option value="slide-in-left">Slide In Left</option>
                            <option value="slide-in-right">Slide In Right</option>
                            <option value="slide-in-up">Slide In Up</option>
                            <option value="slide-in-down">Slide In Down</option>
                            <option value="zoom-in">Zoom In</option>
                            <option value="zoom-out">Zoom Out</option>
                            <option value="flip-in">Flip In</option>
                            <option value="bounce-in">Bounce In</option>
                          </select>
                          <input
                            type="number"
                            step="0.1"
                            min="0"
                            className="cf-animation-delay"
                            title="Delay (seconds)"
                            value={block.animationDelay || 0}
                            onChange={(e) => updateBlock(block.id, { animationDelay: parseFloat(e.target.value) || 0 })}
                          />

                          {/* Format button */}
                          <div style={{ position: 'relative' }}>
                            <button
                              className="cf-block-format-btn"
                              title="Block formatting"
                              onClick={(e) => { e.stopPropagation(); setFormatPopoverId(isFormatOpen ? null : block.id); }}
                            >
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="3" y="3" width="18" height="18" rx="2" />
                                <path d="M3 9h18M9 21V9" />
                              </svg>
                            </button>
                            {isFormatOpen && (
                              <div
                                className="cf-format-panel"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <div className="cf-format-panel-header">
                                  <span>Block Format</span>
                                  <button onClick={() => setFormatPopoverId(null)} className="cf-format-panel-close">✕</button>
                                </div>

                                {/* Width */}
                                <div className="cf-format-row">
                                  <label className="cf-format-label">Width</label>
                                  <div className="cf-format-width-btns">
                                    {['100%', '75%', '50%', '33%'].map(w => (
                                      <button
                                        key={w}
                                        onClick={() => updateBlock(block.id, { blockFormat: { ...fmt, width: w } })}
                                        className={`cf-format-width-btn ${(fmt.width || '100%') === w ? 'active' : ''}`}
                                      >{w}</button>
                                    ))}
                                  </div>
                                </div>

                                {/* Background — tabs: Color / Image */}
                                <div className="cf-format-row" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 6 }}>
                                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                                    <label className="cf-format-label">BG Color</label>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                      <input
                                        type="color"
                                        value={fmt.bgColor && fmt.bgColor !== 'none' ? fmt.bgColor : '#ffffff'}
                                        onChange={(e) => updateBlock(block.id, { blockFormat: { ...fmt, bgColor: e.target.value, bgImage: undefined } })}
                                        className="cf-format-color-input"
                                        title="Background colour"
                                        disabled={!!fmt.bgImage}
                                      />
                                      <input
                                        type="range"
                                        min="0" max="1" step="0.05"
                                        value={fmt.bgOpacity !== undefined ? fmt.bgOpacity : 1}
                                        onChange={(e) => updateBlock(block.id, { blockFormat: { ...fmt, bgOpacity: parseFloat(e.target.value) } })}
                                        className="cf-format-range"
                                        title="Opacity"
                                        disabled={!!fmt.bgImage}
                                      />
                                      <span className="cf-format-range-val">{Math.round((fmt.bgOpacity !== undefined ? fmt.bgOpacity : 1) * 100)}%</span>
                                      {fmt.bgColor && fmt.bgColor !== 'none' && !fmt.bgImage && (
                                        <button onClick={() => updateBlock(block.id, { blockFormat: { ...fmt, bgColor: 'none' } })} className="cf-format-clear-btn" title="Remove colour">✕</button>
                                      )}
                                    </div>
                                  </div>
                                  {/* Image background */}
                                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', paddingTop: 4, borderTop: '1px dashed #E8DDCD' }}>
                                    <label className="cf-format-label">BG Image</label>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                      {fmt.bgImage ? (
                                        <>
                                          <div style={{ width: 28, height: 28, borderRadius: 4, backgroundImage: `url('${fmt.bgImage}')`, backgroundSize: 'cover', border: '1px solid #E8DDCD', flexShrink: 0 }} />
                                          <select
                                            value={fmt.bgImageSize || 'cover'}
                                            onChange={(e) => updateBlock(block.id, { blockFormat: { ...fmt, bgImageSize: e.target.value } })}
                                            style={{ fontSize: '0.65rem', border: '1px solid #E8DDCD', borderRadius: 4, padding: '2px 4px', color: '#736F6D', background: '#fff' }}
                                          >
                                            <option value="cover">Cover</option>
                                            <option value="contain">Contain</option>
                                            <option value="100% 100%">Stretch</option>
                                          </select>
                                          <button onClick={() => updateBlock(block.id, { blockFormat: { ...fmt, bgImage: undefined } })} className="cf-format-clear-btn" title="Remove image">✕</button>
                                        </>
                                      ) : (
                                        <label className="cf-format-img-upload-btn">
                                          ＋ Upload
                                          <input
                                            type="file" accept="image/*" style={{ display: 'none' }}
                                            onChange={(e) => {
                                              const file = e.target.files?.[0];
                                              if (!file) return;
                                              const reader = new FileReader();
                                              reader.onloadend = () => updateBlock(block.id, { blockFormat: { ...fmt, bgImage: reader.result, bgColor: 'none' } });
                                              reader.readAsDataURL(file);
                                              e.target.value = null;
                                            }}
                                          />
                                        </label>
                                      )}
                                    </div>
                                  </div>
                                </div>

                                {/* Padding */}
                                <div className="cf-format-row">
                                  <label className="cf-format-label">Padding</label>
                                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                                    <div className="cf-format-num-wrap">
                                      <label style={{ fontSize: '0.6rem', color: '#aaa' }}>V</label>
                                      <input
                                        type="number" min="0" max="120"
                                        value={fmt.paddingV !== undefined ? fmt.paddingV : 10}
                                        onChange={(e) => updateBlock(block.id, { blockFormat: { ...fmt, paddingV: parseInt(e.target.value) || 0 } })}
                                        className="cf-format-num"
                                      />
                                    </div>
                                    <div className="cf-format-num-wrap">
                                      <label style={{ fontSize: '0.6rem', color: '#aaa' }}>H</label>
                                      <input
                                        type="number" min="0" max="120"
                                        value={fmt.paddingH !== undefined ? fmt.paddingH : 12}
                                        onChange={(e) => updateBlock(block.id, { blockFormat: { ...fmt, paddingH: parseInt(e.target.value) || 0 } })}
                                        className="cf-format-num"
                                      />
                                    </div>
                                    <span style={{ fontSize: '0.65rem', color: '#aaa' }}>px</span>
                                  </div>
                                </div>

                                {/* Border Radius */}
                                <div className="cf-format-row">
                                  <label className="cf-format-label">Rounding</label>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                    <input
                                      type="range" min="0" max="32" step="1"
                                      value={fmt.borderRadius !== undefined ? fmt.borderRadius : 0}
                                      onChange={(e) => updateBlock(block.id, { blockFormat: { ...fmt, borderRadius: parseInt(e.target.value) } })}
                                      className="cf-format-range"
                                    />
                                    <span className="cf-format-range-val">{fmt.borderRadius ?? 0}px</span>
                                  </div>
                                </div>

                                {/* Border */}
                                <div className="cf-format-row">
                                  <label className="cf-format-label">Border</label>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                    <input
                                      type="color"
                                      value={fmt.borderColor || '#E8DDCD'}
                                      onChange={(e) => updateBlock(block.id, { blockFormat: { ...fmt, borderColor: e.target.value, borderWidth: fmt.borderWidth || 1 } })}
                                      className="cf-format-color-input"
                                      title="Border colour"
                                    />
                                    <input
                                      type="number" min="0" max="8" step="1"
                                      value={fmt.borderWidth || 0}
                                      onChange={(e) => updateBlock(block.id, { blockFormat: { ...fmt, borderWidth: parseInt(e.target.value) || 0 } })}
                                      className="cf-format-num"
                                      title="Border width (px)"
                                    />
                                    <span style={{ fontSize: '0.65rem', color: '#aaa' }}>px</span>
                                  </div>
                                </div>

                                {/* Min Height (Block Length) */}
                                <div className="cf-format-row">
                                  <label className="cf-format-label">Min Height</label>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                    <input
                                      type="range" min="0" max="600" step="10"
                                      value={fmt.minHeight || 0}
                                      onChange={(e) => updateBlock(block.id, { blockFormat: { ...fmt, minHeight: parseInt(e.target.value) } })}
                                      className="cf-format-range"
                                      title="Minimum block height"
                                    />
                                    <span className="cf-format-range-val">{fmt.minHeight ? `${fmt.minHeight}px` : 'auto'}</span>
                                    {fmt.minHeight > 0 && (
                                      <button onClick={() => updateBlock(block.id, { blockFormat: { ...fmt, minHeight: 0 } })} className="cf-format-clear-btn" title="Reset height">✕</button>
                                    )}
                                  </div>
                                </div>

                                {/* Reset button */}
                                <button
                                  onClick={() => updateBlock(block.id, { blockFormat: {} })}
                                  className="cf-format-reset-btn"
                                >Reset formatting</button>
                              </div>
                            )}
                          </div>
                          <button className="cf-block-duplicate" onClick={() => duplicateBlock(block.id)} title="Duplicate Block">
                            <Copy style={{ width: 12, height: 12 }} />
                          </button>
                          <button className="cf-block-delete" onClick={() => deleteBlock(block.id)} title="Delete Block">
                            <Trash2 style={{ width: 12, height: 12 }} />
                          </button>
                        </div>
                        <div style={blockAlignStyle}>
                          {renderBlock(block)}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* AI Generate Modal */}
      {showAIModal && (
        <div className="cf-modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) closeAIModal(); }}>
          <div className="cf-modal">
            <div className="cf-modal-header">
              <div className="cf-modal-header-top">
                <div className="cf-modal-title-row">
                  <div className="cf-modal-icon">
                    <Sparkles style={{ width: 16, height: 16 }} />
                  </div>
                  <div>
                    <div className="cf-modal-title">AI Content Generator</div>
                    <div className="cf-modal-subtitle">Describe what you need — AI will write it for you</div>
                  </div>
                </div>
                <button className="cf-modal-close" onClick={closeAIModal}>✕</button>
              </div>
            </div>

            <div className="cf-modal-body">
              <span className="cf-modal-field-label">Block Type</span>
              <div className="cf-modal-type-row">
                {['Paragraph', 'Heading', 'Summary', 'Quiz'].map(t => (
                  <button
                    key={t}
                    className={`cf-modal-type-btn${aiBlockType === t ? ' active' : ''}`}
                    onClick={() => setAiBlockType(t)}
                  >{t}</button>
                ))}
              </div>

              <span className="cf-modal-field-label">Your Prompt</span>
              <textarea
                className="cf-modal-textarea"
                placeholder="e.g. Write a paragraph explaining the importance of spaced repetition in learning..."
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) generateAIBlock(); }}
                autoFocus
              />
              <div className="cf-modal-char-count">{aiPrompt.length} chars · ⌘ Enter to generate</div>

              <div className="cf-modal-chips">
                {SUGGESTED_PROMPTS.map(s => (
                  <button key={s} className="cf-modal-chip" onClick={() => setAiPrompt(s)}>{s}</button>
                ))}
              </div>
            </div>

            <div className="cf-modal-footer">
              <button className="cf-modal-cancel" onClick={closeAIModal}>Cancel</button>
              <button
                className="cf-modal-generate"
                onClick={generateAIBlock}
                disabled={!aiPrompt.trim()}
              >
                <Sparkles style={{ width: 13, height: 13 }} />
                Generate Block
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SCORM Runtime Preview Modal */}
      {isPreviewOpen && previewHtml && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
          <div style={{ width: '100%', maxWidth: '1100px', height: '90vh', display: 'flex', flexDirection: 'column', borderRadius: 12, overflow: 'hidden', boxShadow: '0 32px 80px rgba(0,0,0,0.7)', border: '1px solid #333' }}>
            <div style={{ background: '#0f0f0f', borderBottom: '1px solid #2a2a2a', padding: '0 1.25rem', height: 48, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span style={{ color: '#6b7280', fontSize: 12, fontFamily: 'Roboto, sans-serif', letterSpacing: '0.05em' }}>
                  SCORM Preview — {courseTitle}
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <button
                  onClick={handlePreviewRestart}
                  style={{ background: 'transparent', border: '1px solid #3f3f46', color: '#a1a1aa', padding: '4px 14px', borderRadius: 6, cursor: 'pointer', fontSize: 12, fontFamily: 'Roboto, sans-serif', display: 'flex', alignItems: 'center', gap: 6 }}
                >
                  <RotateCcw style={{ width: 12, height: 12 }} /> Restart
                </button>
                <button
                  onClick={() => { setIsPreviewOpen(false); setPreviewHtml(null); }}
                  style={{ background: 'transparent', border: '1px solid #3f3f46', color: '#a1a1aa', padding: '4px 14px', borderRadius: 6, cursor: 'pointer', fontSize: 12, fontFamily: 'Roboto, sans-serif', display: 'flex', alignItems: 'center', gap: 6 }}
                >
                  <X style={{ width: 12, height: 12 }} /> Close
                </button>
              </div>
            </div>
            <iframe
              ref={previewFrameRef}
              srcDoc={previewHtml || ''}
              title="SCORM Preview"
              style={{ flex: 1, border: 'none', background: '#18181b', display: 'block', width: '100%' }}
              sandbox="allow-scripts allow-forms allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox"
            />
          </div>
        </div>
      )}

      {/* Save Toast */}
      {saveToast && (
        <div className={`cf-save-toast${saveToast === 'hiding' ? ' hiding' : ''}`}>
          <CheckCircle style={{ width: 15, height: 15 }} />
          Draft saved to browser
        </div>
      )}

      {/* AI Course Generator Modal */}
      <AICourseGeneratorModal
        isOpen={isAIGeneratorOpen}
        onClose={() => setIsAIGeneratorOpen(false)}
        onGenerate={handleGenerateCourse}
      />
    </>
  );
}

function RoutedApp() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/*" element={<ProtectedRoute><App /></ProtectedRoute>} />
    </Routes>
  );
}

export default RoutedApp;
