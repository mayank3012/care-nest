import { useState, useEffect } from "react";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { useToast } from "../ui/use-toast";
import { callApi } from "../../services/genericApi";
import { API_ENDPOINTS } from "../../config/config";

interface WordRecognitionGameProps {
  onExit: () => void;
  onSaveResult: (gameType: string, score: number, duration: number) => Promise<void>;
  updateCompletionTime: (time:number) => void;
  updateTestStartTime: (time:number|null) => void;
  testStartTime: number|null;
  completionTime: number;
}

const READ_TIME = 10; // seconds

const WordRecognitionGame = ({ onExit, onSaveResult, updateCompletionTime, updateTestStartTime, completionTime, testStartTime }: WordRecognitionGameProps) => {
  const [gameState, setGameState] = useState<'loading' | 'reading' | 'testing' | 'saving-result' | 'results'>('loading');
  const [timeLeft, setTimeLeft] = useState(READ_TIME);
  const [selectedWords, setSelectedWords] = useState<string[]>([]);
  const [score, setScore] = useState(0);


  const { toast } = useToast();

  const [paragraphDetails, setParagraphDetails] = useState({
    paragraph: "",
    matchingWords: [] as string[],
    distractorWords: [] as string[],
    paragraphWords: [] as string[],
    uniqueWords: [] as string[]
  });
  const [testWords, setTestWords] = useState<string[]>([]);

  async function fetchGameRound() {
      const res = await callApi<{ 
          paragraph: string;
          matchingWords: string[];
          distractorWords: string[];
      }>(
        API_ENDPOINTS.gemini.getWordRecoginationGameRound,
        'Get',
        {withCredentials:true}
      );
      if (res) {
        const { paragraph, matchingWords, distractorWords } = res;
        const words = [...matchingWords, ...distractorWords]
          .sort(() => Math.random() - 0.5);
        const paragraphWords: string[] = paragraph.toLowerCase().replace(/[.,]/g, '').split(' ');
        const uniqueWords = [...new Set(paragraphWords)];
        setParagraphDetails({
          paragraph,
          matchingWords,
          distractorWords,
          paragraphWords,
          uniqueWords
        });
        setTestWords(words);
        setGameState('reading');
      }
    }

  useEffect(() => {
    fetchGameRound();
  }, []);
  
  useEffect(() => {
    if (gameState === 'reading' && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (gameState === 'reading' && timeLeft === 0) {
      setGameState('testing');
      updateTestStartTime(Date.now());
    }
  }, [timeLeft, gameState]);

  const handleWordSelection = (word: string) => {
    if (selectedWords.includes(word)) {
      setSelectedWords(selectedWords.filter(w => w !== word));
    } else {
      setSelectedWords([...selectedWords, word]);
    }
  };

  const submitAnswers = async () => {
    let correctCount = 0;
    selectedWords.forEach(word => {
      if (paragraphDetails.paragraphWords.includes(word.toLowerCase())) {
        correctCount++;
      }
    });
    
    const totalCorrectWords = paragraphDetails.uniqueWords.slice(0, 8).length;
    const finalScore = Math.round((correctCount / totalCorrectWords) * 100);
    
    let timeInSeconds = 0
    // Calculate completion time in seconds
    if (testStartTime) {
      timeInSeconds = Math.floor((Date.now() - testStartTime) / 1000);
      updateCompletionTime(timeInSeconds);
    }
    
    setScore(finalScore);
    setGameState('saving-result');
    // Save result to backend
    await onSaveResult('word-recognition', finalScore, timeInSeconds);

    setGameState('results');
    
    if (finalScore >= 70) {
      toast({
        title: "Wooooyaaaa",
        description: `Great job! Score: ${finalScore}%`,
        duration: 5000
      });
    } else {
        
      toast({
        title: "Keep practicing to improve your memory!",
        description: `Score: ${finalScore}%`,
        duration: 5000
      });
    }
  };

  const resetGame = async () => {
    setGameState('loading');
    await fetchGameRound();
    setTimeLeft(READ_TIME);
    setSelectedWords([]);
    setScore(0);
    updateCompletionTime(0);
    updateTestStartTime(null);
    setSelectedWords([]);
    setScore(0);
  };

  if (gameState === 'loading') {
    return (
      <div className="space-y-6">
        <Card className="p-8 text-center">
          <div className="mb-4">
            <h2 className="text-2xl font-bold text-foreground mb-2">Loading...</h2>
          </div>
          <p className="text-lg leading-relaxed text-foreground max-w-2xl mx-auto">
            {"Loading paragraph..."}
          </p>
        </Card>
      </div>
    );
  }

  if (gameState === 'saving-result') {
    return (
      <div className="space-y-6">
        <Card className="p-8 text-center">
          <div className="mb-4">
            <h2 className="text-2xl font-bold text-foreground mb-2">Saving...</h2>
          </div>
          <p className="text-lg leading-relaxed text-foreground max-w-2xl mx-auto">
            {"Hold tight, saving your results..."}
          </p>
        </Card>
      </div>
    );
  }

  if (gameState === 'reading') {
    return (
      <div className="space-y-6">
        <Card className="p-8 text-center">
          <div className="mb-4">
            <h2 className="text-2xl font-bold text-foreground mb-2">Read Carefully</h2>
            <p className="text-lg font-medium text-primary">Time remaining: {timeLeft}s</p>
          </div>
          <p className="text-lg leading-relaxed text-foreground max-w-2xl mx-auto">
            {paragraphDetails.paragraph || "Loading paragraph..."}
          </p>
        </Card>
      </div>
    );
  }

  if (gameState === 'testing') {
    return (
      <div className="space-y-6">
        <Card className="p-6">
          <h2 className="text-2xl font-bold text-foreground mb-4 text-center">
            Select words that were in the paragraph
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 mb-6">
            {testWords.map((word, index) => (
              <Button
                key={index}
                variant={selectedWords.includes(word) ? "default" : "outline"}
                className="h-auto py-3 text-wrap"
                onClick={() => handleWordSelection(word)}
              >
                {word}
              </Button>
            ))}
          </div>
          <div className="flex gap-4 justify-center">
            <Button onClick={submitAnswers} size="lg">
              Submit Answers
            </Button>
            <Button variant="outline" onClick={onExit} size="lg">
              Exit Game
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="p-8 text-center">
        <h2 className="text-3xl font-bold text-foreground mb-4">Results</h2>
        <div className="text-6xl font-bold text-primary mb-4">{score}%</div>
        <p className="text-lg font-medium mb-2">Completion Time: {completionTime} seconds</p>
        <p className="text-lg text-muted-foreground mb-6">
          {score >= 90 ? "Excellent memory!" : 
           score >= 70 ? "Good job!" : 
           "Keep practicing to improve!"}
        </p>
        <div className="flex gap-4 justify-center">
          <Button onClick={resetGame} size="lg">
            Play Again
          </Button>
          <Button variant="outline" onClick={onExit} size="lg">
            Back to Games
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default WordRecognitionGame;