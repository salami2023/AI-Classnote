export type AcademicLevel = 'nursery' | 'primary' | 'secondary';

export interface VocabularyItem {
  term: string;
  simpleDefinition: string;
  exampleSentence?: string;
}

export interface LessonSection {
  periodNumber?: number; // 1, 2, 3, etc.
  periodTitle?: string; // e.g. "Period 1: States of Matter & Molecular Structure"
  title: string;
  subTopics?: string[];
  explanationBulletPoints: string[];
  everydayAnalogyOrExample?: string;
  teacherTipOrBoardPrompt?: string;
}

export interface ClassActivity {
  title: string;
  durationMinutes?: string;
  activityType: string; // e.g. 'Individual', 'Pair Work', 'Group Game', 'Sensory / Song'
  materialsNeeded?: string[];
  stepByStepInstructions: string[];
  expectedOutcome: string;
}

export interface HomeworkAssignment {
  title: string;
  instructions: string;
  questionsOrTasks: string[];
  guidanceForParentsOrSelfStudy?: string;
  submissionDeadlineNote?: string;
}

export interface LessonDiagram {
  id: string;
  title: string;
  caption: string;
  pngBase64: string; // PNG Data URL format: "data:image/png;base64,..." - strictly standalone PNG, NOT external links!
  diagramType?: string; // e.g., 'Scientific Process / Cycle', 'Anatomy / Structure', 'Flowchart / Steps', 'Model / Schematic', 'Early Years Visual Aid'
  keyLabels?: string[]; // e.g. ["1. Evaporation", "2. Condensation", "3. Precipitation", "4. Collection"]
  teachingPrompt?: string; // Board prompt or question for students regarding this diagram
  svgSource?: string; // Optional raw SVG markup
  width?: number;
  height?: number;
  source?: string;
  createdAt?: string;
}

export interface LessonNote {
  id: string;
  createdAt: string;
  subject: string;
  topic: string;
  academicLevel: AcademicLevel;
  subLevel: string;
  duration: string;
  numberOfPeriods?: number; // 1 to 6 teaching periods allocated to this topic
  periodAllocationSummary?: string; // e.g. "3 Periods (45 mins each)"
  targetAgeGroup?: string;
  overview: string;
  learningObjectives: string[];
  keyVocabulary: VocabularyItem[];
  sections: LessonSection[];
  diagrams?: LessonDiagram[];
  classActivities: ClassActivity[];
  homework: HomeworkAssignment;
  quickSummaryChecklist: string[];
  teacherPedagogyNotes?: string;
  sourceContent?: string;
}

export interface ExamQuestion {
  questionNumber: number;
  questionText: string;
  options?: string[]; // For MCQs
  marks: number;
  correctAnswer: string;
  markingSchemeOrRubric?: string;
}

export interface ExamSection {
  sectionCode: string; // e.g., 'Section A'
  sectionTitle: string; // e.g., 'Multiple Choice Questions'
  instructions?: string;
  totalMarksForSection?: number;
  questions: ExamQuestion[];
}

export interface ExamPaper {
  id: string;
  createdAt: string;
  examTitle: string;
  schoolName?: string;
  schoolLogoUrl?: string;
  termOrSemester?: string;
  academicSession?: string;
  subject: string;
  topic: string;
  coveredTopics?: string[]; // All topics that classnotes have been generated on
  academicLevel: AcademicLevel;
  subLevel: string;
  timeAllowed: string;
  totalMarks: number;
  generalInstructions: string[];
  sections: ExamSection[];
  teacherGradingTips?: string;
  difficulty: 'easy' | 'standard' | 'challenging';
}

export interface PrintSettings {
  schoolName: string;
  teacherName: string;
  termOrSemester: string;
  academicYear: string;
  studentNameLine: boolean;
  dateLine: boolean;
  scoreBox: boolean;
  schoolLogoUrl?: string; // Optional custom or default school crest
}

export type QRPatternType =
  | 'triangle_vertex_center' // Triangle with 3 vertex circles and 1 center circle
  | 'cross_four_wings'       // Central box/circle with Top, Bottom, Left, Right circles
  | 'circle_quadrants'       // Circle divided into 4 quadrants
  | 'pyramid_bricks'         // 3-tier brick pyramid
  | 'linked_circles_dumbbell'// Two circles linked by bridge/center
  | 'diamond_matrix'         // Diamond/box matrix
  | 'spider_star'            // Central hub with radiating circles
  | 'linear_triplet'         // 3 horizontal linked boxes/circles [Left] - [Center] - [Right]
  | 'square_corners_center'  // Square with 4 corners and center hub
  | 'custom_svg';            // Custom SVG structure from AI vision

export interface QRSampleExample {
  title: string; // e.g. "Sample A", "Sample B", "Sample C"
  description?: string; // e.g. "(6 + 4) × 3 = 30"
  nodes: Record<string, number | string>; // key -> value (e.g. top: 3, bottom_left: 6, bottom_right: 4, center: 30)
  explanation: string; // step-by-step mathematical reasoning
  svgMarkup?: string; // optional custom SVG
}

export interface QRQuestion {
  questionNumber: number;
  questionText?: string; // e.g. "Study the sample and find the value of (?) in the diagram below:"
  patternType: QRPatternType;
  nodes: Record<string, number | string>; // key -> value, with missing node as "?"
  missingKey: string; // e.g. "center" or "top" or "bottom_left"
  options: string[]; // e.g. ["A) 18", "B) 24", "C) 30", "D) 36"]
  correctOption: string; // e.g. "B" or "B) 24"
  correctValue: number | string; // e.g. 24
  workingExplanation: string; // step-by-step arithmetic working
  marks?: number;
  svgMarkup?: string; // clean SVG code
  pngBase64?: string; // pre-rasterized PNG for Word doc
}

export interface QRWorksheet {
  id: string;
  createdAt: string;
  title: string; // e.g. "QUANTITATIVE REASONING ASSESSMENT"
  schoolName: string;
  schoolLogoUrl?: string;
  academicLevel: AcademicLevel;
  subLevel: string;
  patternName: string; // e.g. "Triangular Corner-Center Relation"
  patternDescription: string;
  patternFormulaRule: string; // e.g. "Center = (Bottom Left + Bottom Right) × Top"
  patternType: QRPatternType;
  samples: QRSampleExample[];
  questions: QRQuestion[];
  instructions: string[];
  referenceImageUrl?: string; // base64 or URL of the uploaded picture sample
  teacherNotes?: string;
  difficulty: 'easy' | 'standard' | 'challenging';
}

