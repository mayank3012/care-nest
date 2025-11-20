import { AlertTriangle, CheckCircle, Activity } from "lucide-react";

interface RiskPredictionCardProps {
  risk: "Low" | "Medium" | "High";
  scores?: {
    Low: number;
    Medium: number;
    High: number;
  };
  lastUpdated?: string;
}

export default function RiskPredictionCard({
  risk,
  scores,
  lastUpdated
}: RiskPredictionCardProps) {

  // Color mapping
  const colors = {
    Low: "bg-green-100 text-green-800 border-green-300",
    Medium: "bg-yellow-100 text-yellow-800 border-yellow-300",
    High: "bg-red-100 text-red-800 border-red-300",
  };

  const icons = {
    Low: <CheckCircle className="w-7 h-7 text-green-700" />,
    Medium: <Activity className="w-7 h-7 text-yellow-700" />,
    High: <AlertTriangle className="w-7 h-7 text-red-700" />,
  };

  return (
    <div className="w-full max-w-md mx-auto rounded-xl border shadow-sm p-5 bg-white">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-900">Cognitive Risk Status</h2>
        {icons[risk]}
      </div>

      {/* Risk Badge */}
      <div className={`inline-block px-4 py-2 rounded-lg border text-lg font-medium ${colors[risk]}`}>
        {risk} Risk
      </div>

      {/* Confidence Scores */}
      {scores && (
        <div className="mt-4">
          <h3 className="text-sm font-semibold text-gray-600 mb-2">Confidence Scores</h3>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Low Risk:</span>
              <span>{(scores.Low * 100).toFixed(1)}%</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Medium Risk:</span>
              <span>{(scores.Medium * 100).toFixed(1)}%</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>High Risk:</span>
              <span>{(scores.High * 100).toFixed(1)}%</span>
            </div>
          </div>
        </div>
      )}

      {/* Last Updated */}
      {lastUpdated && (
        <p className="text-xs text-gray-500 mt-4 text-right">
          Updated: {lastUpdated}
        </p>
      )}
    </div>
  );
}
