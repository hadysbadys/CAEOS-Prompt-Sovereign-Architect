import { useState, useEffect } from 'react';

export function useVideoPlayer({ durations }: { durations: Record<string, number> }) {
  const [currentScene, setCurrentScene] = useState(0);
  const durationValues = Object.values(durations);

  useEffect(() => {
    // Start recording on mount
    if (typeof window !== 'undefined' && (window as any).startRecording) {
      (window as any).startRecording();
    }

    let timeoutId: NodeJS.Timeout;
    let hasCompletedFirstPass = false;

    const advanceScene = (sceneIndex: number) => {
      const currentDuration = durationValues[sceneIndex];
      timeoutId = setTimeout(() => {
        const nextScene = sceneIndex + 1;
        if (nextScene >= durationValues.length) {
          if (!hasCompletedFirstPass) {
            hasCompletedFirstPass = true;
            if (typeof window !== 'undefined' && (window as any).stopRecording) {
              (window as any).stopRecording();
            }
          }
          setCurrentScene(0); // Loop back
          advanceScene(0);
        } else {
          setCurrentScene(nextScene);
          advanceScene(nextScene);
        }
      }, currentDuration);
    };

    advanceScene(0);

    return () => clearTimeout(timeoutId);
  }, [JSON.stringify(durations)]); // Static duration dependency

  return { currentScene };
}
