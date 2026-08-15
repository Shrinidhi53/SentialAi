export interface Finding {
  id: string;
  type: string;
  severity: 'High' | 'Medium' | 'Low';
  file: string;
  line: string;
  explanation: string;
  attackStory: string[];
  fix: string;
  attackType?: string;
  attackPayloads?: string[];
  attackScript?: string;
  vulnerableCode?: string;
  fixedCode?: string;
  applied?: boolean;
}

export interface AttackResult {
  tool: string;
  target: string;
  payload?: string;
  output: string;
  evidence: string;
  success: boolean;
}

export interface SandboxReport {
  sandboxId: string;
  startedAt: string;
  finishedAt: string;
  target: string;
  attacks: AttackResult[];
  events?: SandboxEvent[];
  summary: string;
}

export interface SandboxEvent {
  step: number;
  description: string;
  timestamp?: string;
  mockFrontend?: {
    html: string;
    vulnerabilities: Array<{
      type: string;
      severity: string;
      file: string;
    }>;
  };
  dataLeak?: Array<{
    type: string;
    payload: string;
    evidence: string;
    output: string;
  }>;
}

export interface ProjectFile {
  path: string;
  code: string;
}

export interface ProjectAnalysisResponse {
  findings: Finding[];
  filesScanned: number;
}