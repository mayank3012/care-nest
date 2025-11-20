import { useEffect, useState } from 'react';
import { callApi } from '../../services/genericApi';
import { API_ENDPOINTS } from '../../config/config';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { useToast } from '../../hooks/use-toast';
import { BackButton } from '@/components/shared/BackButton';

const Notifications = () => {
  const [alerts, setAlerts] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    (async () => {
      try {
        const a = await callApi<any[]>(API_ENDPOINTS.alerts.get, 'GET', undefined, { withCredentials: true });
        setAlerts(a || []);
        const r = await callApi<any[]>(API_ENDPOINTS.caregiverRequests.received, 'GET', undefined, { withCredentials: true });
        setRequests(r || []);
      } catch (ex) {
        console.error(ex);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleMarkSeen = async (alertId: number) => {
    try {
      await callApi(API_ENDPOINTS.alerts.markSeen(alertId), 'POST', undefined, { withCredentials: true });
      setAlerts(prev => prev.map(a => a.alertId === alertId ? { ...a, seen: true } : a));
    } catch (ex) {
      console.error('Failed to mark seen', ex);
    }
  };

  const handleAccept = async (id: number) => {
    try {
      const resp = await callApi<any>(API_ENDPOINTS.caregiverRequests.accept(id), 'POST', undefined, { withCredentials: true });
      // if server returned updated request, use it; otherwise fallback to local status update
      if (resp) {
        setRequests(prev => prev.map(r => r.requestId === id ? resp : r));
      } else {
        setRequests(prev => prev.map(r => r.requestId === id ? { ...r, status: 'accepted' } : r));
      }
      toast({ title: 'Request accepted' });
    } catch (ex) {
      toast({ title: 'Error', description: 'Failed to accept request', variant: 'destructive' });
    }
  };

  const handleReject = async (id: number) => {
    try {
      const resp = await callApi<any>(API_ENDPOINTS.caregiverRequests.reject(id), 'POST', undefined, { withCredentials: true });
      if (resp) {
        setRequests(prev => prev.map(r => r.requestId === id ? resp : r));
      } else {
        setRequests(prev => prev.map(r => r.requestId === id ? { ...r, status: 'rejected' } : r));
      }
      toast({ title: 'Request rejected' });
    } catch (ex) {
      toast({ title: 'Error', description: 'Failed to reject request', variant: 'destructive' });
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <BackButton title="Notifications" to="/home" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-4">
          <h2 className="font-medium mb-2">Alerts</h2>
          {loading ? <div>Loading...</div> : (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {alerts.length ? alerts.map(a => (
                <div key={a.alertId} className="border-b pb-2">
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex-1">
                      <div className="text-sm">{a.message}</div>
                      <div className="text-xs text-muted-foreground mt-1">{new Date(a.createdAt).toLocaleString()}</div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      {!a.seen ? (
                        <Button size="sm" onClick={() => handleMarkSeen(a.alertId)}>Mark seen</Button>
                      ) : (
                        <div className="text-xs text-muted-foreground">Seen</div>
                      )}
                    </div>
                  </div>
                </div>
              )) : <div className="text-muted-foreground">No alerts</div>}
            </div>
          )}
        </Card>

        <Card className="p-4">
          <h2 className="font-medium mb-2">Caregiver Requests</h2>
          {loading ? <div>Loading...</div> : (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {requests.length ? requests.map(r => (
                <div key={r.requestId} className="border-b pb-2">
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="font-medium">{r.requester?.name}</div>
                      <div className="text-sm text-muted-foreground">Requested at {new Date(r.createdAt).toLocaleString()}</div>
                    </div>
                    <div>
                      {r.status === 'pending' ? (
                        <div className="flex gap-2">
                          <Button size="sm" onClick={() => handleAccept(r.requestId)}>Accept</Button>
                          <Button size="sm" variant="outline" onClick={() => handleReject(r.requestId)}>Reject</Button>
                        </div>
                      ) : (
                        <div className="text-sm text-muted-foreground">{r.status}</div>
                      )}
                    </div>
                  </div>
                </div>
              )) : <div className="text-muted-foreground">No caregiver requests</div>}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default Notifications;
