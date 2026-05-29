export interface IntentAnalysis {
  goal: string;
  goalAr: string;
  systemType: string;
  systemTypeAr: string;
  constraints: string[];
  constraintsAr: string[];
  entities: string[];
  entitiesAr: string[];
  risks: string[];
  risksAr: string[];
  sensitivities: string[];
  sensitivitiesAr: string[];
  voiceSummaryAr?: string;
  voiceSummaryEn?: string;
}

export interface QuestionOption {
  value: string;
  textAr: string;
  textEn: string;
  rationaleAr: string;
  rationaleEn: string;
}

export interface InterrogationQuestion {
  id: string;
  titleAr: string;
  titleEn: string;
  type: 'business' | 'technical' | 'scale' | 'team';
  options: QuestionOption[];
}

export interface TechOption {
  name: string;
  advantagesAr: string;
  advantagesEn: string;
  disadvantagesAr: string;
  disadvantagesEn: string;
  recommended: boolean;
  score: number;
}

export interface RecommendationNode {
  nodeName: string; // Database, Backend, Styling, State, Auth
  nodeNameAr: string;
  questionRef: string;
  options: TechOption[];
  rationaleAr: string;
  rationaleEn: string;
}

export interface ConstitutionLaw {
  id: string;
  titleAr: string;
  titleEn: string;
  category: 'architecture' | 'security' | 'quality' | 'governance';
  descriptionAr: string;
  descriptionEn: string;
  relevanceAr: string;
  relevanceEn: string;
}

export interface ProjectConstitution {
  laws: ConstitutionLaw[];
  hash: string;
  voiceSummaryAr?: string;
  voiceSummaryEn?: string;
}

export interface BlueprintFile {
  path: string;
  snippet: string;
  purposeAr: string;
  purposeEn: string;
}

export interface TechnicalBlueprint {
  folders: string[];
  files: BlueprintFile[];
  architectureDiagramAscii: string;
  architectureExplanationAr: string;
  architectureExplanationEn: string;
  voiceSummaryAr?: string;
  voiceSummaryEn?: string;
}

export interface MetricScore {
  score: number;
  labelAr: string;
  labelEn: string;
  status: 'optimal' | 'stable' | 'warning' | 'critical';
  detailsAr: string;
  detailsEn: string;
}

export interface SovereignForecast {
  healthScore: MetricScore;
  technicalDebt: MetricScore;
  securityRisk: MetricScore;
  agentStability: MetricScore;
  maintainabilityIndex: MetricScore;
  warningAr: string[];
  warningEn: string[];
}

export interface ComparisonDimension {
  nameAr: string;
  nameEn: string;
  monolithScore: number;
  cloudNativeScore: number;
  conformingScore: number;
  contextAr: string;
  contextEn: string;
}

export interface ComparisonProfile {
  nameAr: string;
  nameEn: string;
  strengthsAr: string[];
  strengthsEn: string[];
  weaknessesAr: string[];
  weaknessesEn: string[];
}

export interface ConstitutionComparison {
  percentileAr: number;
  percentileEn: number;
  competitiveAdvantagesAr: string[];
  competitiveAdvantagesEn: string[];
  potentialLoopholesAr: string[];
  potentialLoopholesEn: string[];
  failureLessonsAr: string[];
  failureLessonsEn: string[];
  dimensions: ComparisonDimension[];
  profiles: ComparisonProfile[];
}

export interface AmendmentFileUpdate {
  path: string;
  purposeAr: string;
  purposeEn: string;
  action: 'CREATE' | 'MODIFY' | 'DELETE';
}

export interface AmendmentReport {
  status: 'APPROVED' | 'REJECTED' | 'WARNING_APPROVED';
  suitabilityScore: number;
  decisionAr: string;
  decisionEn: string;
  analysisAr: string;
  analysisEn: string;
  proposedFilesUpdates: AmendmentFileUpdate[];
  constitutionImpactAr: string;
  constitutionImpactEn: string;
  securityComplianceScore: number;
}


