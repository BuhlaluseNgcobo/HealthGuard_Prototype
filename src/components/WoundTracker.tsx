import { useState, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { Camera, Upload, Trash2, AlertCircle, CheckCircle } from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';
import { Progress } from './ui/progress';
import type { WoundEntry } from '../App';

interface WoundTrackerProps {
  wounds: WoundEntry[];
  setWounds: (wounds: WoundEntry[]) => void;
}

export function WoundTracker({ wounds, setWounds }: WoundTrackerProps) {
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Mock AI image analysis function
  const analyzeWoundImage = async (imageUrl: string): Promise<WoundEntry['aiAnalysis']> => {
    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Mock AI analysis results
    const severities = ['Minor', 'Moderate', 'Severe'];
    const stages = ['Early healing', 'Active healing', 'Advanced healing', 'Nearly healed'];
    
    // Random but realistic analysis
    const severity = severities[Math.floor(Math.random() * severities.length)];
    const stage = stages[Math.floor(Math.random() * stages.length)];

    const recommendations: string[] = [];
    
    if (severity === 'Severe') {
      recommendations.push('Consult a healthcare professional immediately');
      recommendations.push('Monitor for signs of infection (redness, swelling, warmth)');
    } else if (severity === 'Moderate') {
      recommendations.push('Keep wound clean and dry');
      recommendations.push('Change dressing daily');
      recommendations.push('Monitor for any worsening symptoms');
    } else {
      recommendations.push('Continue current wound care routine');
      recommendations.push('Keep area protected from friction');
    }

    recommendations.push('Take photos regularly to track healing progress');

    return {
      healingStage: stage,
      severity,
      recommendations,
    };
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('Image size must be less than 5MB');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
        setError('');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async () => {
    setError('');

    if (!location.trim()) {
      setError('Please enter wound location');
      return;
    }
    if (!imagePreview) {
      setError('Please upload an image');
      return;
    }

    setAnalyzing(true);

    try {
      // Perform AI analysis
      const aiAnalysis = await analyzeWoundImage(imagePreview);

      const newEntry: WoundEntry = {
        id: Date.now().toString(),
        date: new Date().toISOString(),
        location: location.trim(),
        image: imagePreview,
        notes: notes.trim(),
        aiAnalysis,
      };

      setWounds([...wounds, newEntry]);
      
      // Reset form
      setLocation('');
      setNotes('');
      setImagePreview(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err) {
      setError('Failed to analyze image. Please try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleDelete = (id: string) => {
    setWounds(wounds.filter(w => w.id !== id));
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'Minor': return 'bg-gradient-to-r from-emerald-500 to-green-500';
      case 'Moderate': return 'bg-gradient-to-r from-amber-500 to-yellow-500';
      case 'Severe': return 'bg-gradient-to-r from-red-500 to-pink-500';
      default: return 'bg-gray-500';
    }
  };

  const getHealingColor = (stage: string) => {
    if (stage.includes('Nearly') || stage.includes('Advanced')) return 'text-emerald-600';
    if (stage.includes('Active')) return 'text-cyan-600';
    return 'text-amber-600';
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Input Form */}
      <Card>
        <CardHeader>
          <CardTitle>Upload Wound Image</CardTitle>
          <CardDescription>Track wound healing with AI-powered image analysis</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="wound-location">Wound Location</Label>
            <Input
              id="wound-location"
              placeholder="e.g., Left forearm, Right knee"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label>Wound Image</Label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
              {imagePreview ? (
                <div className="space-y-3">
                  <img
                    src={imagePreview}
                    alt="Wound preview"
                    className="w-full h-48 object-cover rounded-lg"
                  />
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => {
                      setImagePreview(null);
                      if (fileInputRef.current) {
                        fileInputRef.current.value = '';
                      }
                    }}
                  >
                    Remove Image
                  </Button>
                </div>
              ) : (
                <div className="text-center">
                  <Camera className="h-12 w-12 mx-auto text-gray-400 mb-3" />
                  <p className="text-sm text-gray-600 mb-3">
                    Upload a clear photo of the wound
                  </p>
                  <Button
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Choose Image
                  </Button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <p className="text-xs text-gray-500 mt-2">
                    Max file size: 5MB
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="wound-notes">Additional Notes</Label>
            <Textarea
              id="wound-notes"
              placeholder="Describe symptoms, pain level, or any changes..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
            />
          </div>

          <Button 
            onClick={handleSubmit} 
            className="w-full" 
            disabled={analyzing}
          >
            {analyzing ? (
              <>
                <div className="animate-spin mr-2 h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                Analyzing Image...
              </>
            ) : (
              'Upload & Analyze'
            )}
          </Button>

          {analyzing && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-gray-600">
                <span>AI Image Analysis in progress...</span>
              </div>
              <Progress value={66} className="h-2" />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Wound History */}
      <Card>
        <CardHeader>
          <CardTitle>Wound History</CardTitle>
          <CardDescription>Track healing progress over time</CardDescription>
        </CardHeader>
        <CardContent>
          {wounds.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No wounds tracked yet
            </div>
          ) : (
            <div className="space-y-4">
              {wounds.slice().reverse().map(wound => (
                <div key={wound.id} className="border rounded-lg p-4 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="text-sm text-gray-600">
                        {new Date(wound.date).toLocaleDateString('en-US', {
                          weekday: 'short',
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                      <div className="mt-1">{wound.location}</div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(wound.id)}
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>

                  <img
                    src={wound.image}
                    alt={`Wound at ${wound.location}`}
                    className="w-full h-48 object-cover rounded-lg"
                  />

                  {wound.notes && (
                    <p className="text-sm text-gray-700">{wound.notes}</p>
                  )}

                  {wound.aiAnalysis && (
                    <div className="space-y-2 bg-blue-50 rounded-lg p-3">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline" className="bg-white">
                          AI Analysis
                        </Badge>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <span className="text-gray-600">Severity:</span>
                          <Badge className={`ml-2 ${getSeverityColor(wound.aiAnalysis.severity)}`}>
                            {wound.aiAnalysis.severity}
                          </Badge>
                        </div>
                        <div>
                          <span className="text-gray-600">Stage:</span>
                          <span className={`ml-2 ${getHealingColor(wound.aiAnalysis.healingStage)}`}>
                            {wound.aiAnalysis.healingStage}
                          </span>
                        </div>
                      </div>

                      <div className="mt-2">
                        <h5 className="text-sm mb-1">Recommendations:</h5>
                        <ul className="space-y-1">
                          {wound.aiAnalysis.recommendations.map((rec, idx) => (
                            <li key={idx} className="flex items-start gap-2 text-sm">
                              <CheckCircle className="h-3 w-3 mt-0.5 flex-shrink-0 text-blue-600" />
                              <span>{rec}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}