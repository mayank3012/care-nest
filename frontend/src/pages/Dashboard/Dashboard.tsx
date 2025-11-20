import React, { useEffect, useState } from 'react';
import DashboardCard from '../../components/DashboardCard';
import { callApi } from '../../services/genericApi';
import { API_ENDPOINTS } from '../../config/config';
import { format, subDays } from 'date-fns';
import { Card } from '../../components/ui/card';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { BackButton } from '@/components/shared/BackButton';

type TimelineEntry = {
  type: string;
  subtype?: string;
  timestamp: string | Date;
  [k: string]: any;
};

const Dashboard = () => {
  const [logs, setLogs] = useState<TimelineEntry[]>([]);
  const [moodData, setMoodData] = useState<Array<{ date: string; mood: number }>>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        const resp = await callApi<any>(API_ENDPOINTS.dashboard.logs, 'GET', undefined, { withCredentials: true });
        if (resp?.entries) setLogs(resp.entries || []);

        // fetch mood logs for last 7 days
        const moods = await callApi<any[]>(API_ENDPOINTS.moods.getMoods, 'GET', undefined, { withCredentials: true });
        const now = new Date();
        const days = Array.from({ length: 7 }).map((_, i) => {
          const d = subDays(now, 6 - i);
          return format(d, 'yyyy-MM-dd');
        });

        // reduce moods by day, average if multiple
        const byDay: Record<string, number[]> = {};
        for (const m of moods || []) {
          const key = format(new Date(m.logDate), 'yyyy-MM-dd');
          byDay[key] = byDay[key] || [];
          byDay[key].push(Number(m.moodLevel));
        }

        const MOOD_MAP: Record<number, string> = {
          1: '😢',
          2: '😠',
          3: '😐',
          4: '🙂',
          5: '😄',
        };

        const chart = days.map(d => {
          const arr = byDay[d] || [];
          const avg = arr.length ? Math.round(arr.reduce((a,b)=>a+b,0)/arr.length) : 0;
          const mood = Number(avg);
          const emoji = mood >=1 && mood <=5 ? MOOD_MAP[mood] : '';
          return { date: format(new Date(d), 'EEE'), mood, emoji };
        });
        setMoodData(chart as any);
      } catch (err) {
        // ignore for now
      } finally {
        setLoading(false);
      }
    };

    fetchAll();
  }, []);

  return (
    <div className="p-6 max-w-6xl mx-auto">
        <div className='pb-8'>
      <BackButton title='Dashboard' to='/Home' />
</div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <DashboardCard title="Medicine Events">
          {loading ? (
            <div>Loading...</div>
          ) : (
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {logs.filter(l => l.type === 'medicine').slice(0,10).map((l, idx) => (
                <div key={idx} className="border-b pb-2">
                  <div className="flex justify-between">
                    <div>
                      <div className="font-medium">{l.medicineName || l.medicineName || 'Medicine'}</div>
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
              {logs.filter(l => l.type === 'appointment').slice(0,10).map((l, idx) => (
                <div key={idx} className="border-b pb-2">
                  <div className="flex justify-between">
                    <div>
                      <div className="font-medium">{l.appointmentName || 'Appointment'}</div>
                      <div className="text-sm text-muted-foreground">{l.appointmentType}</div>
                    </div>
                    <div className="text-sm text-muted-foreground">{new Date(l.timestamp).toLocaleString()}</div>
                  </div>
                </div>
              ))}
              {logs.filter(l => l.type === 'appointment').length === 0 && <div className="text-muted-foreground">No recent appointment logs</div>}
            </div>
          )}
        </DashboardCard>

        <DashboardCard title="Games Played">
          {loading ? (
            <div>Loading...</div>
          ) : (
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {logs.filter(l => l.type === 'game').slice(0,10).map((l, idx) => (
                <div key={idx} className="border-b pb-2">
                  <div className="flex justify-between">
                    <div>
                      <div className="font-medium">{l.subtype || 'Game'}</div>
                      <div className="text-sm text-muted-foreground">Score: {l.score}</div>
                    </div>
                    <div className="text-sm text-muted-foreground">{new Date(l.timestamp).toLocaleString()}</div>
                  </div>
                </div>
              ))}
              {logs.filter(l => l.type === 'game').length === 0 && <div className="text-muted-foreground">No recent games</div>}
            </div>
          )}
        </DashboardCard>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-4">
          <h3 className="font-semibold text-lg mb-3">Mood (last 7 days)</h3>
          <div className="flex gap-2 mb-2">
            {moodData.map((d, i) => (
              <div key={i} className="flex flex-col items-center text-center text-sm">
                <div style={{ fontSize: 20 }}>{(d as any).emoji || '-'}</div>
                <div className="text-muted-foreground">{d.date}</div>
              </div>
            ))}
          </div>
          <div style={{ height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={moodData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis domain={[0, 5]} allowDecimals={false} tickFormatter={(v) => {
                        const map: Record<number,string> = {1:'😢',2:'😠',3:'😐',4:'🙂',5:'😄'};
                        return map[v as number] || '';
                      }} />
                      <Tooltip content={({payload, label}) => {
                        if (!payload || !payload.length) return null;
                        const item = payload[0];
                        const emoji = item.payload?.emoji || '';
                        const val = item.value ?? '';
                        return (
                          <div className="bg-background border border-border p-2 rounded text-sm">
                            <div className="font-medium">{label}</div>
                            <div className="flex items-center gap-2 mt-1">
                              <div style={{fontSize:20}}>{emoji}</div>
                              <div className="text-muted-foreground">Mood: {val}</div>
                            </div>
                          </div>
                        );
                      }} />
                      <Line type="monotone" dataKey="mood" stroke="#8884d8" strokeWidth={3} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-4">
          <h3 className="font-semibold text-lg mb-3">Recent Activity</h3>
          <div className="space-y-2 max-h-72 overflow-y-auto">
            {logs.slice(0, 20).map((l, idx) => (
              <div key={idx} className="flex justify-between border-b pb-2">
                <div>
                  <div className="font-medium">{l.type.charAt(0).toUpperCase() + l.type.slice(1)}</div>
                  <div className="text-sm text-muted-foreground">{l.subtype || ''}</div>
                </div>
                <div className="text-sm text-muted-foreground">{new Date(l.timestamp).toLocaleString()}</div>
              </div>
            ))}
            {logs.length === 0 && <div className="text-muted-foreground">No recent activity</div>}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;

