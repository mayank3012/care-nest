import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Card } from "../../components/ui/card";
import DashboardCard from '../../components/DashboardCard';
import { Button } from "../../components/ui/button";
import { callApi } from "../../services/genericApi";
import { API_ENDPOINTS } from "../../config/config";
import { useToast } from "../../hooks/use-toast";
import { BackButton } from '@/components/shared/BackButton';
import { format, subDays } from 'date-fns';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import RiskPredictionCard from "@/components/PredictionCard";

interface IRiskPrediction {risk:"Low"|"Medium"|"High", risk_code: number, confidence_scores: {High:number, Low:number, Medium: number}}

const SeniorDetails = () => {
  const { id } = useParams();
  const [senior, setSenior] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [logs, setLogs] = useState<any[]>([]);
  const [medSummaries, setMedSummaries] = useState<Record<string, any>>({});
  const [currentUser, setCurrentUser] = useState<any | null>(null);
  const [riskPrediction, setRiskPrediction] = useState<IRiskPrediction | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const me = await callApi<any>(API_ENDPOINTS.user.profile, 'GET', undefined, { withCredentials: true });
        if (me && me.user) setCurrentUser(me.user);
      } catch (err) {
        // ignore
      }
    })();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const resp = await callApi<any>(`${API_ENDPOINTS.user.getById}/${id}`, 'GET', undefined, { withCredentials: true });
        if (resp && resp.user) {
          setSenior(resp.user);

          // build recent activity: appointments + medicine events
          const tempLogs: any[] = [];
          if (resp.user.appointments) {
            for (const a of resp.user.appointments) {
              tempLogs.push({ type: 'appointment', appointmentName: a.name, appointmentType: a.type, timestamp: a.appointmentDate });
            }
          }

          // fetch all medicine events for the senior in one call and build summaries
          const medSummaryMap: Record<string, any> = {};
          try {
            const ev = await callApi<any[]>(`${API_ENDPOINTS.medicineReminder.eventsByUser}?asUserId=${resp.user.userId}`, 'GET', undefined, { withCredentials: true });
            const events = ev || [];
            // events include medicine when returned from the server
            for (const e of events) {
              const medId = e.medicineId || e.medicine?.id;
              const medName = e.medicine?.medicineName || (resp.user.medicineReminders?.find((mm: any) => mm.id === medId)?.medicineName) || 'Medicine';
              tempLogs.push({ type: 'medicine', medicineName: medName, medicineId: medId, subtype: e.type, note: e.note, timestamp: e.eventAt });

              const key = String(medId);
              medSummaryMap[key] = medSummaryMap[key] || { takenCount: 0, missedCount: 0, lastTaken: null, lastMissed: null, medicineName: medName };
              if (e.type === 'taken') {
                medSummaryMap[key].takenCount += 1;
                if (!medSummaryMap[key].lastTaken || new Date(e.eventAt) > new Date(medSummaryMap[key].lastTaken)) medSummaryMap[key].lastTaken = e.eventAt;
              } else if (e.type === 'missed') {
                medSummaryMap[key].missedCount += 1;
                if (!medSummaryMap[key].lastMissed || new Date(e.eventAt) > new Date(medSummaryMap[key].lastMissed)) medSummaryMap[key].lastMissed = e.eventAt;
              }
            }
          } catch (err) {
            // ignore: leave medSummaryMap empty
          }
          setMedSummaries(medSummaryMap);

          // compute features for ML prediction using 30-day averages
          try {
            const now = new Date();
            const thirtyDaysAgo = subDays(now, 30);

            // -------------------------
            // 1. Game Score (0–100)
            // -------------------------
            let avgGameScore = 0;
            if (resp.user.games?.length) {
              const last30Games = resp.user.games.filter(
                (g: any) => new Date(g.playedAt) >= thirtyDaysAgo
              );

              if (last30Games.length) {
                avgGameScore = last30Games.reduce((s: number, g: any) => s + Number(g.score || 0), 0)
                  / last30Games.length;
                // DO NOT MULTIPLY BY 10
                avgGameScore = Math.round(avgGameScore); // keep 0-100 range
              }
            }

            // -------------------------
            // 2. Mood Score (1–5)
            // -------------------------
            let avgMoodLevel = 0;
            if (resp.user.moods?.length) {
              const last30Moods = resp.user.moods.filter(
                (m: any) => new Date(m.logDate) >= thirtyDaysAgo
              );

              if (last30Moods.length) {
                avgMoodLevel = last30Moods.reduce((s: number, m: any) => s + Number(m.moodLevel || 0), 0)
                  / last30Moods.length;
                avgMoodLevel = Math.max(1, Math.min(5, avgMoodLevel));  // keep in 1–5
              }
            }

            // -------------------------
            // 3. Missed Reminders Count (0–10)
            // -------------------------
            let missedRemindersLast30 = 0;
            try {
              const ev = await callApi<any[]>(
                `${API_ENDPOINTS.medicineReminder.eventsByUser}?asUserId=${resp.user.userId}`,
                'GET',
                undefined,
                { withCredentials: true }
              );
              const events = ev || [];
              missedRemindersLast30 = events.filter(
                (e: any) => e.type === 'missed' && new Date(e.eventAt) >= thirtyDaysAgo
              ).length;

              // Keep expected range 0–10+
              missedRemindersLast30 = Math.min(missedRemindersLast30, 10);
            } catch (_) { }

            // -------------------------
            // 4. Sleep Hours (3–10)
            // -------------------------
            let avgSleepHours = 0;
            if (resp.user.moods?.length) {
              const last30Moods = resp.user.moods.filter(
                (m: any) => new Date(m.logDate) >= thirtyDaysAgo
              );
              const sleepVals = last30Moods
                .map((m: any) => Number(m.sleepHours || 0))
                .filter((v: number) => v >= 3 && v <= 12);

              if (sleepVals.length) {
                avgSleepHours = sleepVals.reduce((a: number, b: number) => a + b, 0)
                  / sleepVals.length;
                avgSleepHours = Math.min(Math.max(avgSleepHours, 3), 10);
              }
            }
            const result = await fetch("http://localhost:8000/predict", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                GameScore: avgGameScore,
                MissedReminders: missedRemindersLast30,
                SleepHours: avgSleepHours,
                MoodScore: avgMoodLevel
              })
            });
            const data = await result.json();
            console.log(data);
            if (data && (data as IRiskPrediction)) setRiskPrediction((data as IRiskPrediction));
          } catch (err) {
            // ignore ML errors — don't block page
          }

          // sort logs desc
          tempLogs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
          setLogs(tempLogs);
        }
      } catch (e) {
        // ignore
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  if (loading) return <div className="p-6">Loading...</div>;

  if (!senior) return <div className="p-6">Senior not found</div>;

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className='pb-8'>
        <BackButton title={senior.name || 'Senior'} to="/caregiver" />
      </div>
      <div className="mb-6 flex items-center justify-between">
        <RiskPredictionCard
        risk={riskPrediction?.risk || "Low"}
        scores={riskPrediction?.confidence_scores}
  ></RiskPredictionCard>  
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <DashboardCard title="Medicine Events">
          {loading ? (
            <div>Loading...</div>
          ) : (
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {logs.filter(l => l.type === 'medicine').slice(0, 10).map((l, idx) => (
                <div key={idx} className="border-b pb-2">
                  <div className="flex justify-between">
                    <div>
                      <div className="font-medium">{l.medicineName || 'Medicine'}</div>
                      <div className="text-sm text-muted-foreground">{l.subtype}</div>
                    </div>
                    <div className="text-sm text-muted-foreground">{new Date(l.timestamp).toLocaleString()}</div>
                  </div>
                  {l.note ? <div className="text-sm text-muted-foreground mt-1">{l.note}</div> : null}
                </div>
              ))}
              {logs.filter(l => l.type === 'medicine').length === 0 && <div className="text-muted-foreground">No recent medicine events</div>}
            </div>
          )}
        </DashboardCard>

        <DashboardCard title="Appointments">
          {loading ? (
            <div>Loading...</div>
          ) : (
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {senior.appointments && senior.appointments.length ? (
                senior.appointments.map((a: any, idx: number) => (
                  <div key={a.id || idx} className="border-b pb-2">
                    <div className="flex justify-between">
                      <div>
                        <div className="font-medium">{a.name || 'Appointment'}</div>
                        <div className="text-sm text-muted-foreground">{a.type}</div>
                      </div>
                      <div className="text-sm text-muted-foreground">{new Date(a.appointmentDate).toLocaleString()}</div>
                    </div>
                  </div>
                ))
              ) : <div className="text-muted-foreground">No upcoming appointment logs</div>}
            </div>
          )}
        </DashboardCard>

        <DashboardCard title="Games Played">
          {loading ? (
            <div>Loading...</div>
          ) : (
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {senior.games && senior.games.length ? (
                senior.games.slice(0, 10).map((g: any) => (
                  <div key={g.gameId} className="border-b pb-2">
                    <div className="flex justify-between">
                      <div>
                        <div className="font-medium">{g.gameType || 'Game'}</div>
                        <div className="text-sm text-muted-foreground">Score: {g.score}</div>
                      </div>
                      <div className="text-sm text-muted-foreground">{new Date(g.playedAt).toLocaleString()}</div>
                    </div>
                  </div>
                ))
              ) : <div className="text-muted-foreground">No recent games</div>}
            </div>
          )}
        </DashboardCard>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-4">
          <h3 className="font-semibold text-lg mb-3">Mood (last 7 days)</h3>
          <div className="mb-3">
            <div className="flex gap-2 mb-2">
              {/* show emojis across the top */}
              {(() => {
                const now = new Date();
                const days = Array.from({ length: 7 }).map((_, i) => {
                  const d = subDays(now, 6 - i);
                  return format(d, 'yyyy-MM-dd');
                });

                const byDay: Record<string, number[]> = {};
                for (const m of (senior.moods || [])) {
                  const key = format(new Date(m.logDate), 'yyyy-MM-dd');
                  byDay[key] = byDay[key] || [];
                  byDay[key].push(Number(m.moodLevel));
                }

                const MOOD_MAP: Record<number, string> = { 1: '😢', 2: '😠', 3: '😐', 4: '🙂', 5: '😄' };
                return days.map((d, i) => {
                  const arr = byDay[d] || [];
                  const avg = arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 0;
                  const emoji = avg >= 1 && avg <= 5 ? MOOD_MAP[avg] : '-';
                  return <div key={d} className="flex flex-col items-center text-center text-sm"><div style={{ fontSize: 20 }}>{emoji}</div><div className="text-muted-foreground">{format(new Date(d), 'EEE')}</div></div>;
                });
              })()}
            </div>
          </div>
          <div style={{ height: 160 }}>
            <ResponsiveContainer width="100%" height="100%">
              {(() => {
                // build chart data
                const now = new Date();
                const days = Array.from({ length: 7 }).map((_, i) => {
                  const d = subDays(now, 6 - i);
                  return format(d, 'yyyy-MM-dd');
                });
                const byDay: Record<string, number[]> = {};
                for (const m of (senior.moods || [])) {
                  const key = format(new Date(m.logDate), 'yyyy-MM-dd');
                  byDay[key] = byDay[key] || [];
                  byDay[key].push(Number(m.moodLevel));
                }
                const chart = days.map(d => {
                  const arr = byDay[d] || [];
                  const avg = arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 0;
                  const emoji = avg >= 1 && avg <= 5 ? ({ 1: '😢', 2: '😠', 3: '😐', 4: '🙂', 5: '😄' }[avg]) : '';
                  return { date: format(new Date(d), 'EEE'), mood: avg, emoji };
                });
                return (
                  <LineChart data={chart} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis domain={[0, 5]} allowDecimals={false} tickFormatter={(v) => { const map: Record<number, string> = { 1: '😢', 2: '😠', 3: '😐', 4: '🙂', 5: '😄' }; return map[v as number] || ''; }} />
                    <Tooltip content={({ payload, label }) => {
                      if (!payload || !payload.length) return null;
                      const item = payload[0];
                      const emoji = item.payload?.emoji || '';
                      const val = item.value ?? '';
                      return (
                        <div className="bg-background border border-border p-2 rounded text-sm">
                          <div className="font-medium">{label}</div>
                          <div className="flex items-center gap-2 mt-1">
                            <div style={{ fontSize: 20 }}>{emoji}</div>
                            <div className="text-muted-foreground">Mood: {val}</div>
                          </div>
                        </div>
                      );
                    }} />
                    <Line type="monotone" dataKey="mood" stroke="#8884d8" strokeWidth={3} dot={{ r: 3 }} />
                  </LineChart>
                );
              })()}
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="p-4">
          <h3 className="font-semibold text-lg mb-3">Recent Activity</h3>
          <div className="space-y-2 max-h-72 overflow-y-auto">
            {logs.length ? logs.map((l, idx) => (
              <div key={idx} className="flex justify-between border-b pb-2">
                <div>
                  <div className="font-medium">{l.type.charAt(0).toUpperCase() + l.type.slice(1)}</div>
                  <div className="text-sm text-muted-foreground">{l.type === 'medicine' ? `${l.medicineName} • ${l.subtype}` : l.subtype || ''}</div>
                  {l.note ? <div className="text-sm text-muted-foreground">{l.note}</div> : null}
                  {l.type === 'game' ? <div className="text-sm text-muted-foreground">Score: {l.score}</div> : null}
                </div>
                <div className="text-sm text-muted-foreground">{new Date(l.timestamp).toLocaleString()}</div>
              </div>
            )) : <div className="text-muted-foreground">No recent activity</div>}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default SeniorDetails;
