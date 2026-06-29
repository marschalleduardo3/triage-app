export type AuthStackParamList = {
  Splash: undefined;
  Login: undefined;
  Register: undefined;
};

export type TriageDraft = {
  patientName?: string;
  patientAge?: number;
  hasChronicDisease?: boolean;
  chronicDiseaseDescription?: string;
  continuousMedication?: string;
  allergies?: string;

  chiefComplaint?: string;
  symptomDuration?: string;
  painLocation?: string;
  painLevel?: number;

  severeShortnessOfBreath?: boolean;
  chestPain?: boolean;
  faintingOrSeizure?: boolean;
  activeBleeding?: boolean;
  confusionOrDrowsiness?: boolean;
  persistentHighFever?: boolean;

  bloodPressure?: string;
  heartRate?: number;
  respiratoryRate?: number;
  temperature?: number;
  oxygenSaturation?: number;
};

export type AppStackParamList = {
  Home: undefined;
  EditProfile: undefined;

  TriageIdentification: undefined;
  TriageChiefComplaint: { draft: TriageDraft };
  TriageSeveritySigns: { draft: TriageDraft };
  TriageVitalSigns: { draft: TriageDraft };

  LoadingAnalysis: { triageId: number };
  ClassificationResult: { triageId: number };
  Reclassification: { triageId: number };

  History: undefined;
  TriageDetails: { triageId: number };
  ShiftHistory: undefined;
};
