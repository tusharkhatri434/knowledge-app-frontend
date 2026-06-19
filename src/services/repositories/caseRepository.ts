import { MockDatabase } from '../mock/mockDatabase';
import { delay } from './authRepository';
import { IS_MOCK_MODE, http } from '../api/apiClient';

export interface Case {
  id: string;
  stNumber: string;
  cnrNumber: string;
  court: string;
  policeStation: string;
  acts: string[];
  plaintiff: string;
  defendants: string[];
  hearingDate: string;
  smsNumber: string;
  clientId: string | null;
  advocateId: string;
  status: 'Active' | 'Closed';
}

export class CaseService {
  static async getCases(): Promise<Case[]> {
    if (!IS_MOCK_MODE) {
      const data = await http.get('/cases');
      return data.cases || [];
    }
    await delay(600);
    return MockDatabase.getCases();
  }

  static async getCaseById(id: string): Promise<Case | null> {
    if (!IS_MOCK_MODE) {
      const data = await http.get(`/cases/${id}`);
      return data.case || null;
    }
    await delay(400);
    return MockDatabase.getCaseById(id);
  }

  static async createCase(caseData: Omit<Case, 'id' | 'status'>): Promise<Case> {
    if (!IS_MOCK_MODE) {
      const data = await http.post('/cases', caseData);
      return data.case;
    }
    await delay(800);
    return MockDatabase.createCase(caseData);
  }

  static async updateCase(id: string, updates: Partial<Case>): Promise<Case> {
    if (!IS_MOCK_MODE) {
      const data = await http.put(`/cases/${id}`, updates);
      return data.case;
    }
    await delay(600);
    return MockDatabase.updateCase(id, updates);
  }

  static async linkClientToCase(caseId: string, clientId: string): Promise<Case> {
    if (!IS_MOCK_MODE) {
      // Not directly supported — use the assign endpoint
      const data = await http.put(`/cases/${caseId}`, { clientId });
      return data.case;
    }
    await delay(500);
    return MockDatabase.updateCase(caseId, { clientId });
  }

  static async getHearingsForAdvocate(advocateId: string): Promise<any[]> {
    if (!IS_MOCK_MODE) {
      const data = await http.get(`/hearings/advocate/${advocateId}`);
      return data.hearings || [];
    }
    await delay(500);
    const hearings = await MockDatabase.getHearings();
    return hearings.filter((h: any) => h.advocateId === advocateId);
  }

  static async getHearingsForCase(caseId: string): Promise<any[]> {
    if (!IS_MOCK_MODE) {
      const data = await http.get(`/cases/${caseId}/hearings`);
      return data.hearings || [];
    }
    await delay(500);
    const hearings = await MockDatabase.getHearings();
    return hearings.filter((h: any) => h.caseId === caseId);
  }

  static async addHearing(caseId: string, hearingData: object): Promise<any> {
    if (!IS_MOCK_MODE) {
      const data = await http.post(`/cases/${caseId}/hearings`, hearingData);
      return data.hearing;
    }
    await delay(600);
    return { id: `hear-${Date.now()}`, caseId, ...hearingData };
  }

  static async getCourtsList(): Promise<string[]> {
    await delay(200);
    return MockDatabase.getCourts();
  }

  static async getClientCases(): Promise<Case[]> {
    if (!IS_MOCK_MODE) {
      const data = await http.get('/client/cases');
      return data.cases || [];
    }
    await delay(600);
    return MockDatabase.getCases();
  }

  static async generateDocument(caseId: string, template: string): Promise<any> {
    if (!IS_MOCK_MODE) {
      const data = await http.post(`/cases/${caseId}/documents/generate`, { template });
      return data.document;
    }
    await delay(1000);
    return { id: `doc-${Date.now()}`, caseId, template, file_url: '', generatedAt: new Date().toISOString() };
  }

  static async getCaseDocuments(caseId: string): Promise<any[]> {
    if (!IS_MOCK_MODE) {
      const data = await http.get(`/cases/${caseId}/documents`);
      return data.documents || [];
    }
    await delay(400);
    return [];
  }
}
