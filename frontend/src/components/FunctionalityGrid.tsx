import { Card } from "./ui/card";
import { 
  Calendar, 
  Pill, 
  FileText, 
  Activity, 
  Phone, 
  User, 
  MapPin,
  Heart,
  Clock,
  Shield,
  Gamepad2
} from "lucide-react";
import { useNavigate } from "react-router-dom";

interface FunctionalityButtonProps {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  onClick?: () => void;
}

const FunctionalityButton = ({ icon, title, subtitle, onClick }: FunctionalityButtonProps) => (
  <Card 
    className="p-6 hover:shadow-lg transition-all duration-300 cursor-pointer group bg-gradient-to-br from-card to-accent border-0 hover:scale-105"
    onClick={onClick}
  >
    <div className="flex flex-col items-center text-center space-y-3">
      <div className="bg-medical-light p-4 rounded-2xl group-hover:bg-primary/10 transition-colors">
        <div className="text-primary group-hover:text-primary transition-colors">
          {icon}
        </div>
      </div>
      <div>
        <h3 className="font-semibold text-foreground text-sm">{title}</h3>
        <p className="text-muted-foreground text-xs mt-1">{subtitle}</p>
      </div>
    </div>
  </Card>
);

const FunctionalityGrid = () => {
  const navigate = useNavigate();
  const functionalities = [
    {
      icon: <Calendar className="w-6 h-6" />,
      title: "Appointments",
      subtitle: "Schedule & manage",
      onClick: () => navigate("/appointments")
    },
    {
      icon: <Pill className="w-6 h-6" />,
      title: "Medications",
      subtitle: "Track & reminders",
      onClick: () => navigate("/medications")
    },
    // {
    //   icon: <FileText className="w-6 h-6" />,
    //   title: "Medical Records",
    //   subtitle: "View & download"
    // },
    // {
    //   icon: <Activity className="w-6 h-6" />,
    //   title: "Health Metrics",
    //   subtitle: "Monitor vitals"
    // },
    // {
    //   icon: <Heart className="w-6 h-6" />,
    //   title: "Health Goals",
    //   subtitle: "Track progress"
    // },
    // {
    //   icon: <User className="w-6 h-6" />,
    //   title: "Doctors",
    //   subtitle: "Your care team"
    // },
    // {
    //   icon: <Phone className="w-6 h-6" />,
    //   title: "Emergency",
    //   subtitle: "Quick contacts"
    // },
    // {
    //   icon: <MapPin className="w-6 h-6" />,
    //   title: "Find Clinics",
    //   subtitle: "Nearby locations"
    // },
    // {
    //   icon: <Clock className="w-6 h-6" />,
    //   title: "Lab Results",
    //   subtitle: "Recent tests"
    // },
    // {
    //   icon: <Shield className="w-6 h-6" />,
    //   title: "Insurance",
    //   subtitle: "Coverage info"
    // },
    {
      icon: <Gamepad2 className="w-6 h-6" />,
      title: "Games",
      subtitle: "Memory training",
      onClick: () => navigate("/games")
    }
  ];

  return (
    <section className="mb-8">
      <h2 className="text-2xl font-bold text-foreground mb-6">Quick Actions</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {functionalities.map((item, index) => (
          <FunctionalityButton
            key={index}
            icon={item.icon}
            title={item.title}
            subtitle={item.subtitle}
            onClick={item.onClick}
          />
        ))}
      </div>
    </section>
  );
};

export default FunctionalityGrid;