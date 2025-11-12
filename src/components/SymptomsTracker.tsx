import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { Slider } from './ui/slider';
import { Plus, Trash2, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';
import type { SymptomEntry } from '../App';

interface SymptomsTrackerProps {
  symptoms: SymptomEntry[];
  setSymptoms: (symptoms: SymptomEntry[]) => void;
}

const COMMON_SYMPTOMS = [
  'Fever', 'Cough', 'Fatigue', 'Headache', 'Nausea',
  'Shortness of Breath', 'Chest Pain', 'Dizziness', 'Body Aches', 'Chills'
];

export function SymptomsTracker({ symptoms, setSymptoms }: SymptomsTrackerProps) {
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [customSymptom, setCustomSymptom] = useState('');
  const [severity, setSeverity] = useState([5]);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const handleAddSymptom = () => {
    if (customSymptom.trim() && !selectedSymptoms.includes(customSymptom.trim())) {
      setSelectedSymptoms([...selectedSymptoms, customSymptom.trim()]);
      setCustomSymptom('');
    }
  };

  const handleToggleSymptom = (symptom: string) => {
    if (selectedSymptoms.includes(symptom)) {
      setSelectedSymptoms(selectedSymptoms.filter(s => s !== symptom));
    } else {
      setSelectedSymptoms([...selectedSymptoms, symptom]);
    }
  };

  const handleSubmit = () => {
    setError('');

    if (selectedSymptoms.length === 0) {
      setError('Please select at least one symptom');
      return;
    }

    const newEntry: SymptomEntry = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      symptoms: selectedSymptoms,
      severity: severity[0],
      notes: notes.trim(),
    };

    setSymptoms([...symptoms, newEntry]);
    
    // Reset form
    setSelectedSymptoms([]);
    setSeverity([5]);
    setNotes('');
    setError('');
  };

  const handleDelete = (id: string) => {
    setSymptoms(symptoms.filter(s => s.id !== id));
  };

  const getSeverityColor = (severity: number) => {
    if (severity <= 3) return 'bg-gradient-to-r from-emerald-500 to-green-500';
    if (severity <= 6) return 'bg-gradient-to-r from-amber-500 to-yellow-500';
    if (severity <= 8) return 'bg-gradient-to-r from-orange-500 to-red-500';
    return 'bg-gradient-to-r from-red-600 to-pink-600';
  };

  const getSeverityLabel = (severity: number) => {
    if (severity <= 3) return 'Mild';
    if (severity <= 6) return 'Moderate';
    if (severity <= 8) return 'Severe';
    return 'Critical';
  };

  // AI-powered symptom analysis
  const analyzeSymptoms = (symptomList: string[]) => {
    const urgentSymptoms = ['Chest Pain', 'Shortness of Breath', 'Severe Headache'];
    const hasUrgent = symptomList.some(s => urgentSymptoms.some(u => s.toLowerCase().includes(u.toLowerCase())));
    
    if (hasUrgent) {
      return {
        alert: true,
        message: 'You have reported symptoms that may require immediate medical attention. Please consult a healthcare provider.',
      };
    }
    return null;
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Input Form */}
      <Card>
        <CardHeader>
          <CardTitle>Log Symptoms</CardTitle>
          <CardDescription>Track your symptoms and their severity</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label>Select Symptoms</Label>
            <div className="flex flex-wrap gap-2">
              {COMMON_SYMPTOMS.map(symptom => (
                <Badge
                  key={symptom}
                  variant={selectedSymptoms.includes(symptom) ? 'default' : 'outline'}
                  className="cursor-pointer"
                  onClick={() => handleToggleSymptom(symptom)}
                >
                  {symptom}
                </Badge>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="custom-symptom">Add Custom Symptom</Label>
            <div className="flex gap-2">
              <Input
                id="custom-symptom"
                placeholder="Enter symptom name"
                value={customSymptom}
                onChange={(e) => setCustomSymptom(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAddSymptom()}
              />
              <Button onClick={handleAddSymptom} variant="outline" size="icon">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {selectedSymptoms.length > 0 && (
            <div className="space-y-2">
              <Label>Selected Symptoms</Label>
              <div className="flex flex-wrap gap-2">
                {selectedSymptoms.map(symptom => (
                  <Badge key={symptom} variant="secondary" className="gap-1">
                    {symptom}
                    <button
                      onClick={() => handleToggleSymptom(symptom)}
                      className="ml-1 hover:text-red-500"
                    >
                      ×
                    </button>
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <div className="flex justify-between">
              <Label>Severity Level: {severity[0]}/10</Label>
              <Badge className={getSeverityColor(severity[0])}>
                {getSeverityLabel(severity[0])}
              </Badge>
            </div>
            <Slider
              value={severity}
              onValueChange={setSeverity}
              max={10}
              min={1}
              step={1}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Additional Notes</Label>
            <Textarea
              id="notes"
              placeholder="Describe your symptoms in detail..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
            />
          </div>

          <Button onClick={handleSubmit} className="w-full">
            Log Symptoms
          </Button>
        </CardContent>
      </Card>

      {/* History */}
      <Card>
        <CardHeader>
          <CardTitle>Symptom History</CardTitle>
          <CardDescription>Your recent symptom logs</CardDescription>
        </CardHeader>
        <CardContent>
          {symptoms.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No symptoms logged yet
            </div>
          ) : (
            <div className="space-y-4">
              {symptoms.slice().reverse().map(entry => {
                const analysis = analyzeSymptoms(entry.symptoms);
                return (
                  <div key={entry.id} className="border rounded-lg p-4 space-y-2">
                    <div className="flex justify-between items-start">
                      <div>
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
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={getSeverityColor(entry.severity)}>
                          {getSeverityLabel(entry.severity)} ({entry.severity}/10)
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

                    <div className="flex flex-wrap gap-1">
                      {entry.symptoms.map(symptom => (
                        <Badge key={symptom} variant="outline">
                          {symptom}
                        </Badge>
                      ))}
                    </div>

                    {entry.notes && (
                      <p className="text-sm text-gray-700">{entry.notes}</p>
                    )}

                    {analysis?.alert && (
                      <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription className="text-sm">
                          {analysis.message}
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