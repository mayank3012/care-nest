import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { Plus, Pill, Clock, Calendar, FileText, CheckCircle2, XCircle, Trash2Icon } from "lucide-react";

import { Button } from "../../components/ui/button";
import { Card } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { useToast } from "../../hooks/use-toast";
import { BackButton } from "../../components/shared/BackButton";
import { callApi } from "../../services/genericApi";
import { API_ENDPOINTS } from "../../config/config";
import { UserContext } from "../../context/user.context";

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
  lastMissed?: string;
  missedCount: number;
  createdAt: string;
}

interface MedicineEvent {
  eventId: number;
  medicineId: number;
  type: 'taken' | 'missed';
  eventAt: string;
  note?: string;
  userId: number;
}

const MedicationsList = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const userCtx = useContext(UserContext);

  // Medication list - will be fetched from backend if available
  const [medications, setMedications] = useState<Medication[]>([]);
  const [eventsMap, setEventsMap] = useState<Record<string, MedicineEvent[]>>({});
  const [historyOpen, setHistoryOpen] = useState<Record<string, boolean>>({});

  // Fetch medications from backend on mount
  useEffect(() => {
    const fetchMedications = async () => {
      try {
        const response = await callApi<any[]>(API_ENDPOINTS.medicineReminder.getMedicineReminders, 'GET', undefined, { withCredentials: true });
        console.log('Fetched medications', response);
        if (response && response.length) {
          const mapped = response.map(m => ({
            id: String(m.id),
            medicineName: m.medicineName,
            dosage: m.dosage,
            frequency: m.isDaily ? 'daily' : 'selective',
            selectedDays: m.daysOfWeek ?? [],
            dosesPerDay: m.dosesPerDay,
            doseTimes: m.doseTimes ?? [],
            startDate: m.startDate,
            endDate: m.endDate,
            notes: m.notes,
            status: m.isActive ? 'active' : 'paused',
            lastTaken: m.lastTaken,
            lastMissed: m.lastMissed,
            missedCount: m.missedCount,
            createdAt: m.createdAt
          } as Medication));
          setMedications(mapped);
        }
      } catch (ex) {
        // If backend GET isn't implemented yet, keep local state (empty or mocked elsewhere)
        // console.debug('Fetch medications failed', ex);
      }
    };

    fetchMedications();
  }, []);

  const handleTaken = (medicationId: string) => {
    (async () => {
      try {
        const takenAt = new Date().toISOString();
        await callApi(API_ENDPOINTS.medicineReminder.markTaken, 'PUT', { medicineId: Number(medicationId), takenAt }, { withCredentials: true });
        setMedications(prev => prev.map(med => med.id === medicationId ? { ...med, lastTaken: takenAt } : med));
        // update user context
        if (userCtx?.updateMedicineInUser) {
          userCtx.updateMedicineInUser(medicationId, { lastTaken: takenAt });
        }
        toast({ title: 'Medication taken ✓', description: 'Great job! Keep up with your medication schedule.' });
      } catch (ex) {
        console.error(ex);
        toast({ title: 'Error', description: 'Failed to mark medication as taken', variant: 'destructive' });
      }
    })();
  };

  const handleMissed = (medicationId: string) => {
    (async () => {
      try {
        const missedAt = new Date().toISOString();
        await callApi(API_ENDPOINTS.medicineReminder.markMissed, 'PUT', { medicineId: Number(medicationId), missedAt }, { withCredentials: true });
        const med = medications.find(m => m.id === medicationId);
        // update local and user context missed count
        setMedications(prev => prev.map(m => m.id === medicationId ? { ...m, lastMissed: missedAt, missedCount: (m.missedCount || 0) + 1 } : m));
        if (userCtx?.updateMedicineInUser) {
          const current = medications.find(m => m.id === medicationId);
          const currentMisses = current ? current.missedCount || 0 : 0;
          userCtx.updateMedicineInUser(medicationId, { lastMissed: missedAt, missedCount: currentMisses + 1 });
        }
        toast({ title: `Medication missed${med ? `: ${med.medicineName}` : ''}`, description: 'Try to take it as soon as you remember, or skip if it\'s close to the next dose.', variant: 'destructive' });
      } catch (ex) {
        console.error(ex);
        toast({ title: 'Error', description: 'Failed to mark medication as missed', variant: 'destructive' });
      }
    })();
  };

  const getFrequencyDisplay = (med: Medication) => {
    if (med.frequency === "daily") {
      return "Daily";
    }
    return med.selectedDays?.join(", ") || "Custom days";
  };

  const getDeleteButton = (id: string) => {
    return (
      <Button
        size="sm"
        variant="outline"
        onClick={async () => {
          try {
            if (!confirm('Are you sure to delete this medication?')) return;
            await callApi<any>(API_ENDPOINTS.medicineReminder.deleteMedicineReminder, 'DELETE', { medicineId: Number(id) }, { withCredentials: true });
            setMedications(prev => prev.filter(m => m.id !== id));
            if (userCtx?.removeMedicineFromUser) {
              userCtx.removeMedicineFromUser(id);
            }
            toast({ title: 'Medication Deleted', description: 'The medication has been deleted successfully.' });
          } catch (ex) {
            console.log(ex);
            toast({ title: 'Error', description: 'Failed to delete medication', variant: 'destructive' });
          }
        }}
        className="flex items-center cursor-pointer gap-2"
      >
        <Trash2Icon />
      </Button>
    );
  }

  const fetchEvents = async (medicineId: string) => {
    try {
      const resp = await callApi<MedicineEvent[]>(`${API_ENDPOINTS.medicineReminder.events}?medicineId=${medicineId}`, 'GET', undefined, { withCredentials: true });
      setEventsMap(prev => ({ ...prev, [medicineId]: resp }));
    } catch (ex) {
      console.error('Failed to fetch events', ex);
      toast({ title: 'Error', description: 'Failed to fetch history', variant: 'destructive' });
    }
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
                      <Badge variant="outline" className="bg-destructive/10 text-destructive">
                        {medication.missedCount ? `Missed: ${medication.missedCount}` : 'No Misses'}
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
                      <Button size="sm" variant="outline" onClick={async () => {
                          const open = !!historyOpen[medication.id];
                          if (!open && !eventsMap[medication.id]) {
                            await fetchEvents(medication.id);
                          }
                          setHistoryOpen(prev => ({ ...prev, [medication.id]: !open }));
                        }}>
                          <Clock></Clock> History
                        </Button>
                      {getDeleteButton(medication.id)}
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

                      {/* History toggle and list */}
                      <div className="pt-2">
                        {historyOpen[medication.id] && (
                          <div className="mt-2 space-y-2 border p-2 rounded-md max-h-48 overflow-y-auto">
                            {(eventsMap[medication.id] ?? []).length === 0 ? (
                              <div className="text-sm text-muted-foreground">No history available</div>
                            ) : (
                              (eventsMap[medication.id] ?? []).map(evt => (
                                <div key={evt.eventId} className="flex items-center justify-between text-sm">
                                  <div>
                                    <span className="font-medium">{evt.type.charAt(0).toUpperCase() + evt.type.slice(1)}</span>
                                    <div className="text-muted-foreground">{format(new Date(evt.eventAt), "PPP p")}</div>
                                    {evt.note && <div className="text-muted-foreground">{evt.note}</div>}
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        )}
                      </div>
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