import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { Plus, Pill, Clock, Calendar, FileText, CheckCircle2, XCircle } from "lucide-react";

import { Button } from "../../components/ui/button";
import { Card } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { useToast } from "../../hooks/use-toast";
import { BackButton } from "../../components/shared/BackButton";

interface Medication {
  id: string;
  medicineName: string;
  dosage: string;
  frequency: "daily" | "selective";
  selectedDays?: string[];
  dosesPerDay: number;
  doseTimes: string[];
  startDate: string;
  endDate?: string;
  notes?: string;
  status: "active" | "completed" | "paused";
  lastTaken?: string;
  createdAt: string;
}

const MedicationsList = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  // Mock data - replace with actual data from your backend
  const [medications, setMedications] = useState<Medication[]>([
    {
      id: "1",
      medicineName: "Aspirin",
      dosage: "500mg",
      frequency: "daily",
      dosesPerDay: 2,
      doseTimes: ["08:00", "20:00"],
      startDate: "2024-01-01",
      endDate: "2024-02-01",
      notes: "Take with food",
      status: "active",
      lastTaken: "2024-01-14T08:00:00Z",
      createdAt: "2023-12-30T12:00:00Z"
    },
    {
      id: "2",
      medicineName: "Vitamin D",
      dosage: "1000 IU",
      frequency: "selective",
      selectedDays: ["Monday", "Wednesday", "Friday"],
      dosesPerDay: 1,
      doseTimes: ["09:00"],
      startDate: "2024-01-01",
      notes: "Morning dose with breakfast",
      status: "active",
      lastTaken: "2024-01-12T09:00:00Z",
      createdAt: "2023-12-29T10:00:00Z"
    }
  ]);

  const handleTaken = (medicationId: string) => {
    setMedications(prev =>
      prev.map(med =>
        med.id === medicationId
          ? { ...med, lastTaken: new Date().toISOString() }
          : med
      )
    );

    toast({
      title: "Medication taken ✓",
      description: "Great job! Keep up with your medication schedule.",
    });
  };

  const handleMissed = (medicationId: string) => {
    toast({
      title: "Medication missed",
      description: "Try to take it as soon as you remember, or skip if it's close to the next dose.",
      variant: "destructive"
    });
  };

  const getFrequencyDisplay = (med: Medication) => {
    if (med.frequency === "daily") {
      return "Daily";
    }
    return med.selectedDays?.join(", ") || "Custom days";
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-secondary text-secondary-foreground";
      case "completed": return "bg-muted text-muted-foreground";
      case "paused": return "bg-reminder-orange text-white";
      default: return "bg-muted text-muted-foreground";
    }
  };

  const activeMedications = medications.filter(med => med.status === "active");
  const inactiveMedications = medications.filter(med => med.status !== "active");

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <BackButton 
            title="Medications"
            subtitle="Manage your medication reminders"
            to="/Home"
          />
          
          <Button 
            onClick={() => navigate("/medicine-reminder")}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Create New
          </Button>
        </div>

        {/* Active Medications */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-foreground mb-4">Active Medications</h2>
          {activeMedications.length === 0 ? (
            <Card className="p-8 text-center">
              <Pill className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground mb-4">No active medications</p>
              <Button 
                onClick={() => navigate("/medicine-reminder")}
                variant="outline"
              >
                Add Your First Medication
              </Button>
            </Card>
          ) : (
            <div className="grid gap-4">
              {activeMedications.map((medication) => (
                <Card key={medication.id} className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <Badge className={getStatusColor(medication.status)}>
                        {medication.status.charAt(0).toUpperCase() + medication.status.slice(1)}
                      </Badge>
                      <Badge variant="outline" className="bg-primary/10 text-primary">
                        {getFrequencyDisplay(medication)}
                      </Badge>
                    </div>
                    
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleTaken(medication.id)}
                        className="flex items-center gap-2 bg-secondary hover:bg-secondary/90"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Taken
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleMissed(medication.id)}
                        className="flex items-center gap-2"
                      >
                        <XCircle className="w-4 h-4" />
                        Missed
                      </Button>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <h3 className="font-semibold text-foreground text-lg mb-2">
                        {medication.medicineName}
                      </h3>
                      <p className="text-muted-foreground text-sm mb-3">
                        Dosage: {medication.dosage}
                      </p>
                      
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Clock className="w-4 h-4" />
                          <span>
                            {medication.dosesPerDay} dose{medication.dosesPerDay > 1 ? 's' : ''} per day: {medication.doseTimes.join(", ")}
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Calendar className="w-4 h-4" />
                          <span>
                            Started: {format(new Date(medication.startDate), "PPP")}
                            {medication.endDate && ` • Ends: ${format(new Date(medication.endDate), "PPP")}`}
                          </span>
                        </div>
                        
                        {medication.notes && (
                          <div className="flex items-start gap-2 text-muted-foreground">
                            <FileText className="w-4 h-4 mt-0.5" />
                            <span>{medication.notes}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      {medication.lastTaken && (
                        <div className="text-sm">
                          <span className="text-muted-foreground">Last taken: </span>
                          <span className="text-foreground font-medium">
                            {format(new Date(medication.lastTaken), "MMM d, yyyy 'at' h:mm a")}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Inactive Medications */}
        {inactiveMedications.length > 0 && (
          <div>
            <h2 className="text-xl font-semibold text-foreground mb-4">Inactive Medications</h2>
            <div className="grid gap-4">
              {inactiveMedications.map((medication) => (
                <Card key={medication.id} className="p-6 opacity-75">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <Badge className={getStatusColor(medication.status)}>
                        {medication.status.charAt(0).toUpperCase() + medication.status.slice(1)}
                      </Badge>
                      <Badge variant="outline" className="bg-primary/10 text-primary">
                        {getFrequencyDisplay(medication)}
                      </Badge>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold text-foreground text-lg mb-2">
                      {medication.medicineName}
                    </h3>
                    <p className="text-muted-foreground text-sm mb-3">
                      Dosage: {medication.dosage}
                    </p>
                    
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Clock className="w-4 h-4" />
                        <span>
                          {medication.dosesPerDay} dose{medication.dosesPerDay > 1 ? 's' : ''} per day: {medication.doseTimes.join(", ")}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Calendar className="w-4 h-4" />
                        <span>
                          Started: {format(new Date(medication.startDate), "PPP")}
                          {medication.endDate && ` • Ended: ${format(new Date(medication.endDate), "PPP")}`}
                        </span>
                      </div>
                      
                      {medication.notes && (
                        <div className="flex items-start gap-2 text-muted-foreground">
                          <FileText className="w-4 h-4 mt-0.5" />
                          <span>{medication.notes}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MedicationsList;