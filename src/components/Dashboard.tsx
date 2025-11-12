import { useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Alert, AlertDescription } from './ui/alert';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { AlertTriangle, TrendingUp, TrendingDown, Activity, CheckCircle } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import type { SymptomEntry, VitalEntry, MedicationEntry, WoundEntry } from '../App';

interface DashboardProps {
  symptoms: SymptomEntry[];
  vitals: VitalEntry[];
  medications: MedicationEntry[];
  wounds: WoundEntry[];
}

interface RiskAssessment {
  score: number;
  level: 'Low' | 'Moderate' | 'High' | 'Critical';
  factors: string[];
  recommendations: string[];
}

export function Dashboard({ symptoms, vitals, medications, wounds }: DashboardProps) {
  // AI-powered risk assessment algorithm
  const riskAssessment = useMemo((): RiskAssessment => {
    let score = 0;
    const factors: string[] = [];
    const recommendations: string[] = [];

    // Analyze symptoms
    const recentSymptoms = symptoms.filter(s => {
      const date = new Date(s.date);
      const now = new Date();
      return (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24) <= 7;
    });

    if (recentSymptoms.length > 0) {
      const avgSeverity = recentSymptoms.reduce((sum, s) => sum + s.severity, 0) / recentSymptoms.length;
      score += avgSeverity * 10;
      
      if (avgSeverity > 7) {
        factors.push('High symptom severity reported');
        recommendations.push('Schedule urgent consultation with healthcare provider');
      }

      const symptomCount = new Set(recentSymptoms.flatMap(s => s.symptoms)).size;
      if (symptomCount > 5) {
        score += 15;
        factors.push(`Multiple symptoms (${symptomCount}) reported in past week`);
      }
    }

    // Analyze vitals
    const recentVitals = vitals.slice(-7);
    if (recentVitals.length > 0) {
      const latestVital = recentVitals[recentVitals.length - 1];
      
      if (latestVital.temperature > 38.3 || latestVital.temperature < 35.5) {
        score += 20;
        factors.push(`Abnormal temperature: ${latestVital.temperature}°C`);
        recommendations.push('Monitor temperature closely and seek medical attention if it persists');
      }

      if (latestVital.heartRate > 100 || latestVital.heartRate < 60) {
        score += 15;
        factors.push(`Abnormal heart rate: ${latestVital.heartRate} bpm`);
      }

      if (latestVital.oxygenLevel < 95) {
        score += 25;
        factors.push(`Low oxygen saturation: ${latestVital.oxygenLevel}%`);
        recommendations.push('Immediate medical attention recommended for low oxygen levels');
      }

      // Check for trend in weight
      if (recentVitals.length >= 3) {
        const weightChange = recentVitals[recentVitals.length - 1].weight - recentVitals[0].weight;
        if (Math.abs(weightChange) > 5) {
          score += 10;
          factors.push(`Significant weight change: ${weightChange > 0 ? '+' : ''}${weightChange.toFixed(1)} kg`);
        }
      }
    }

    // Analyze medication adherence
    const todayMeds = medications.filter(m => m.date === new Date().toISOString().split('T')[0]);
    const adherenceRate = todayMeds.length > 0 
      ? (todayMeds.filter(m => m.taken).length / todayMeds.length) * 100 
      : 100;

    if (adherenceRate < 80) {
      score += 15;
      factors.push(`Low medication adherence: ${adherenceRate.toFixed(0)}%`);
      recommendations.push('Improve medication adherence - consider setting reminders');
    }

    // Analyze wounds
    const activeWounds = wounds.filter(w => {
      const date = new Date(w.date);
      const now = new Date();
      return (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24) <= 14;
    });

    if (activeWounds.length > 0) {
      score += activeWounds.length * 8;
      factors.push(`${activeWounds.length} active wound(s) requiring monitoring`);
      
      const severeWounds = activeWounds.filter(w => 
        w.aiAnalysis?.severity === 'Moderate' || w.aiAnalysis?.severity === 'Severe'
      );
      
      if (severeWounds.length > 0) {
        score += 15;
        recommendations.push('Consult wound care specialist for non-healing wounds');
      }
    }

    // Determine risk level
    let level: RiskAssessment['level'];
    if (score >= 70) level = 'Critical';
    else if (score >= 50) level = 'High';
    else if (score >= 30) level = 'Moderate';
    else level = 'Low';

    // Add general recommendations based on level
    if (level === 'Low' && recommendations.length === 0) {
      recommendations.push('Continue current care plan and monitoring');
      recommendations.push('Maintain healthy lifestyle habits');
    }

    if (factors.length === 0) {
      factors.push('No significant risk factors detected');
    }

    return { score: Math.min(score, 100), level, factors, recommendations };
  }, [symptoms, vitals, medications, wounds]);

  // Prepare chart data
  const vitalsChartData = vitals.slice(-7).map(v => ({
    date: new Date(v.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    temperature: v.temperature,
    heartRate: v.heartRate,
    oxygen: v.oxygenLevel,
  }));

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'Low': return 'text-emerald-700 bg-gradient-to-br from-emerald-50 to-green-100 border-emerald-300';
      case 'Moderate': return 'text-amber-700 bg-gradient-to-br from-amber-50 to-yellow-100 border-amber-300';
      case 'High': return 'text-orange-700 bg-gradient-to-br from-orange-50 to-red-100 border-orange-300';
      case 'Critical': return 'text-red-700 bg-gradient-to-br from-red-50 to-pink-100 border-red-400';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getRiskBadgeColor = (level: string) => {
    switch (level) {
      case 'Low': return 'bg-gradient-to-r from-emerald-500 to-green-500 hover:from-emerald-600 hover:to-green-600';
      case 'Moderate': return 'bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600';
      case 'High': return 'bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600';
      case 'Critical': return 'bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="space-y-6">
      {/* Risk Assessment Card */}
      <Card className={`border-2 ${getRiskColor(riskAssessment.level)}`}>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Hospital Admission Risk Assessment
              </CardTitle>
              <CardDescription>AI-powered predictive analysis based on your health data</CardDescription>
            </div>
            <Badge className={getRiskBadgeColor(riskAssessment.level)}>
              {riskAssessment.level} Risk
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="flex justify-between items-center mb-2">
              <span>Risk Score</span>
              <span>{riskAssessment.score.toFixed(0)}/100</span>
            </div>
            <Progress value={riskAssessment.score} className="h-3" />
          </div>

          <div>
            <h4 className="mb-2">Risk Factors Identified:</h4>
            <ul className="space-y-1">
              {riskAssessment.factors.map((factor, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <Activity className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  <span className="text-sm">{factor}</span>
                </li>
              ))}
            </ul>
          </div>

          {riskAssessment.recommendations.length > 0 && (
            <Alert>
              <AlertDescription>
                <h4 className="mb-2">Recommendations:</h4>
                <ul className="space-y-1">
                  {riskAssessment.recommendations.map((rec, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                      <span className="text-sm">{rec}</span>
                    </li>
                  ))}
                </ul>
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-gradient-to-br from-purple-50 to-indigo-100 border-purple-200">
          <CardHeader className="pb-3">
            <CardDescription className="text-purple-700">Recent Symptoms</CardDescription>
            <CardTitle className="text-purple-900">{symptoms.filter(s => {
              const date = new Date(s.date);
              const now = new Date();
              return (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24) <= 7;
            }).length}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-purple-600">Last 7 days</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-rose-50 to-pink-100 border-rose-200">
          <CardHeader className="pb-3">
            <CardDescription className="text-rose-700">Latest Temperature</CardDescription>
            <CardTitle className="text-rose-900">
              {vitals.length > 0 ? `${vitals[vitals.length - 1].temperature}°C` : 'No data'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-1 text-sm">
              {vitals.length >= 2 && vitals[vitals.length - 1].temperature > vitals[vitals.length - 2].temperature ? (
                <>
                  <TrendingUp className="h-4 w-4 text-red-500" />
                  <span className="text-red-500">Increasing</span>
                </>
              ) : vitals.length >= 2 ? (
                <>
                  <TrendingDown className="h-4 w-4 text-emerald-500" />
                  <span className="text-emerald-500">Decreasing</span>
                </>
              ) : (
                <span className="text-rose-600">No trend data</span>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-cyan-50 to-blue-100 border-cyan-200">
          <CardHeader className="pb-3">
            <CardDescription className="text-cyan-700">Medication Adherence</CardDescription>
            <CardTitle className="text-cyan-900">
              {medications.length > 0 
                ? `${((medications.filter(m => m.taken).length / medications.length) * 100).toFixed(0)}%`
                : 'No data'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-cyan-600">Overall compliance</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-amber-50 to-orange-100 border-amber-200">
          <CardHeader className="pb-3">
            <CardDescription className="text-amber-700">Active Wounds</CardDescription>
            <CardTitle className="text-amber-900">{wounds.filter(w => {
              const date = new Date(w.date);
              const now = new Date();
              return (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24) <= 14;
            }).length}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-amber-600">Being monitored</div>
          </CardContent>
        </Card>
      </div>

      {/* Vitals Trends Chart */}
      {vitalsChartData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Vital Signs Trends</CardTitle>
            <CardDescription>Last 7 recorded measurements</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={vitalsChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="temperature" stroke="#ef4444" name="Temperature (°C)" />
                  <Line type="monotone" dataKey="heartRate" stroke="#3b82f6" name="Heart Rate (bpm)" />
                  <Line type="monotone" dataKey="oxygen" stroke="#10b981" name="Oxygen (%)" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}