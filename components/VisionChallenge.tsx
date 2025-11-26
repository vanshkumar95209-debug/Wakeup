import React from 'react';
import { ChallengeProps } from '../types';

const VisionChallenge: React.FC<ChallengeProps> = ({ onSuccess }) => {
  // Vision challenge is deprecated.
  return (
    <div className="flex flex-col items-center justify-center p-8 bg-slate-800 rounded-xl">
      <p className="text-slate-300">Vision Challenge is disabled.</p>
      <button onClick={onSuccess} className="mt-4 bg-slate-700 text-white px-4 py-2 rounded">Skip</button>
    </div>
  );
};

export default VisionChallenge;