import { MockDatabase } from '../mock/mockDatabase';
import { delay } from './authRepository';
import { IS_MOCK_MODE, http } from '../api/apiClient';

export interface Client {
  id: string;
  name: string;
  photo?: string;
  email: string;
  legalInterest: string;
  emergencyContact: string;
  mobile: string;
}

export class ClientService {
  static async getClients(): Promise<Client[]> {
    if (!IS_MOCK_MODE) {
      // No direct /clients list endpoint — return empty for now (clients are embedded in cases)
      return [];
    }
    await delay(500);
    return MockDatabase.getClients();
  }

  static async getClientProfile(): Promise<Client | null> {
    if (!IS_MOCK_MODE) {
      const data = await http.get('/client/profile');
      return data.profile || null;
    }
    await delay(400);
    const clients = await MockDatabase.getClients();
    return clients[0] || null;
  }

  static async createClient(clientData: Omit<Client, 'id'>): Promise<Client> {
    if (!IS_MOCK_MODE) {
      const data = await http.post('/client/profile', {
        name: clientData.name,
        email: clientData.email,
        legal_interest: clientData.legalInterest,
        emergency_contact: clientData.emergencyContact,
        phone: clientData.mobile,
      });
      const p = data.profile;
      return {
        id: p.id,
        name: p.name,
        photo: p.photo,
        email: p.email || '',
        legalInterest: p.legalInterest || '',
        emergencyContact: p.emergencyContact || '',
        mobile: p.mobile,
      };
    }
    await delay(700);
    return MockDatabase.createClient(clientData);
  }

  static async searchClients(query: string): Promise<Client[]> {
    if (!IS_MOCK_MODE) {
      return []; // Clients aren't searchable from this endpoint in the real API
    }
    await delay(300);
    const clients = await MockDatabase.getClients();
    if (!query) return clients;
    const lower = query.toLowerCase();
    return clients.filter((c: Client) =>
      c.name.toLowerCase().includes(lower) ||
      c.mobile.includes(lower) ||
      c.email.toLowerCase().includes(lower)
    );
  }
}
