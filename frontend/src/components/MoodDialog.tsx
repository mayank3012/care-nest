import { useContext, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { useToast } from "../hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Label } from "./ui/label";
import { callApi } from "../services/genericApi";
import { API_ENDPOINTS } from "../config/config";
import { UserContext } from "../context/user.context";

interface MoodDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

const MoodDialog = ({ isOpen, onClose }: MoodDialogProps) => {
  const [selectedMood, setSelectedMood] = useState<string>("");
  const [moodText, setMoodText] = useState<string>("");
  const [sleepDetails, setSleepDetails] = useState<{ hours: string; minutes: string }>({ hours: "00", minutes: "00" });
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const setMoodLog = useContext(UserContext)?.setMoodLog;

  const moods = [
    { emoji: "😢", label: "Very Sad", value: "1" },
    { emoji: "😠", label: "Angry", value: "2" },
    { emoji: "😐", label: "Neutral", value: "3" },
    { emoji: "🙂", label: "Good", value: "4" },
    { emoji: "😄", label: "Very Happy", value: "5" },
  ];

  const handleMoodSelect = (moodValue: string) => {
    setSelectedMood(moodValue);
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    if (!selectedMood) {
      toast({
        title: "Please select your mood",
        description: "Choose an emoji that represents how you're feeling today.",
        variant: "destructive",
      });
      setSubmitting(false);
      return;
    }

    // Here you would typically save the mood and text to your backend
    try {
      const moodDetails = {
        moodLevel: selectedMood,
        feedback: moodText,
        sleepHours: sleepDetails.hours,
        sleepMinutes: sleepDetails.minutes,
      };
      const response = await callApi<any>(
        API_ENDPOINTS.moods.addMood,
        'POST',
        moodDetails
      );
      if (response) {
        setMoodLog?.(response);
        toast({
          title: "Mood recorded!",
          description: "Thank you for sharing how you're feeling today.",
        });
        onClose();
        setSelectedMood("");
        setMoodText("");
        setSleepDetails({ hours: "00", minutes: "00" });
      }
    } catch (err) {
      console.log(err);
      toast({
          title: "Failed to record mood",
          description: "Please try again later.",
          variant: "destructive",
        });
    }
    finally{
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={() => onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center text-lg font-semibold text-primary">
            How are you feeling today?
          </DialogTitle>
        </DialogHeader>

        {!selectedMood ? (
          <div className="space-y-6">
            <div className="grid grid-cols-5 gap-3">
              {moods.map((mood) => (
                <button
                  key={mood.value}
                  onClick={() => handleMoodSelect(mood.value)}
                  className="flex flex-col items-center p-3 rounded-lg border-2 border-transparent hover:border-primary/20 hover:bg-accent/50 transition-all duration-200 group"
                >
                  <span className="text-3xl mb-1 group-hover:scale-110 transition-transform duration-200">
                    {mood.emoji}
                  </span>
                  <span className="text-xs text-muted-foreground text-center leading-tight">
                    {mood.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-center">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-accent rounded-full">
                <span className="text-2xl">
                  {moods.find(m => m.value === selectedMood)?.emoji}
                </span>
                <span className="text-sm font-medium">
                  {moods.find(m => m.value === selectedMood)?.label}
                </span>
              </div>
            </div>

            <div className="flex flex-col space-y-2">
              <label className="text-sm font-medium text-foreground">
                How well do you slept (optional):
              </label>
              <div className="w-full flex gap-2">
                <div className="w-1/2">
                  <Label>Hours</Label>

                  <Select
                    value={sleepDetails.hours}
                    onValueChange={(value) => setSleepDetails(prev => ({ ...prev, hours: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="00" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 25 }, (_, i) => (
                        <SelectItem key={i} value={i.toString()}>
                          {i.toString().padStart(2, '0')}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="w-1/2">
                  <Label>Minutes</Label>
                  <Select
                    value={sleepDetails.minutes}
                    onValueChange={(value) => setSleepDetails(prev => ({ ...prev, minutes: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="00" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 60 }, (_, i) => (
                        <SelectItem key={i} value={i.toString()}>
                          {i.toString().padStart(2, '0')}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
            <hr />
            <div className="flex flex-col space-y-2">
              <label className="text-sm font-medium text-foreground">
                Tell us more about how you're feeling (optional):
              </label>
              <Textarea
                placeholder="Share what's on your mind..."
                value={moodText}
                onChange={(e) => setMoodText(e.target.value)}
                className="min-h-[100px] resize-none"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <Button
                variant="outline"
                onClick={() => setSelectedMood("")}
                className="flex-1"
              >
                Back
              </Button>
              <Button onClick={handleSubmit} disabled={submitting} className="flex-1">
                {submitting ? "Submiting": "Submit"}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default MoodDialog;