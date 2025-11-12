import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Activity, Heart, Pill, Camera, BarChart3 } from 'lucide-react';
import { Dashboard } from './components/Dashboard';
import { SymptomsTracker } from './components/SymptomsTracker';
import { VitalsTracker } from './components/VitalsTracker';
import { MedicationTracker } from './components/MedicationTracker';
import { WoundTracker } from './components/WoundTracker';

export interface SymptomEntry {
  id: string;
  date: string;
  symptoms: string[];
  severity: number;
  notes: string;
}

export interface VitalEntry {
  id: string;
  date: string;
  temperature: number;
  weight: number;
  bloodPressure: string;
  heartRate: number;
  oxygenLevel: number;
}

export interface MedicationEntry {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  taken: boolean;
  time: string;
  date: string;
}

export interface WoundEntry {
  id: string;
  date: string;
  location: string;
  image: string;
  notes: string;
  aiAnalysis?: {
    healingStage: string;
    severity: string;
    recommendations: string[];
  };
}

export default function App() {
  const [symptoms, setSymptoms] = useState<SymptomEntry[]>([]);
  const [vitals, setVitals] = useState<VitalEntry[]>([]);
  const [medications, setMedications] = useState<MedicationEntry[]>([]);
  const [wounds, setWounds] = useState<WoundEntry[]>([]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
      <header className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 backdrop-blur-sm p-2 rounded-lg">
              <Activity className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-white">HealthGuard</h1>
              <p className="text-sm text-purple-100">Patient Health Monitoring System</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
        <Tabs defaultValue="dashboard" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 lg:w-auto">
            <TabsTrigger value="dashboard" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </TabsTrigger>
            <TabsTrigger value="symptoms" className="flex items-center gap-2">
              <Activity className="h-4 w-4" />
              <span className="hidden sm:inline">Symptoms</span>
            </TabsTrigger>
            <TabsTrigger value="vitals" className="flex items-center gap-2">
              <Heart className="h-4 w-4" />
              <span className="hidden sm:inline">Vitals</span>
            </TabsTrigger>
            <TabsTrigger value="medications" className="flex items-center gap-2">
              <Pill className="h-4 w-4" />
              <span className="hidden sm:inline">Medications</span>
            </TabsTrigger>
            <TabsTrigger value="wounds" className="flex items-center gap-2">
              <Camera className="h-4 w-4" />
              <span className="hidden sm:inline">Wounds</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard">
            <Dashboard 
              symptoms={symptoms}
              vitals={vitals}
              medications={medications}
              wounds={wounds}
            />
          </TabsContent>

          <TabsContent value="symptoms">
            <SymptomsTracker symptoms={symptoms} setSymptoms={setSymptoms} />
          </TabsContent>

          <TabsContent value="vitals">
            <VitalsTracker vitals={vitals} setVitals={setVitals} />
          </TabsContent>

          <TabsContent value="medications">
            <MedicationTracker medications={medications} setMedications={setMedications} />
          </TabsContent>

          <TabsContent value="wounds">
            <WoundTracker wounds={wounds} setWounds={setWounds} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}