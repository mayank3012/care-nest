import { useState } from "react";
import { Card } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { callApi } from "../../services/genericApi";
import { API_ENDPOINTS } from "../../config/config";
import { useToast } from "../../hooks/use-toast";
import { BackButton } from "@/components/shared/BackButton";
import { useUser } from "@/context/providers/user.provider";

const RequestCaregiver = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [found, setFound] = useState<any | null>(null);
  const user = useUser();
  const { toast } = useToast();

  const handleSearch = async () => {
    setLoading(true);
    try {
      // fetch all users and find by email (lightweight approach for prototype)
      const resp = await callApi<any>('api/users/getUserByEmail', 'POST', {email}, { withCredentials: true });
      if (resp && resp.user) {
        setFound({...resp.user, alreadyAccepted: user?.seniors?.some(s => s.userId === resp.user.userId) });
      } else {
        setFound(null);
        toast({ title: 'Error', description: 'User not found', variant: 'destructive' });
      }
    } catch (ex) {
      console.log(ex);
      toast({ title: 'Error', description: 'Failed to search users', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const handleRequest = async () => {
    if (!found) return;
    try {
      setLoading(true);
      await callApi(API_ENDPOINTS.user.requestCaregiver, 'POST', { seniorId: Number(found.userId) }, { withCredentials: true });
      toast({ title: 'Request sent', description: 'The senior will be notified.' });
      setFound(null);
      setEmail('');
    } catch (ex) {
      toast({ title: 'Error', description: 'Failed to send request', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <BackButton title="Request to be a caregiver" to="/caregiver" />

      <Card className="p-4 mb-4">
        <label className="block text-sm font-medium text-gray-700">Senior email</label>
        <div className="flex gap-2 mt-2">
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="enter senior's email" className="border rounded px-3 py-2 flex-1" />
          <Button onClick={handleSearch} disabled={!email || loading}>{loading ? 'Searching...' : 'Search'}</Button>
        </div>
      </Card>

      {found && (
        <Card className="p-4">
          <h2 className="font-medium text-lg">Found</h2>
          <div className="mt-2 text-sm text-muted-foreground">{found.name} • {found.email}</div>
          <div className="mt-4">
            {found.alreadyAccepted ? (
              <div className="text-sm text-green-600 font-medium mb-2">You are already a caregiver for this senior.</div>
            ) : <Button onClick={handleRequest} disabled={loading}>{loading ? 'Sending...' : 'Request to be caregiver'}</Button>}
            
          </div>
        </Card>
      )}

      {!found && !loading && (
        <div className="text-sm text-muted-foreground mt-2">You can search seniors by their registered email and send them a caregiver request.</div>
      )}
    </div>
  );
};

export default RequestCaregiver;
