

export enum Difficulty {
  EASY = 'EASY',
  MEDIUM = 'MEDIUM',
  HARD = 'HARD',
  EXTREME = 'EXTREME'
}

export enum ChallengeType {
  MATH = 'MATH',
  TYPING = 'TYPING',
  MEMORY = 'MEMORY',
  CHESS = 'CHESS',
  SIMPLE = 'SIMPLE'
}

export interface Alarm {
  id: string;
  time: string; // HH:mm format (24h)
  isActive: boolean;
  label: string;
  challengeType: ChallengeType;
  difficulty: Difficulty;
  sound: string; // URL to audio file
  days: number[]; // 0-6, 0 is Sunday
}

export interface ChallengeProps {
  onSuccess: () => void;
  difficulty: Difficulty;
}