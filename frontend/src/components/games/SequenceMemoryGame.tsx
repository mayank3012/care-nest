import { useState, useEffect } from "react";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { useToast } from "../ui/use-toast";

interface SequenceMemoryGameProps {
  onExit: () => void;
  onSaveResult: (gameType: string, score: number, duration: number) => Promise<void>;
  updateCompletionTime: (time:number) => void;
  updateTestStartTime: (time:number|null) => void;
  testStartTime: number|null;
  completionTime: number;
}

const SequenceMemoryGame = ({ onExit, onSaveResult, updateCompletionTime, updateTestStartTime, completionTime, testStartTime }: SequenceMemoryGameProps) => {
  const [sequence, setSequence] = useState<number[]>([]);
  const [playerSequence, setPlayerSequence] = useState<number[]>([]);
  const [showingSequence, setShowingSequence] = useState(false);
  const [gameState, setGameState] = useState<'waiting' | 'showing' | 'playing' | 'gameOver'>('waiting');
  const [level, setLevel] = useState(1);
  const [activeButton, setActiveButton] = useState<number | null>(null);

  const { toast } = useToast();

  const colors = [
    { id: 0, color: 'bg-red-500 hover:bg-red-600', name: 'Red' },
    { id: 1, color: 'bg-blue-500 hover:bg-blue-600', name: 'Blue' },
    { id: 2, color: 'bg-green-500 hover:bg-green-600', name: 'Green' },
    { id: 3, color: 'bg-yellow-500 hover:bg-yellow-600', name: 'Yellow' }
  ];

  useEffect(() => {
    if (gameState === 'showing' && sequence.length > 0) {
      showSequence();
    }
  }, [gameState, sequence]);

  useEffect(() => {
    if (playerSequence.length > 0 && playerSequence.length === sequence.length) {
      checkSequence();
    }
  }, [playerSequence]);

  const startGame = () => {
    const newSequence = [Math.floor(Math.random() * 4)];
    setSequence(newSequence);
    setPlayerSequence([]);
    setLevel(1);
    setGameState('showing');
    updateTestStartTime(Date.now());
  };

  const showSequence = async () => {
    setShowingSequence(true);
    
    for (let i = 0; i < sequence.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 600));
      setActiveButton(sequence[i]);
      await new Promise(resolve => setTimeout(resolve, 400));
      setActiveButton(null);
    }
    
    setShowingSequence(false);
    setGameState('playing');
  };

  const handleColorClick = async (colorId: number) => {
    if (gameState !== 'playing' || showingSequence) return;
    
    const newPlayerSequence = [...playerSequence, colorId];
    setPlayerSequence(newPlayerSequence);
    
    // Check if current move is correct
    if (newPlayerSequence[newPlayerSequence.length - 1] !== sequence[newPlayerSequence.length - 1]) {
      setGameState('gameOver');
      try{
      let timeInSeconds = 0;
          if (testStartTime) {
            timeInSeconds = Math.floor((Date.now() - testStartTime) / 1000);
            await updateCompletionTime(timeInSeconds);
            onSaveResult('sequence-memory', level, timeInSeconds);
          }
        
      toast({title:`Game Over!`, description: `You reached level ${level}`, variant: 'destructive', duration: 5000});
      }catch(error){
        toast({title:`oops!`, description: `Failed to save error`, variant: 'destructive', duration: 5000});
        }
      return;
    }
  };

  const checkSequence = () => {
    const isCorrect = playerSequence.every((color, index) => color === sequence[index]);
    
    if (isCorrect) {
      const nextLevel = level + 1;
      setLevel(nextLevel);
      toast({title:`Congratulations!`, description: `Level ${nextLevel}!`, duration: 5000});
      
      // Add new color to sequence
      const newSequence = [...sequence, Math.floor(Math.random() * 4)];
      setSequence(newSequence);
      setPlayerSequence([]);
      setGameState('showing');
    } else {
      setGameState('gameOver');
      toast({title:`Game Over!`, description: `You reached level ${level}`, variant: 'destructive', duration: 5000});
    }
  };

  const resetGame = () => {
    setSequence([]);
    setPlayerSequence([]);
    setGameState('waiting');
    setLevel(1);
    setActiveButton(null);
    updateCompletionTime(0);
    updateTestStartTime(null);
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-foreground mb-2">Sequence Memory</h2>
        <p className="text-muted-foreground mb-4">
          Watch the sequence and repeat it by clicking the colors in the same order
        </p>
        <p className="text-lg font-semibold text-primary">Level: {level}</p>
      </div>

      <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto">
        {colors.map((color) => (
          <Card
            key={color.id}
            className={`aspect-square flex items-center justify-center cursor-pointer transition-all duration-200 ${
              color.color
            } ${
              activeButton === color.id ? 'scale-110 brightness-150' : ''
            } ${
              gameState === 'playing' && !showingSequence ? 'hover:scale-105' : ''
            }`}
            onClick={() => handleColorClick(color.id)}
          >
            <span className="text-white font-bold text-lg">{color.name}</span>
          </Card>
        ))}
      </div>

      <div className="text-center space-y-4">
        {gameState === 'waiting' && (
          <Button onClick={startGame} size="lg">
            Start Game
          </Button>
        )}
        
        {gameState === 'showing' && (
          <p className="text-lg font-medium text-primary">Watch the sequence...</p>
        )}
        
        {gameState === 'playing' && (
          <p className="text-lg font-medium text-primary">Your turn! Repeat the sequence</p>
        )}
        
        {gameState === 'gameOver' && (
          <Card className="p-6">
            <h3 className="text-xl font-bold text-foreground mb-2">Game Over!</h3>
            <p className="text-muted-foreground text-lg mb-4">You reached level {level}</p>
            <p className="text-muted-foreground text-sm mb-4">Time Takes: {completionTime} sec.</p>
            <div className="flex gap-4 justify-center">
              <Button onClick={startGame} size="lg">
                Play Again
              </Button>
              <Button variant="outline" onClick={onExit} size="lg">
                Back to Games
              </Button>
            </div>
          </Card>
        )}
        
        <div className="flex gap-2 justify-center">
          {gameState !== 'gameOver' && gameState !== 'waiting' && (
            <Button variant="outline" onClick={resetGame}>
              Reset Game
            </Button>
          )}
          <Button variant="outline" onClick={onExit}>
            Exit
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SequenceMemoryGame;