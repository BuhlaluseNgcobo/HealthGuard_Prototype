import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Checkbox } from './ui/checkbox';
import { Badge } from './ui/badge';
import { Plus, Trash2, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';
import type { MedicationEntry } from '../App';

interface MedicationTrackerProps {
  medications: MedicationEntry[];
  setMedications: (medications: MedicationEntry[]) => void;
}

export function MedicationTracker({ medications, setMedications }: MedicationTrackerProps) {
  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('');
  const [frequency, setFrequency] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = () => {
    setError('');

    if (!name.trim()) {
      setError('Please enter medication name');
      return;
    }
    if (!dosage.trim()) {
      setError('Please enter dosage');
      return;
    }
    if (!frequency) {
      setError('Please select frequency');
      return;
    }

    const newEntry: MedicationEntry = {
      id: Date.now().toString(),
      name: name.trim(),
      dosage: dosage.trim(),
      frequency,
      taken: false,
      time: new Date().toISOString(),
      date: new Date().toISOString().split('T')[0],
    };

    setMedications([...medications, newEntry]);
    
    // Reset form
    setName('');
    setDosage('');
    setFrequency('');
  };

  const handleToggleTaken = (id: string) => {
    setMedications(
      medications.map(med =>
        med.id === id ? { ...med, taken: !med.taken } : med
      )
    );
  };

  const handleDelete = (id: string) => {
    setMedications(medications.filter(m => m.id !== id));
  };

  // Calculate adherence statistics
  const adherenceStats = () => {
    if (medications.length === 0) return { rate: 0, taken: 0, total: 0 };
    const taken = medications.filter(m => m.taken).length;
    const total = medications.length;
    return {
      rate: Math.round((taken / total) * 100),
      taken,
      total,
    };
  };

  const stats = adherenceStats();

  // Group medications by date
  const medicationsByDate = medications.reduce((acc, med) => {
    if (!acc[med.date]) {
      acc[med.date] = [];
    }
    acc[med.date].push(med);
    return acc;
  }, {} as Record<string, MedicationEntry[]>);

  const sortedDates = Object.keys(medicationsByDate).sort().reverse();

  const getAdherenceColor = (rate: number) => {
    if (rate >= 80) return 'text-emerald-600';
    if (rate >= 60) return 'text-amber-600';
    return 'text-rose-600';
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Input Form */}
      <div className="space-y-6">
        <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-blue-900">Add Medication</CardTitle>
            <CardDescription className="text-blue-700">Log your medications and track intake</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="medication-name">Medication Name</Label>
              <Input
                id="medication-name"
                placeholder="e.g., Aspirin"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="dosage">Dosage</Label>
              <Input
                id="dosage"
                placeholder="e.g., 100mg"
                value={dosage}
                onChange={(e) => setDosage(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="frequency">Frequency</Label>
              <Select value={frequency} onValueChange={setFrequency}>
                <SelectTrigger id="frequency">
                  <SelectValue placeholder="Select frequency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Once daily">Once daily</SelectItem>
                  <SelectItem value="Twice daily">Twice daily</SelectItem>
                  <SelectItem value="Three times daily">Three times daily</SelectItem>
                  <SelectItem value="Every 4 hours">Every 4 hours</SelectItem>
                  <SelectItem value="Every 6 hours">Every 6 hours</SelectItem>
                  <SelectItem value="Every 8 hours">Every 8 hours</SelectItem>
                  <SelectItem value="As needed">As needed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button onClick={handleSubmit} className="w-full">
              <Plus className="h-4 w-4 mr-2" />
              Add Medication
            </Button>
          </CardContent>
        </Card>

        {/* Adherence Statistics */}
        <Card>
          <CardHeader>
            <CardTitle>Medication Adherence</CardTitle>
            <CardDescription>Your medication compliance rate</CardDescription>
          </CardHeader>
          <CardContent>
            {medications.length === 0 ? (
              <div className="text-center py-4 text-gray-500">
                No medications tracked yet
              </div>
            ) : (
              <div className="space-y-4">
                <div className="text-center">
                  <div className={`text-4xl ${getAdherenceColor(stats.rate)}`}>
                    {stats.rate}%
                  </div>
                  <div className="text-sm text-gray-600 mt-1">
                    {stats.taken} of {stats.total} doses taken
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-center">
                  <div className="bg-emerald-50 rounded-lg p-3 border border-emerald-200">
                    <div className="flex items-center justify-center gap-1 text-emerald-600 mb-1">
                      <CheckCircle className="h-4 w-4" />
                      <span className="text-sm">Taken</span>
                    </div>
                    <div className="text-2xl text-emerald-700">{stats.taken}</div>
                  </div>
                  <div className="bg-rose-50 rounded-lg p-3 border border-rose-200">
                    <div className="flex items-center justify-center gap-1 text-rose-600 mb-1">
                      <XCircle className="h-4 w-4" />
                      <span className="text-sm">Missed</span>
                    </div>
                    <div className="text-2xl text-rose-700">{stats.total - stats.taken}</div>
                  </div>
                </div>

                {stats.rate < 80 && (
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      Your adherence rate is below recommended levels. Consistent medication intake is important for treatment effectiveness.
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Medication Log */}
      <Card>
        <CardHeader>
          <CardTitle>Medication Log</CardTitle>
          <CardDescription>Track your medication history</CardDescription>
        </CardHeader>
        <CardContent>
          {medications.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No medications logged yet
            </div>
          ) : (
            <div className="space-y-6">
              {sortedDates.map(date => (
                <div key={date} className="space-y-2">
                  <h4 className="text-gray-700">
                    {date === new Date().toISOString().split('T')[0]
                      ? 'Today'
                      : new Date(date).toLocaleDateString('en-US', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                  </h4>
                  <div className="space-y-2">
                    {medicationsByDate[date].map(med => (
                      <div
                        key={med.id}
                        className={`border rounded-lg p-3 transition-colors ${
                          med.taken ? 'bg-green-50 border-green-200' : 'bg-white'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start gap-3 flex-1">
                            <Checkbox
                              id={`med-${med.id}`}
                              checked={med.taken}
                              onCheckedChange={() => handleToggleTaken(med.id)}
                              className="mt-1"
                            />
                            <div className="flex-1">
                              <label
                                htmlFor={`med-${med.id}`}
                                className={`cursor-pointer ${
                                  med.taken ? 'line-through text-gray-500' : ''
                                }`}
                              >
                                <div>{med.name}</div>
                                <div className="text-sm text-gray-600">
                                  {med.dosage} • {med.frequency}
                                </div>
                                <div className="text-xs text-gray-500">
                                  Added at{' '}
                                  {new Date(med.time).toLocaleTimeString('en-US', {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </div>
                              </label>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {med.taken ? (
                              <Badge className="bg-green-500">
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Taken
                              </Badge>
                            ) : (
                              <Badge variant="outline">Pending</Badge>
                            )}
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete(med.id)}
                            >
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}