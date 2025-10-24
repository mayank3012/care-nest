import { useState } from "react";
import { ArrowLeft, BookOpen, Layers, Blocks } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Card } from "../../components/ui/card";
import { useNavigate } from "react-router-dom";
import WordRecognitionGame from "../../components/games/WordRecognitionGame";
import FlipCardGame from "../../components/games/FlipCardGame";
import SequenceMemoryGame from "../../components/games/SequenceMemoryGame";
import { callApi } from "../../services/genericApi";
import { API_ENDPOINTS } from "../../config/config";

const games = [
  {
    id: "word-recognition",
    title: "Word Recognition",
    description: "Remember words from a paragraph",
    component: WordRecognitionGame,
    icon: BookOpen
  },
  {
    id: "flip-card",
    title: "Flip the Cards",
    description: "Match pairs of cards",
    component: FlipCardGame,
    icon: Blocks
  },
  {
    id: "sequence-memory",
    title: "Sequence Memory",
    description: "Remember the sequence of colors",
    component: SequenceMemoryGame,
    icon: Layers
  }
];


const Games = () => {
  const navigate = useNavigate();
  const [selectedGame, setSelectedGame] = useState<string | null>(null);
  const [completionTime, setCompletionTime] = useState(0);
  const [testStartTime, setTestStartTime] = useState<number | null>(null);

  const updateCompletionTime = (time: number) => {
    setCompletionTime(time);
  }

  const updateTestStartTime = (time: number|null) => {
    setTestStartTime(time);
  }

  const saveGameResult = async (gameType: string, score: number, duration: number) => {
    // Implement API call to save game result
    await callApi<any>(API_ENDPOINTS.games.submitGameResult, 'POST', {
        score: score,
        duration: duration,
        gameType: gameType
    }); 
  }

  if (selectedGame) {
    const game = games.find(g => g.id === selectedGame);
    const GameComponent = game?.component;
    
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center gap-4 mb-6">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSelectedGame(null)}
              className="hover:bg-accent"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-2xl font-bold text-foreground">{game?.title}</h1>
          </div>
          
          {GameComponent && <GameComponent updateCompletionTime={updateCompletionTime} updateTestStartTime={updateTestStartTime} testStartTime={testStartTime} completionTime={completionTime} onSaveResult={saveGameResult} onExit={() => setSelectedGame(null)} />}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/Home")}
            className="hover:bg-accent"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-3xl font-bold text-foreground">Memory Games</h1>
        </div>
        
        <p className="text-muted-foreground mb-8 text-lg">
          Train your memory and cognitive skills with these engaging games designed for mental wellness.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {games.map((game) => (
            <Card 
              key={game.id}
              className="p-6 hover:shadow-lg transition-all duration-300 cursor-pointer group bg-gradient-to-br from-card to-accent border-0 hover:scale-105"
              onClick={() => setSelectedGame(game.id)}
            >
              <div className="text-center space-y-4 flex flex-col justify-between h-full">
                <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto group-hover:bg-primary/20 transition-colors">
                  {game.icon && (
                    <game.icon className="w-8 h-8 text-primary group-hover:scale-110 transition-transform" />
                  )}
                </div>
                <div>
                  <h3 className="font-semibold text-foreground text-lg mb-2">{game.title}</h3>
                  <p className="text-muted-foreground text-sm">{game.description}</p>
                </div>
                <Button variant="outline" className="w-full">
                  Play Game
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Games;