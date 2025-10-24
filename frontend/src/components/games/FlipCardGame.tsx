import { useState, useEffect } from "react";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { useToast } from "../ui/use-toast";

interface FlipCardGameProps {
  onExit: () => void;
  onSaveResult: (gameType: string, score: number, duration: number) => Promise<void>;
  updateCompletionTime: (time:number) => void;
  updateTestStartTime: (time:number|null) => void;
  testStartTime: number|null;
  completionTime: number;
}

interface GameCard {
  id: number;
  value: string;
  isFlipped: boolean;
  isMatched: boolean;
}

const FlipCardGame = ({ onExit, onSaveResult, updateCompletionTime, updateTestStartTime, completionTime, testStartTime }: FlipCardGameProps) => {
  const [cards, setCards] = useState<GameCard[]>([]);
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const [gameComplete, setGameComplete] = useState(false);


  const { toast } = useToast();

  const symbols = ['🎯', '🎈', '🎪', '🎨', '🎭', '🎧', '🎸', '🎹'];

  useEffect(() => {
    initializeGame();
  }, []);

  useEffect(() => {
    if (flippedCards.length === 2) {
      const timer = setTimeout(() => {
        checkForMatch();
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [flippedCards]);

  useEffect(() => {
    async function checkGameCompletion() {
      try {
        if (matches === symbols.length && matches > 0) {
          setGameComplete(true);
          let timeInSeconds = 0;
          if (testStartTime) {
            timeInSeconds = Math.floor((Date.now() - testStartTime) / 1000);
            updateCompletionTime(timeInSeconds);
            await onSaveResult('flip-card', moves, timeInSeconds);
          }
          toast({ title: 'Congratulations!', description: `Congratulations! You completed the game in ${moves} moves!`, duration: 5000 });
        }
      }
      catch (error) {
        toast({ title: 'Opps!', description: `Error Saving Result`, duration: 5000, variant: 'destructive' });
      }
    }
    checkGameCompletion();
  }, [matches, moves]);

  const initializeGame = () => {
    const gameCards: GameCard[] = [];
    const shuffledSymbols = [...symbols, ...symbols].sort(() => Math.random() - 0.5);
    updateCompletionTime(0);
    shuffledSymbols.forEach((symbol, index) => {
      gameCards.push({
        id: index,
        value: symbol,
        isFlipped: false,
        isMatched: false
      });
    });
    
    setCards(gameCards);
    setFlippedCards([]);
    setMoves(0);
    setMatches(0);
    setGameComplete(false);
    updateTestStartTime(Date.now());
  };

  const handleCardClick = (cardId: number) => {
    if (flippedCards.length === 2) return;
    if (flippedCards.includes(cardId)) return;
    if (cards[cardId].isMatched) return;

    const newFlippedCards = [...flippedCards, cardId];
    setFlippedCards(newFlippedCards);
    
    setCards(prevCards => 
      prevCards.map(card => 
        card.id === cardId ? { ...card, isFlipped: true } : card
      )
    );
  };

  const checkForMatch = () => {
    const [firstCard, secondCard] = flippedCards;
    setMoves(moves + 1);

    if (cards[firstCard].value === cards[secondCard].value) {
      // Match found
      setCards(prevCards =>
        prevCards.map(card =>
          card.id === firstCard || card.id === secondCard
            ? { ...card, isMatched: true }
            : card
        )
      );
      setMatches(matches + 1);
      toast({description: "Match found!", duration: 3000});
    } else {
      // No match, flip back
      setCards(prevCards =>
        prevCards.map(card =>
          card.id === firstCard || card.id === secondCard
            ? { ...card, isFlipped: false }
            : card
        )
      );
    }
    
    setFlippedCards([]);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex gap-6">
          <p className="text-lg font-semibold text-foreground">Moves: {moves}</p>
          <p className="text-lg font-semibold text-foreground">Matches: {matches}/{symbols.length}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={initializeGame}>
            New Game
          </Button>
          <Button variant="outline" onClick={onExit}>
            Exit
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4 max-w-md mx-auto">
        {cards.map((card) => (
          <Card
            key={card.id}
            className={`aspect-square flex items-center justify-center text-3xl cursor-pointer transition-all duration-300 hover:scale-105 ${
              card.isFlipped || card.isMatched
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted hover:bg-accent'
            } ${card.isMatched ? 'opacity-75' : ''}`}
            onClick={() => handleCardClick(card.id)}
          >
            {card.isFlipped || card.isMatched ? card.value : '?'}
          </Card>
        ))}
      </div>

      {gameComplete && (
        <Card className="p-6 text-center">
          <h2 className="text-2xl font-bold text-foreground mb-4">🎉 Congratulations!</h2>
          <p className="text-lg text-muted-foreground mb-4">
            You completed the game in {moves} moves!
          </p>
          <p className="text-sm text-muted-foreground mb-4">
            You completed the game in {completionTime} seconds!
          </p>
          <div className="flex gap-4 justify-center">
            <Button onClick={initializeGame} size="lg">
              Play Again
            </Button>
            <Button variant="outline" onClick={onExit} size="lg">
              Back to Games
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
};

export default FlipCardGame;