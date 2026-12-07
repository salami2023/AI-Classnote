import React, { useState, useRef, useEffect } from 'react';
import {
  Upload,
  Sparkles,
  Printer,
  FileDown,
  Layers,
  HelpCircle,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  PlusCircle,
  RefreshCw,
  Image as ImageIcon,
  Trash2,
  BookOpen,
  ArrowRight,
  Calculator,
  Edit3,
} from 'lucide-react';
import {
  QRWorksheet,
  QRQuestion,
  QRSampleExample,
  PrintSettings,
  AcademicLevel,
  ExamPaper,
  QRPatternType,
} from '../types';
import { QRPatternDiagram } from './QRPatternDiagram';
import { QR_PRESET_TEMPLATES, QRPresetTemplate } from '../utils/sampleData';
import { exportQRWorksheetToWord } from '../utils/docxExport';
import { triggerPrint } from '../utils/printExport';

interface QuantitativeReasoningSectionProps {
  worksheet: QRWorksheet;
  onUpdateWorksheet: (updated: QRWorksheet) => void;
  printSettings: PrintSettings;
  academicLevel: AcademicLevel;
  subLevel: string;
  onInsertIntoExam?: (qrQuestions: QRQuestion[], worksheet: QRWorksheet) => void;
  onAcademicLevelChange?: (level: AcademicLevel) => void;
  onSubLevelChange?: (subLevel: string) => void;
}

const QR_SUB_LEVEL_OPTIONS: Record<AcademicLevel, { value: string; label: string }[]> = {
  primary: [
    { value: 'Basic 1', label: 'Primary 1 (Basic 1)' },
    { value: 'Basic 2', label: 'Primary 2 (Basic 2)' },
    { value: 'Basic 3', label: 'Primary 3 (Basic 3)' },
    { value: 'Basic 4', label: 'Primary 4 (Basic 4)' },
    { value: 'Basic 5', label: 'Primary 5 (Basic 5)' },
    { value: 'Basic 6', label: 'Primary 6 (Basic 6)' },
  ],
  secondary: [
    { value: 'JSS 1', label: 'JSS 1 (Basic 7)' },
    { value: 'JSS 2', label: 'JSS 2 (Basic 8)' },
    { value: 'JSS 3', label: 'JSS 3 (Basic 9)' },
    { value: 'SS 1', label: 'SS 1 (Senior Secondary 1)' },
    { value: 'SS 2', label: 'SS 2 (Senior Secondary 2)' },
    { value: 'SS 3', label: 'SS 3 (Senior Secondary 3)' },
  ],
  nursery: [
    { value: 'Reception', label: 'Reception' },
    { value: 'KG 1', label: 'KG 1 (Kindergarten 1)' },
    { value: 'KG 2', label: 'KG 2 (Kindergarten 2)' },
    { value: 'Nursery 1', label: 'Nursery 1' },
    { value: 'Nursery 2', label: 'Nursery 2' },
  ],
};

export const QuantitativeReasoningSection: React.FC<QuantitativeReasoningSectionProps> = ({
  worksheet,
  onUpdateWorksheet,
  printSettings,
  academicLevel,
  subLevel,
  onInsertIntoExam,
  onAcademicLevelChange,
  onSubLevelChange,
}) => {
  // Class & Academic Level selection state
  const [currentLevel, setCurrentLevel] = useState<AcademicLevel>(
    worksheet.academicLevel || academicLevel || 'primary'
  );
  const [currentSubLevel, setCurrentSubLevel] = useState<string>(
    worksheet.subLevel || subLevel || 'Basic 4'
  );

  // Input & Upload state
  const [uploadedImageBase64, setUploadedImageBase64] = useState<string | null>(
    worksheet.referenceImageUrl || null
  );
  const [uploadedImageName, setUploadedImageName] = useState<string>('');
  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    worksheet.patternType || 'triangle_vertex_center'
  );
  const [questionCount, setQuestionCount] = useState<number>(6);
  const [difficulty, setDifficulty] = useState<'easy' | 'standard' | 'challenging'>(
    worksheet.difficulty || 'standard'
  );
  const [customDirectives, setCustomDirectives] = useState<string>('');

  // UI state
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isExportingWord, setIsExportingWord] = useState<boolean>(false);
  const [generationStep, setGenerationStep] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showMarkingScheme, setShowMarkingScheme] = useState<boolean>(false);
  const [selectedUserAnswers, setSelectedUserAnswers] = useState<Record<number, string>>({});
  const [previewImageModal, setPreviewImageModal] = useState<boolean>(false);
  const [editingQuestion, setEditingQuestion] = useState<QRQuestion | null>(null);
  const [editingSampleIndex, setEditingSampleIndex] = useState<number | null>(null);
  const [editingSampleData, setEditingSampleData] = useState<QRSampleExample | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Keep internal level state in sync with worksheet or props
  useEffect(() => {
    if (worksheet.academicLevel && worksheet.academicLevel !== currentLevel) {
      setCurrentLevel(worksheet.academicLevel);
    }
    if (worksheet.subLevel && worksheet.subLevel !== currentSubLevel) {
      setCurrentSubLevel(worksheet.subLevel);
    }
  }, [worksheet.academicLevel, worksheet.subLevel]);

  // Handle changing education stage / level
  const handleLevelChange = (newLevel: AcademicLevel) => {
    const defaultSub = QR_SUB_LEVEL_OPTIONS[newLevel]?.[0]?.value || 'Basic 1';
    setCurrentLevel(newLevel);
    setCurrentSubLevel(defaultSub);
    if (onAcademicLevelChange) onAcademicLevelChange(newLevel);
    if (onSubLevelChange) onSubLevelChange(defaultSub);

    onUpdateWorksheet({
      ...worksheet,
      academicLevel: newLevel,
      subLevel: defaultSub,
    });
    setSuccessMessage(`Changed level to ${newLevel.toUpperCase()} (${defaultSub})`);
  };

  // Handle changing specific class / grade
  const handleSubLevelChange = (newSub: string) => {
    setCurrentSubLevel(newSub);
    if (onSubLevelChange) onSubLevelChange(newSub);

    onUpdateWorksheet({
      ...worksheet,
      subLevel: newSub,
    });
    setSuccessMessage(`Worksheet class updated to "${newSub}"`);
  };

  // Quick header class switcher (infers level from subLevel)
  const handleQuickHeaderClassChange = (newSub: string) => {
    let inferredLevel: AcademicLevel = currentLevel;
    if (newSub.startsWith('Basic') || newSub.startsWith('Primary')) {
      inferredLevel = 'primary';
    } else if (newSub.startsWith('JSS') || newSub.startsWith('SS')) {
      inferredLevel = 'secondary';
    } else if (newSub.startsWith('KG') || newSub.startsWith('Nursery') || newSub.startsWith('Reception')) {
      inferredLevel = 'nursery';
    }

    setCurrentLevel(inferredLevel);
    setCurrentSubLevel(newSub);
    if (onAcademicLevelChange) onAcademicLevelChange(inferredLevel);
    if (onSubLevelChange) onSubLevelChange(newSub);

    onUpdateWorksheet({
      ...worksheet,
      academicLevel: inferredLevel,
      subLevel: newSub,
    });
    setSuccessMessage(`Assessment sheet class updated to ${newSub}`);
  };

  // Export to Word with loading indicator and error handling
  const handleExportToWord = async (includeSolutions: boolean = false) => {
    setIsExportingWord(true);
    setErrorMessage(null);
    try {
      await exportQRWorksheetToWord(worksheet, printSettings, includeSolutions);
      setSuccessMessage(
        `Word (.docx) ${includeSolutions ? 'Teacher Solution Key' : 'Student Worksheet'} downloaded successfully!`
      );
    } catch (err: any) {
      console.error('Word export error:', err);
      setErrorMessage(
        err?.message || 'Failed to download Word document. Please try again or use the Print button.'
      );
    } finally {
      setIsExportingWord(false);
    }
  };

  // Handle file upload
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrorMessage('Please upload a valid image file (PNG, JPG, or WEBP).');
      return;
    }

    setUploadedImageName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setUploadedImageBase64(result);
      setSuccessMessage(`Image "${file.name}" loaded! Click "Generate Questions" to analyze.`);
      setErrorMessage(null);
    };
    reader.onerror = () => {
      setErrorMessage('Failed to read image file.');
    };
    reader.readAsDataURL(file);
  };

  // Handle Drag & Drop
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      setUploadedImageName(file.name);
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        setUploadedImageBase64(result);
        setSuccessMessage(`Picture sample "${file.name}" loaded!`);
        setErrorMessage(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  // Handle selecting a preset template
  const handleSelectPreset = (preset: QRPresetTemplate) => {
    setSelectedPresetId(preset.id);
    setUploadedImageBase64(null);
    setUploadedImageName('');
    setSuccessMessage(`Selected template: ${preset.name}`);
  };

  // Trigger Generation
  const handleGenerate = async () => {
    setIsGenerating(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      setGenerationStep(
        uploadedImageBase64
          ? 'Scanning image sample and deducing mathematical formula...'
          : 'Analyzing pattern logic and formulating test questions...'
      );

      const res = await fetch('/api/generate-quantitative-reasoning', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          image: uploadedImageBase64 || undefined,
          samplePatternType: selectedPresetId,
          numQuestions: questionCount,
          academicLevel: currentLevel,
          subLevel: currentSubLevel,
          schoolName: printSettings.schoolName || 'BEACON HILL SCHOOLS',
          difficulty,
          customDirectives,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.details || errorData.error || 'Failed to generate questions.');
      }

      const generatedData: QRWorksheet = await res.json();

      // Ensure referenceImageUrl is retained if user uploaded an image
      if (uploadedImageBase64 && !generatedData.referenceImageUrl) {
        generatedData.referenceImageUrl = uploadedImageBase64;
      }

      onUpdateWorksheet(generatedData);
      setSuccessMessage(
        `Generated ${generatedData.questions?.length || 0} questions matching the "${generatedData.patternName}" pattern!`
      );
      setSelectedUserAnswers({});
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'Generation failed. Please try again.');
    } finally {
      setIsGenerating(false);
      setGenerationStep('');
    }
  };

  // Handle selecting an option for interactive practice
  const handleOptionSelect = (qNum: number, opt: string) => {
    setSelectedUserAnswers((prev) => ({
      ...prev,
      [qNum]: opt,
    }));
  };

  // Insert QR questions into the main exam
  const handleInsertIntoExam = () => {
    if (onInsertIntoExam && worksheet.questions.length > 0) {
      onInsertIntoExam(worksheet.questions, worksheet);
      setSuccessMessage('Successfully inserted Quantitative Reasoning questions into the main Exam Paper!');
    }
  };

  // Save an edited question with strict single '?' guarantee
  const handleSaveEditedQuestion = (updatedQ: QRQuestion) => {
    const cleanNodes: Record<string, number | string> = {};
    for (const [k, v] of Object.entries(updatedQ.nodes)) {
      if (k.toLowerCase().replace(/[_\-\s]/g, '') === updatedQ.missingKey.toLowerCase().replace(/[_\-\s]/g, '')) {
        cleanNodes[k] = '?';
      } else {
        const num = parseFloat(String(v));
        cleanNodes[k] = !isNaN(num) && v !== '?' ? num : 10;
      }
    }

    const updatedQuestions = worksheet.questions.map((q) =>
      q.questionNumber === updatedQ.questionNumber ? { ...updatedQ, nodes: cleanNodes } : q
    );

    onUpdateWorksheet({
      ...worksheet,
      questions: updatedQuestions,
    });
    setEditingQuestion(null);
    setSuccessMessage(`Question ${updatedQ.questionNumber} updated successfully!`);
  };

  // Start editing a solved sample example
  const handleStartEditSample = (index: number) => {
    const sample = worksheet.samples[index];
    if (!sample) return;
    setEditingSampleIndex(index);
    setEditingSampleData({
      ...sample,
      nodes: { ...sample.nodes },
    });
  };

  // Save changes to a solved sample example
  const handleSaveEditedSample = () => {
    if (editingSampleIndex === null || !editingSampleData) return;
    const cleanNodes: Record<string, number | string> = {};
    for (const [k, v] of Object.entries(editingSampleData.nodes)) {
      const num = parseFloat(String(v));
      cleanNodes[k] = !isNaN(num) && v !== '?' ? num : 10;
    }

    const updatedSamples = [...worksheet.samples];
    updatedSamples[editingSampleIndex] = {
      ...editingSampleData,
      nodes: cleanNodes,
    };

    onUpdateWorksheet({
      ...worksheet,
      samples: updatedSamples,
    });
    setEditingSampleIndex(null);
    setEditingSampleData(null);
    setSuccessMessage(`Sample "${editingSampleData.title}" updated successfully!`);
  };

  // Add another solved sample example
  const handleAddSample = () => {
    const nextIdx = worksheet.samples.length;
    const letter = String.fromCharCode(65 + nextIdx);
    const baseNodes = worksheet.samples[0]?.nodes || { top: 4, bottom_left: 6, bottom_right: 8, center: 48 };
    const newSample: QRSampleExample = {
      title: `Sample ${letter}`,
      description: '',
      nodes: { ...baseNodes },
      explanation: 'Study the arithmetic operation carefully.',
    };
    onUpdateWorksheet({
      ...worksheet,
      samples: [...worksheet.samples, newSample],
    });
    setSuccessMessage(`Added Sample ${letter}! Click "Edit" to adjust numbers.`);
  };

  // Remove a solved sample example (min 1 sample)
  const handleDeleteSample = (index: number) => {
    if (worksheet.samples.length <= 1) return;
    const updated = worksheet.samples.filter((_, i) => i !== index);
    onUpdateWorksheet({
      ...worksheet,
      samples: updated,
    });
    setSuccessMessage('Sample removed.');
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Top Banner & Introduction */}
      <div className="no-print bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-8 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-200 border border-blue-400/30 mb-3">
            <Sparkles className="w-3.5 h-3.5 text-blue-300" />
            <span>AI Pattern Vision & Exam Generator</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Quantitative Reasoning Questions Generator
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-300 leading-relaxed">
            Upload picture samples of Quantitative Reasoning textbook exercises or select a classic pattern template.
            The AI analyzes the geometry, extracts the solved samples, deduces the exact arithmetic rule, and generates
            printable exam questions with the <strong>exact visual pattern</strong> rendered for every question.
          </p>
        </div>
      </div>

      {/* Notifications */}
      {errorMessage && (
        <div className="no-print p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-start space-x-3">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div className="flex-1 font-medium">{errorMessage}</div>
          <button onClick={() => setErrorMessage(null)} className="text-red-500 hover:text-red-700 text-xs font-bold">
            Dismiss
          </button>
        </div>
      )}

      {successMessage && (
        <div className="no-print p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="flex-1 font-medium">{successMessage}</span>
          <button onClick={() => setSuccessMessage(null)} className="text-emerald-600 hover:text-emerald-800 text-xs font-bold">
            ✕
          </button>
        </div>
      )}

      {/* Configuration & Upload Grid */}
      <div className="no-print grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Sample Upload & Pattern Selector */}
        <div className="lg:col-span-6 space-y-6">
          {/* Uploader Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-blue-50 text-blue-700 rounded-xl">
                  <Upload className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Upload Picture Sample</h3>
                  <p className="text-xs text-slate-500">
                    Snap a photo or upload a scan of any Quantitative Reasoning question
                  </p>
                </div>
              </div>
              {uploadedImageBase64 && (
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                  Image Attached
                </span>
              )}
            </div>

            {/* Dropzone */}
            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
                uploadedImageBase64
                  ? 'border-blue-400 bg-blue-50/30'
                  : 'border-slate-300 hover:border-blue-500 hover:bg-slate-50'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />

              {uploadedImageBase64 ? (
                <div className="space-y-3">
                  <div className="relative inline-block group">
                    <img
                      src={uploadedImageBase64}
                      alt="Uploaded pattern sample"
                      className="max-h-48 max-w-full rounded-xl object-contain border border-slate-200 shadow-sm mx-auto"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPreviewImageModal(true);
                      }}
                      className="absolute bottom-2 right-2 p-1.5 bg-slate-900/80 text-white rounded-lg text-xs opacity-90 hover:opacity-100 flex items-center space-x-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View</span>
                    </button>
                  </div>
                  <p className="text-xs font-semibold text-slate-700">
                    {uploadedImageName || 'Sample Image Attached'}
                  </p>
                  <div className="flex items-center justify-center space-x-3 text-xs">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        fileInputRef.current?.click();
                      }}
                      className="text-blue-600 hover:text-blue-800 font-semibold"
                    >
                      Replace Image
                    </button>
                    <span className="text-slate-300">|</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setUploadedImageBase64(null);
                        setUploadedImageName('');
                      }}
                      className="text-red-500 hover:text-red-700 font-semibold flex items-center space-x-1"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2 py-4">
                  <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
                    <ImageIcon className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-semibold text-slate-800">
                    Click to browse or drag & drop textbook picture
                  </p>
                  <p className="text-xs text-slate-500">
                    Supports JPG, PNG, WEBP, or phone camera snapshots
                  </p>
                </div>
              )}
            </div>

            {/* Quick-Load Preset Templates */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Or Pick a Standard Textbook Pattern:
                </span>
                <span className="text-[11px] text-slate-400">Click to load</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {QR_PRESET_TEMPLATES.map((tmpl) => (
                  <button
                    key={tmpl.id}
                    type="button"
                    onClick={() => handleSelectPreset(tmpl)}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      selectedPresetId === tmpl.id && !uploadedImageBase64
                        ? 'border-blue-600 bg-blue-50 text-blue-900 shadow-xs ring-1 ring-blue-600'
                        : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-xs font-bold truncate">{tmpl.name}</div>
                    <div className="text-[10px] text-slate-500 truncate mt-0.5">{tmpl.badge}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Exam Configuration & Generate Button */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
            <h3 className="font-bold text-slate-900 text-base flex items-center space-x-2">
              <Calculator className="w-5 h-5 text-indigo-600" />
              <span>Exam Generation Controls</span>
            </h3>

            {/* Target Class and Academic Level Selectors */}
            <div className="space-y-3 p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Target Class & Grade Level
                </label>
                <span className="text-[11px] font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-full">
                  {currentLevel.toUpperCase()} • {currentSubLevel}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Education Stage
                  </label>
                  <select
                    id="qr-level-select"
                    value={currentLevel}
                    onChange={(e) => handleLevelChange(e.target.value as AcademicLevel)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="primary">Primary (Basic 1 - 6)</option>
                    <option value="secondary">Secondary (JSS 1 - SS 3)</option>
                    <option value="nursery">Early Years / Nursery / KG</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Specific Class
                  </label>
                  <select
                    id="qr-class-select"
                    value={currentSubLevel}
                    onChange={(e) => handleSubLevelChange(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {QR_SUB_LEVEL_OPTIONS[currentLevel]?.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                    {!QR_SUB_LEVEL_OPTIONS[currentLevel]?.some((o) => o.value === currentSubLevel) && (
                      <option value={currentSubLevel}>{currentSubLevel} (Custom)</option>
                    )}
                  </select>
                </div>
              </div>
            </div>

            {/* Difficulty Level */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                Difficulty Level
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as any)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="easy">Easy (Foundational)</option>
                <option value="standard">Standard (Term Exam)</option>
                <option value="challenging">Challenging (Olympiad / Entrance)</option>
              </select>
            </div>

            {/* Question Count Pills */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-2">
                Number of Questions to Generate
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[5, 6, 8, 10].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setQuestionCount(num)}
                    className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                      questionCount === num
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {num} Questions
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Directives */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                Custom Directives (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Focus on multiplication, vary the missing corner, include large 2-digit numbers"
                value={customDirectives}
                onChange={(e) => setCustomDirectives(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Generate Action Button */}
            <button
              id="generate-qr-btn"
              type="button"
              disabled={isGenerating}
              onClick={handleGenerate}
              className={`w-full py-4 px-6 rounded-2xl text-white font-bold text-sm shadow-md transition-all flex items-center justify-center space-x-2.5 ${
                isGenerating
                  ? 'bg-slate-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-blue-700 via-indigo-600 to-indigo-700 hover:from-blue-800 hover:to-indigo-800 hover:shadow-lg active:scale-[0.99]'
              }`}
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  <span>{generationStep || 'Generating Questions with AI Vision...'}</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 text-amber-300" />
                  <span>
                    {uploadedImageBase64
                      ? 'Analyze Uploaded Picture & Generate Questions'
                      : 'Generate Questions with Pattern Analysis'}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Output & Printable Exam Paper View */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-lg p-6 sm:p-10 space-y-8 print:p-0 print:border-none print:shadow-none">
        {/* Printable Header Bar with Actions */}
        <div className="no-print flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <span className="text-xs font-bold text-indigo-700 tracking-wider uppercase">
              Official Assessment Sheet
            </span>
            <h2 className="text-xl font-extrabold text-slate-900 mt-0.5">
              {worksheet.patternName || 'Quantitative Reasoning Exam'}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowMarkingScheme(!showMarkingScheme)}
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors"
            >
              {showMarkingScheme ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{showMarkingScheme ? 'Hide Marking Scheme' : 'Show Answer Key & Solutions'}</span>
            </button>

            {onInsertIntoExam && (
              <button
                id="insert-into-exam-btn"
                onClick={handleInsertIntoExam}
                title="Insert questions directly into the main examination paper"
                className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-indigo-50 border border-indigo-200 text-indigo-700 hover:bg-indigo-100 transition-colors"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Insert into Main Exam</span>
              </button>
            )}

            {/* Word Export Buttons: Student Worksheet + Teacher Solutions */}
            <div className="inline-flex rounded-xl shadow-xs">
              <button
                id="export-qr-word-btn"
                type="button"
                disabled={isExportingWord}
                onClick={() => handleExportToWord(false)}
                title="Download editable Word document (.docx)"
                className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-l-xl text-xs font-bold bg-blue-50 border border-blue-200 text-blue-700 hover:bg-blue-100 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isExportingWord ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-600" />
                ) : (
                  <FileDown className="w-3.5 h-3.5 text-blue-600" />
                )}
                <span>{isExportingWord ? 'Exporting...' : 'Word (.docx)'}</span>
              </button>
              <button
                type="button"
                disabled={isExportingWord}
                onClick={() => handleExportToWord(true)}
                title="Download Teacher Marking Key with full answers in Word format"
                className="inline-flex items-center px-2 py-2 rounded-r-xl text-[11px] font-bold bg-blue-100/70 border-t border-r border-b border-blue-200 text-blue-800 hover:bg-blue-200 transition-colors disabled:opacity-60"
              >
                + Solutions
              </button>
            </div>

            <button
              id="print-qr-btn"
              onClick={triggerPrint}
              className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white shadow-xs transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Worksheet</span>
            </button>
          </div>
        </div>

        {/* Official School Header & Pupil Name Line */}
        <div className="text-center space-y-2 border-b-2 border-slate-800 pb-5">
          {/* School Crest */}
          <div className="flex justify-center mb-1">
            <img
              src={printSettings.schoolLogoUrl || worksheet.schoolLogoUrl}
              alt="School Crest"
              className="w-16 h-16 sm:w-20 sm:h-20 object-contain drop-shadow-xs"
            />
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-blue-950 uppercase tracking-tight">
            {printSettings.schoolName || worksheet.schoolName || 'BEACON HILL SCHOOLS'}
          </h2>
          <div className="text-xs sm:text-sm font-extrabold text-slate-800 uppercase tracking-wider">
            {worksheet.title || 'QUANTITATIVE REASONING ASSESSMENT'}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-slate-600 font-medium">
            <span>{printSettings.termOrSemester || 'First Term'}</span>
            <span>•</span>
            <span>{printSettings.academicYear || '2025/2026 Academic Session'}</span>
            <span>•</span>
            {/* Printable static label */}
            <span className="print:inline-block hidden font-bold text-slate-800">
              CLASS: {worksheet.academicLevel.toUpperCase()} ({worksheet.subLevel || 'Basic 4'})
            </span>
            {/* Interactive Header Class Switcher */}
            <div className="no-print inline-flex items-center space-x-1 bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 rounded-lg text-indigo-950 font-bold text-xs shadow-2xs">
              <span className="text-indigo-700 text-[11px] uppercase tracking-wide">CLASS:</span>
              <select
                id="header-class-select"
                value={worksheet.subLevel || currentSubLevel}
                onChange={(e) => handleQuickHeaderClassChange(e.target.value)}
                title="Click to change class directly on worksheet"
                className="bg-transparent font-extrabold text-indigo-900 border-b border-indigo-400 focus:outline-none cursor-pointer py-0.5"
              >
                <optgroup label="Primary School">
                  <option value="Basic 1">Basic 1 (Primary 1)</option>
                  <option value="Basic 2">Basic 2 (Primary 2)</option>
                  <option value="Basic 3">Basic 3 (Primary 3)</option>
                  <option value="Basic 4">Basic 4 (Primary 4)</option>
                  <option value="Basic 5">Basic 5 (Primary 5)</option>
                  <option value="Basic 6">Basic 6 (Primary 6)</option>
                </optgroup>
                <optgroup label="Junior Secondary">
                  <option value="JSS 1">JSS 1 (Basic 7)</option>
                  <option value="JSS 2">JSS 2 (Basic 8)</option>
                  <option value="JSS 3">JSS 3 (Basic 9)</option>
                </optgroup>
                <optgroup label="Senior Secondary">
                  <option value="SS 1">SS 1</option>
                  <option value="SS 2">SS 2</option>
                  <option value="SS 3">SS 3</option>
                </optgroup>
                <optgroup label="Nursery / Early Years">
                  <option value="KG 1">KG 1</option>
                  <option value="KG 2">KG 2</option>
                  <option value="Nursery 1">Nursery 1</option>
                  <option value="Nursery 2">Nursery 2</option>
                  <option value="Reception">Reception</option>
                </optgroup>
              </select>
            </div>
          </div>

          {/* Pupil Info Table */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 text-xs text-slate-700 font-semibold border-t border-slate-200 mt-3">
            <div className="text-left border-b border-slate-400 pb-1">
              PUPIL NAME: ________________________________________________
            </div>
            <div className="text-right border-b border-slate-400 pb-1 flex justify-between sm:justify-end sm:space-x-8">
              <span>DATE: ______________</span>
              <span className="font-bold text-slate-900">
                SCORE: [ &nbsp; &nbsp; &nbsp; / {worksheet.questions.length} ]
              </span>
            </div>
          </div>
        </div>

        {/* General Instructions */}
        {worksheet.instructions && worksheet.instructions.length > 0 && (
          <div className="bg-slate-50/80 rounded-2xl p-4 border border-slate-200 text-xs text-slate-700 space-y-1">
            <strong className="block text-indigo-900 font-bold uppercase tracking-wider">
              General Instructions:
            </strong>
            <ul className="list-disc list-inside space-y-1 pl-1 text-slate-600">
              {worksheet.instructions.map((inst, idx) => (
                <li key={idx}>{inst}</li>
              ))}
            </ul>
          </div>
        )}

        {/* SAMPLES SECTION: "STUDY THE SAMPLES CAREFULLY" */}
        <div className="bg-sky-50/60 rounded-3xl p-6 border-2 border-sky-200 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-200/80 pb-3">
            <div className="flex items-center space-x-2">
              <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-sky-600 text-white tracking-wide">
                SAMPLE EXAMPLES
              </span>
              <h3 className="font-extrabold text-sky-950 text-sm sm:text-base">
                STUDY THE SAMPLES CAREFULLY BEFORE ATTEMPTING QUESTIONS:
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="text-xs font-semibold text-sky-800 bg-sky-100/80 px-2.5 py-1 rounded-lg">
                Rule: <strong>{worksheet.patternFormulaRule}</strong>
              </div>
              <div className="no-print flex items-center space-x-2">
                <button
                  type="button"
                  onClick={handleAddSample}
                  className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs font-bold text-sky-700 bg-white hover:bg-sky-50 border border-sky-200 shadow-xs transition-colors"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Add Sample</span>
                </button>
                {worksheet.referenceImageUrl && (
                  <button
                    type="button"
                    onClick={() => setPreviewImageModal(true)}
                    className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View Attachment</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Solved Sample Diagrams Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {worksheet.samples.map((sample, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl p-4 border border-sky-200 shadow-xs flex flex-col items-center text-center space-y-3 relative group"
              >
                <div className="w-full flex items-center justify-between">
                  <div className="text-xs font-bold text-sky-900 bg-sky-50 px-3 py-0.5 rounded-full border border-sky-200">
                    {sample.title}
                  </div>
                  <div className="no-print flex items-center space-x-1">
                    <button
                      type="button"
                      onClick={() => handleStartEditSample(idx)}
                      title="Edit sample numbers to match attachment"
                      className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-lg text-[11px] font-bold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 transition-colors"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                    {worksheet.samples.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleDeleteSample(idx)}
                        title="Remove sample"
                        className="p-1 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
                <QRPatternDiagram
                  patternType={worksheet.patternType}
                  nodes={sample.nodes}
                  customSvg={sample.svgMarkup}
                  width={180}
                  height={160}
                />
                <div className="text-xs text-slate-600 font-medium leading-relaxed bg-slate-50 p-2 rounded-xl w-full border border-slate-100">
                  {sample.explanation}
                </div>
              </div>
            ))}
          </div>

          {/* Reference Image Comparison (if teacher uploaded one) */}
          {worksheet.referenceImageUrl && (
            <div className="no-print mt-4 p-3 bg-white rounded-2xl border border-sky-200 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <img
                  src={worksheet.referenceImageUrl}
                  alt="Reference Textbook Attachment"
                  className="w-14 h-14 object-cover rounded-xl border border-slate-200"
                />
                <div>
                  <span className="text-xs font-bold text-slate-800 block">
                    Source Attachment Matched
                  </span>
                  <span className="text-[11px] text-slate-500">
                    The AI generated questions replicating the exact visual structure from your uploaded image.
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewImageModal(true)}
                className="text-xs font-semibold text-blue-600 hover:text-blue-800 px-3 py-1.5 rounded-lg border border-blue-200 hover:bg-blue-50"
              >
                Compare Side-by-Side
              </button>
            </div>
          )}
        </div>

        {/* Divider banner */}
        <div className="text-center py-2">
          <span className="inline-block px-4 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-extrabold uppercase tracking-widest border border-slate-200">
            NOW ANSWER QUESTIONS 1 TO {worksheet.questions.length} BELOW
          </span>
        </div>

        {/* QUESTIONS GRID: EXACT PATTERN RENDERED PER QUESTION */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          {worksheet.questions.map((q) => {
            const selectedOpt = selectedUserAnswers[q.questionNumber];
            const isCorrect = selectedOpt && q.correctOption.startsWith(selectedOpt[0]);

            return (
              <div
                key={q.questionNumber}
                className="bg-white rounded-2xl border-2 border-slate-200 p-5 shadow-xs space-y-4 hover:border-slate-300 transition-colors"
              >
                {/* Question Header */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <div className="flex items-center space-x-2">
                    <span className="w-7 h-7 rounded-xl bg-blue-900 text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                      {q.questionNumber}
                    </span>
                    <span className="text-xs font-bold text-slate-800">
                      {q.questionText || 'Find the missing value (?) in the diagram below:'}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      type="button"
                      onClick={() => setEditingQuestion(JSON.parse(JSON.stringify(q)))}
                      title="Edit question numbers or options"
                      className="no-print p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg hover:bg-indigo-50 transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-[11px] font-semibold text-slate-500">
                      [ {q.marks || 1} mark ]
                    </span>
                  </div>
                </div>

                {/* Question Diagram with missing node '?' */}
                <div className="py-2.5 flex flex-col items-center justify-center bg-slate-50/50 rounded-xl border border-slate-100">
                  <QRPatternDiagram
                    patternType={worksheet.patternType}
                    nodes={q.nodes}
                    missingKey={q.missingKey}
                    customSvg={q.svgMarkup}
                    width={190}
                    height={170}
                  />
                  <div className="mt-2 text-[11px] font-semibold text-amber-800 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200/80 inline-flex items-center space-x-1.5 shadow-2xs">
                    <span>Missing unknown (?):</span>
                    <strong className="capitalize text-amber-900 font-bold">{q.missingKey.replace(/_/g, ' ')}</strong>
                  </div>
                </div>

                {/* Multiple Choice Options */}
                {q.options && q.options.length > 0 && (
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    {q.options.map((opt, optIdx) => {
                      const optLetter = opt.trim()[0]; // 'A', 'B', 'C', 'D'
                      const isSelected = selectedOpt === optLetter;

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() => handleOptionSelect(q.questionNumber, optLetter)}
                          className={`p-2.5 rounded-xl text-xs font-bold border text-left transition-all flex items-center justify-between ${
                            isSelected
                              ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                              : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <span>{opt}</span>
                          {showMarkingScheme && q.correctOption.startsWith(optLetter) && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500 text-white font-bold ml-1">
                              ✓ Correct
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Marking Scheme / Working Solution (if enabled) */}
                {showMarkingScheme && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 space-y-1 animate-in fade-in">
                    <div className="font-bold flex items-center space-x-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Correct Answer: {q.correctOption}</span>
                    </div>
                    <p className="text-[11px] text-emerald-800 font-medium whitespace-pre-line leading-relaxed">
                      {q.workingExplanation}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Image Preview Modal (Side-by-Side Comparison) */}
      {previewImageModal && uploadedImageBase64 && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="font-bold text-slate-900 text-base">Uploaded Sample Reference</h3>
              <button
                onClick={() => setPreviewImageModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold p-1"
              >
                ✕
              </button>
            </div>
            <div className="text-center">
              <img
                src={uploadedImageBase64}
                alt="Source sample reference"
                className="max-h-[60vh] max-w-full rounded-2xl mx-auto object-contain border border-slate-200 shadow-sm"
              />
            </div>
            <div className="bg-blue-50 p-3 rounded-xl text-xs text-blue-900 text-center font-medium">
              Verified mathematical pattern: <strong>{worksheet.patternFormulaRule}</strong>
            </div>
          </div>
        </div>
      )}

      {/* Solved Sample Values & Explanation Editor Modal */}
      {editingSampleData && editingSampleIndex !== null && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="font-extrabold text-slate-900 text-base">
                  Edit {editingSampleData.title || 'Solved Sample Example'}
                </h3>
                <p className="text-xs text-slate-500">
                  Ensure all node positions have visible concrete numbers matching your textbook attachment.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingSampleIndex(null);
                  setEditingSampleData(null);
                }}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold p-1"
              >
                ✕
              </button>
            </div>

            {/* Live Diagram Preview */}
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col items-center">
              <span className="text-[11px] font-bold text-slate-500 mb-1">Live Sample Preview</span>
              <QRPatternDiagram
                patternType={worksheet.patternType}
                nodes={editingSampleData.nodes}
                customSvg={editingSampleData.svgMarkup}
                width={180}
                height={160}
              />
            </div>

            {/* Sample Title */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                Sample Title (e.g. Sample A, Example 1)
              </label>
              <input
                type="text"
                value={editingSampleData.title}
                onChange={(e) =>
                  setEditingSampleData({
                    ...editingSampleData,
                    title: e.target.value,
                  })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Edit Numerical Values for Each Position */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-2">
                Node Numbers (Visible Values in Sample Diagram)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {Object.keys(editingSampleData.nodes).map((key) => (
                  <div key={key} className="space-y-1">
                    <span className="text-[11px] font-bold text-slate-600 uppercase block truncate">
                      {key.replace(/_/g, ' ')}
                    </span>
                    <input
                      type="number"
                      value={editingSampleData.nodes[key] === '?' ? '' : editingSampleData.nodes[key]}
                      onChange={(e) => {
                        const val = e.target.value;
                        setEditingSampleData({
                          ...editingSampleData,
                          nodes: {
                            ...editingSampleData.nodes,
                            [key]: val === '' ? 0 : parseFloat(val) || 0,
                          },
                        });
                      }}
                      className="w-full px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Arithmetic Explanation */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                Step-by-Step Arithmetic Working / Explanation
              </label>
              <textarea
                rows={2}
                value={editingSampleData.explanation}
                onChange={(e) =>
                  setEditingSampleData({
                    ...editingSampleData,
                    explanation: e.target.value,
                  })
                }
                placeholder="e.g. Add bottom-left (5) and bottom-right (7): 5 + 7 = 12. Then multiply by top (3): 12 × 3 = 36."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
              />
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setEditingSampleIndex(null);
                  setEditingSampleData(null);
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveEditedSample}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs"
              >
                Save Sample
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Question Values & Unknown Editor Modal */}
      {editingQuestion && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="font-extrabold text-slate-900 text-base">
                  Edit Question {editingQuestion.questionNumber}
                </h3>
                <p className="text-xs text-slate-500">
                  Ensure exactly one position has &apos;?&apos; while other positions contain visible numbers for calculation.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingQuestion(null)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold p-1"
              >
                ✕
              </button>
            </div>

            {/* Live Diagram Preview */}
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col items-center">
              <span className="text-[11px] font-bold text-slate-500 mb-1">Live Diagram Preview</span>
              <QRPatternDiagram
                patternType={worksheet.patternType}
                nodes={editingQuestion.nodes}
                missingKey={editingQuestion.missingKey}
                customSvg={editingQuestion.svgMarkup}
                width={170}
                height={150}
              />
            </div>

            {/* Choose Which Node is Missing */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                Designated Missing Unknown Position (marked with &apos;?&apos;)
              </label>
              <select
                value={editingQuestion.missingKey}
                onChange={(e) => {
                  const newKey = e.target.value;
                  const newNodes = { ...editingQuestion.nodes };
                  newNodes[newKey] = '?';
                  setEditingQuestion({
                    ...editingQuestion,
                    missingKey: newKey,
                    nodes: newNodes,
                  });
                }}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {Object.keys(editingQuestion.nodes).map((k) => (
                  <option key={k} value={k}>
                    {k.replace(/_/g, ' ').toUpperCase()}
                  </option>
                ))}
              </select>
            </div>

            {/* Edit Numerical Values for Each Position */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-2">
                Node Numbers (Visible Values for Pupil Calculation)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {Object.keys(editingQuestion.nodes).map((key) => {
                  const isMissing =
                    key.toLowerCase().replace(/[_\-\s]/g, '') ===
                    editingQuestion.missingKey.toLowerCase().replace(/[_\-\s]/g, '');

                  return (
                    <div key={key} className="space-y-1">
                      <span className="text-[11px] font-bold text-slate-600 uppercase block truncate">
                        {key.replace(/_/g, ' ')}
                      </span>
                      {isMissing ? (
                        <div className="w-full px-3 py-2 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 font-extrabold text-center text-sm">
                          ? (Unknown)
                        </div>
                      ) : (
                        <input
                          type="number"
                          value={editingQuestion.nodes[key] === '?' ? '' : editingQuestion.nodes[key]}
                          onChange={(e) => {
                            const val = e.target.value;
                            setEditingQuestion({
                              ...editingQuestion,
                              nodes: {
                                ...editingQuestion.nodes,
                                [key]: val !== '' ? parseFloat(val) || 0 : 0,
                              },
                            });
                          }}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Edit Question Stem */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                Question Instruction Text
              </label>
              <input
                type="text"
                value={editingQuestion.questionText || ''}
                onChange={(e) =>
                  setEditingQuestion({
                    ...editingQuestion,
                    questionText: e.target.value,
                  })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Edit Options & Correct Option */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 uppercase">
                Multiple-Choice Options (A, B, C, D)
              </label>
              <div className="grid grid-cols-2 gap-2">
                {editingQuestion.options.map((opt, optIdx) => (
                  <input
                    key={optIdx}
                    type="text"
                    value={opt}
                    onChange={(e) => {
                      const newOpts = [...editingQuestion.options];
                      newOpts[optIdx] = e.target.value;
                      setEditingQuestion({
                        ...editingQuestion,
                        options: newOpts,
                      });
                    }}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                ))}
              </div>
            </div>

            {/* Correct Option and Solution */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Correct Option
                </label>
                <input
                  type="text"
                  value={editingQuestion.correctOption}
                  onChange={(e) =>
                    setEditingQuestion({
                      ...editingQuestion,
                      correctOption: e.target.value,
                    })
                  }
                  placeholder="e.g. B) 35"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Correct Numerical Value
                </label>
                <input
                  type="text"
                  value={String(editingQuestion.correctValue)}
                  onChange={(e) =>
                    setEditingQuestion({
                      ...editingQuestion,
                      correctValue: e.target.value,
                    })
                  }
                  placeholder="e.g. 35"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            {/* Explanation */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                Teacher Working & Explanation
              </label>
              <textarea
                rows={2}
                value={editingQuestion.workingExplanation}
                onChange={(e) =>
                  setEditingQuestion({
                    ...editingQuestion,
                    workingExplanation: e.target.value,
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setEditingQuestion(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleSaveEditedQuestion(editingQuestion)}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
