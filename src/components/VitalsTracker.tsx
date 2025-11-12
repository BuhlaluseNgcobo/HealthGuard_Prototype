import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Trash2, TrendingUp, TrendingDown, Activity, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';
import type { VitalEntry } from '../App';

interface VitalsTrackerProps {
  vitals: VitalEntry[];
  setVitals: (vitals: VitalEntry[]) => void;
}

export function VitalsTracker({ vitals, setVitals }: VitalsTrackerProps) {
  const [temperature, setTemperature] = useState('37.0');
  const [weight, setWeight] = useState('70.0');
  const [bloodPressure, setBloodPressure] = useState('120/80');
  const [heartRate, setHeartRate] = useState('75');
  const [oxygenLevel, setOxygenLevel] = useState('98');
  const [error, setError] = useState('');

  const validateInputs = () => {
    const temp = parseFloat(temperature);
    const wt = parseFloat(weight);
    const hr = parseInt(heartRate);
    const o2 = parseInt(oxygenLevel);
    const bpPattern = /^\d{2,3}\/\d{2,3}$/;

    if (isNaN(temp) || temp < 30 || temp > 45) {
      return 'Temperature must be between 30°C and 45°C';
    }
    if (isNaN(wt) || wt < 20 || wt > 300) {
      return 'Weight must be between 20kg and 300kg';
    }
    if (!bpPattern.test(bloodPressure)) {
      return 'Blood pressure must be in format XXX/XX (e.g., 120/80)';
    }
    if (isNaN(hr) || hr < 30 || hr > 200) {
      return 'Heart rate must be between 30 and 200 bpm';
    }
    if (isNaN(o2) || o2 < 70 || o2 > 100) {
      return 'Oxygen level must be between 70% and 100%';
    }
    return null;
  };

  const handleSubmit = () => {
    setError('');
    
    const validationError = validateInputs();
    if (validationError) {
      setError(validationError);
      return;
    }

    const newEntry: VitalEntry = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      temperature: parseFloat(temperature),
      weight: parseFloat(weight),
      bloodPressure,
      heartRate: parseInt(heartRate),
      oxygenLevel: parseInt(oxygenLevel),
    };

    setVitals([...vitals, newEntry]);
  };

  const handleDelete = (id: string) => {
    setVitals(vitals.filter(v => v.id !== id));
  };

  // AI analysis for vitals
  const analyzeVital = (entry: VitalEntry) => {
    const warnings: string[] = [];

    if (entry.temperature > 38.3) {
      warnings.push('High fever detected');
    } else if (entry.temperature < 35.5) {
      warnings.push('Hypothermia risk');
    }

    if (entry.heartRate > 100) {
      warnings.push('Elevated heart rate');
    } else if (entry.heartRate < 60) {
      warnings.push('Low heart rate');
    }

    if (entry.oxygenLevel < 95) {
      warnings.push('Low oxygen saturation');
    }

    const [systolic, diastolic] = entry.bloodPressure.split('/').map(Number);
    if (systolic > 140 || diastolic > 90) {
      warnings.push('High blood pressure');
    } else if (systolic < 90 || diastolic < 60) {
      warnings.push('Low blood pressure');
    }

    return warnings;
  };

  const getVitalStatus = (entry: VitalEntry) => {
    const warnings = analyzeVital(entry);
    if (warnings.length === 0) return { status: 'Normal', color: 'bg-gradient-to-r from-emerald-500 to-green-500' };
    if (warnings.some(w => w.includes('oxygen') || w.includes('fever'))) {
      return { status: 'Critical', color: 'bg-gradient-to-r from-red-500 to-pink-500' };
    }
    return { status: 'Abnormal', color: 'bg-gradient-to-r from-amber-500 to-orange-500' };
  };

  const getTrend = (current: number, previous: number | undefined) => {
    if (!previous) return null;
    if (current > previous) return <TrendingUp className="h-4 w-4 text-red-500" />;
    if (current < previous) return <TrendingDown className="h-4 w-4 text-green-500" />;
    return <Activity className="h-4 w-4 text-gray-500" />;
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Input Form */}
      <Card>
        <CardHeader>
          <CardTitle>Record Vital Signs</CardTitle>
          <CardDescription>Enter your current vital measurements</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="temperature">Temperature (°C)</Label>
            <Input
              id="temperature"
              type="number"
              step="0.1"
              placeholder="37.0"
              value={temperature}
              onChange={(e) => setTemperature(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="weight">Weight (kg)</Label>
            <Input
              id="weight"
              type="number"
              step="0.1"
              placeholder="70.0"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="blood-pressure">Blood Pressure (mmHg)</Label>
            <Input
              id="blood-pressure"
              type="text"
              placeholder="120/80"
              value={bloodPressure}
              onChange={(e) => setBloodPressure(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="heart-rate">Heart Rate (bpm)</Label>
            <Input
              id="heart-rate"
              type="number"
              placeholder="75"
              value={heartRate}
              onChange={(e) => setHeartRate(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="oxygen-level">Oxygen Saturation (%)</Label>
            <Input
              id="oxygen-level"
              type="number"
              placeholder="98"
              value={oxygenLevel}
              onChange={(e) => setOxygenLevel(e.target.value)}
            />
          </div>

          <Button onClick={handleSubmit} className="w-full">
            Record Vitals
          </Button>
        </CardContent>
      </Card>

      {/* History */}
      <Card>
        <CardHeader>
          <CardTitle>Vitals History</CardTitle>
          <CardDescription>Your recent vital sign measurements</CardDescription>
        </CardHeader>
        <CardContent>
          {vitals.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No vitals recorded yet
            </div>
          ) : (
            <div className="space-y-4">
              {vitals.slice().reverse().map((entry, index) => {
                const previousEntry = vitals[vitals.length - index - 2];
                const vitalStatus = getVitalStatus(entry);
                const warnings = analyzeVital(entry);

                return (
                  <div key={entry.id} className="border rounded-lg p-4 space-y-3">
                    <div className="flex justify-between items-start">
                      <div className="text-sm text-gray-600">
                        {new Date(entry.date).toLocaleDateString('en-US', {
                          weekday: 'short',
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={vitalStatus.color}>
                          {vitalStatus.status}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(entry.id)}
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Temperature:</span>
                        <div className="flex items-center gap-1">
                          <span>{entry.temperature}°C</span>
                          {getTrend(entry.temperature, previousEntry?.temperature)}
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Heart Rate:</span>
                        <div className="flex items-center gap-1">
                          <span>{entry.heartRate} bpm</span>
                          {getTrend(entry.heartRate, previousEntry?.heartRate)}
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">BP:</span>
                        <span>{entry.bloodPressure}</span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">O₂ Sat:</span>
                        <div className="flex items-center gap-1">
                          <span>{entry.oxygenLevel}%</span>
                          {getTrend(entry.oxygenLevel, previousEntry?.oxygenLevel)}
                        </div>
                      </div>

                      <div className="flex items-center justify-between col-span-2">
                        <span className="text-gray-600">Weight:</span>
                        <div className="flex items-center gap-1">
                          <span>{entry.weight} kg</span>
                          {getTrend(entry.weight, previousEntry?.weight)}
                        </div>
                      </div>
                    </div>

                    {warnings.length > 0 && (
                      <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>
                          <div className="space-y-1">
                            {warnings.map((warning, idx) => (
                              <div key={idx} className="text-sm">• {warning}</div>
                            ))}
                          </div>
                        </AlertDescription>
                      </Alert>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}