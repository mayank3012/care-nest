import { useEffect, useState } from "react";
import { Card } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { callApi } from "../../services/genericApi";
import { API_ENDPOINTS } from "../../config/config";
import { useNavigate } from "react-router-dom";

const CaregiverHome = () => {
  const [user, setUser] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      try {
        const resp = await callApi<any>(API_ENDPOINTS.user.profile, 'GET', undefined, { withCredentials: true });
        if (resp && resp.user) setUser(resp.user);
      } catch (e) {
        // ignore
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-semibold mb-4">Caregiver Home</h1>

      {loading ? (
        <div>Loading...</div>
      ) : (
        <div className="space-y-4">
          <Card className="p-4">
            <h2 className="font-medium text-lg">Your Profile</h2>
            <div className="text-sm text-muted-foreground mt-2">{user?.name}</div>
            <div className="text-sm text-muted-foreground">{user?.email}</div>
            <div className="mt-3">
              <Button onClick={() => navigate('/caregiver/request')}>Request to be caregiver for someone</Button>
            </div>
          </Card>

          <Card className="p-4">
            <h2 className="font-medium text-lg">Assigned Seniors</h2>
            <div className="mt-2 space-y-2">
              {user?.seniors && user.seniors.length ? (
                user.seniors.map((s: any) => (
                  <div key={s.userId} className="flex items-center justify-between border-b pb-2">
                    <div>
                      <div className="font-medium">{s.name}</div>
                      <div className="text-sm text-muted-foreground">{s.email} {s.mobile ? `• ${s.mobile}` : ''}</div>
                    </div>
                    <div>
                      <Button size="sm" onClick={() => navigate(`/caregiver/senior/${s.userId}`)}>View</Button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-muted-foreground">You have no assigned seniors yet.</div>
              )}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default CaregiverHome;
