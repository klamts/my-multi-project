

export interface Point {
  x: number;
  y: number;
}

export interface Landmark {
  name: string;
  position: Point;
}

export type Orientation = 'N' | 'E' | 'S' | 'W';

export type Highlight = {
  type: 'intersection';
  data: string[]; // e.g., ['Spring Street', 'Summer Street']
} | {
  type: 'landmark_area';
  data: string[]; // e.g., ['School']
};

export interface MoveResponse {
  moveSuccessful: boolean;
  feedback: string;
  newPosition: Point;
  newOrientation: Orientation;
  highlight?: Highlight | null;
  pathPreview?: Point[];
  subjectLandmarkName?: string;
}

export enum GameState {
  Playing,
  Loading,
  Feedback,
  PreviewingMove,
  Moving,
  TaskComplete,
  AllTasksDone,
  Dialogue,
  GuessingGame,
  DirectionsGuide,
}

export enum DialogueState {
    NotStarted,
    Greeting,
    AwaitingHelpOffer,
    AskingLocation,
    AwaitingDescription,
    AnswerFeedback,
}

export enum GuessingGameState {
    Asking,
    AnswerFeedback,
}


export interface LandmarkSegment {
  landmarkName: string;
  street: string;
  // The names of the two intersections that bound this landmark's segment
  between: [string, string];
}

export interface Task {
    name: string;
    confirmation: string;
    highlights: Highlight[];
}

export interface GuessingTask {
    prompt: string;
    answer: string;
    landmarkName: string;
}

export interface DirectionStep {
    text: string;
    audioUrl: string;
}

export interface PronunciationSentence {
    text: string;
    audioUrl: string;
}

export interface PronunciationTask {
    type?: 'title';
    question: string;
    answerSentences?: PronunciationSentence[];
}

export interface WordAnalysis {
    word: string;
    score: number;
    phoneticFeedback: string | null;
}

export interface PronunciationAnalysis {
    overallScore: number;
    feedback: string;
    wordAnalysis: WordAnalysis[];
}

export interface TooltipDefinition {
    regex: RegExp;
    explanation: {
        en: string;
        vi: string;
    };
}