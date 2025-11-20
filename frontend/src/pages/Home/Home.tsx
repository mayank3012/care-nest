import { useState, useEffect } from "react";
import HeroSection from "../../components/HeroSection";
import FunctionalityGrid from "../../components/FunctionalityGrid";
import MoodDialog from "../../components/MoodDialog";
import { useUser } from "../../context/providers/user.provider";
import { useNavigate } from "react-router-dom";

const Home = () => {
  const user = useUser() || undefined;
  const [showMoodDialog, setShowMoodDialog] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Show mood dialog after a short delay to ensure page is loaded
    if(user?.role === 'caregiver'){ 
      navigate('/caregiver');
      return;
    }
    const timer = setTimeout(() => {
      setShowMoodDialog(true);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <HeroSection user={user}  />
        <FunctionalityGrid />
      </div>
      {
        user?.isMoodLogged ? null :
        <MoodDialog
          isOpen={showMoodDialog}
          onClose={() => setShowMoodDialog(false)}
        />
      }
    </div>
  );
};

export default Home;
