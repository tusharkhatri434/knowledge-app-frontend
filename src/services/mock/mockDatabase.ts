import { storageAdapter } from '../storage/storageAdapter';
import advocatesSeed from '../../mocks/advocates.json';
import casesSeed from '../../mocks/cases.json';
import clientsSeed from '../../mocks/clients.json';
import templatesSeed from '../../mocks/templates.json';
import hearingsSeed from '../../mocks/hearings.json';
import notificationsSeed from '../../mocks/notifications.json';
import courtsSeed from '../../mocks/courts.json';
import languagesSeed from '../../mocks/languages.json';
import chatsSeed from '../../mocks/chats.json';

const KEYS = {
  ADVOCATES: 'db_advocates',
  CASES: 'db_cases',
  CLIENTS: 'db_clients',
  TEMPLATES: 'db_templates',
  HEARINGS: 'db_hearings',
  NOTIFICATIONS: 'db_notifications',
  COURTS: 'db_courts',
  LANGUAGES: 'db_languages',
  CHATS: 'db_chats',
  INITIALIZED: 'db_initialized',
};

export class MockDatabase {
  static async seed() {
    const isSeed = await storageAdapter.getItem(KEYS.INITIALIZED);
    if (!isSeed) {
      await storageAdapter.setItem(KEYS.ADVOCATES, JSON.stringify(advocatesSeed));
      await storageAdapter.setItem(KEYS.CASES, JSON.stringify(casesSeed));
      await storageAdapter.setItem(KEYS.CLIENTS, JSON.stringify(clientsSeed));
      await storageAdapter.setItem(KEYS.TEMPLATES, JSON.stringify(templatesSeed));
      await storageAdapter.setItem(KEYS.HEARINGS, JSON.stringify(hearingsSeed));
      await storageAdapter.setItem(KEYS.NOTIFICATIONS, JSON.stringify(notificationsSeed));
      await storageAdapter.setItem(KEYS.COURTS, JSON.stringify(courtsSeed));
      await storageAdapter.setItem(KEYS.LANGUAGES, JSON.stringify(languagesSeed));
      await storageAdapter.setItem(KEYS.CHATS, JSON.stringify(chatsSeed));
      await storageAdapter.setItem(KEYS.INITIALIZED, 'true');
      console.log('Mock database seeded successfully.');
    } else {
      // Backfill keys added after the initial seed so existing installs
      // pick up new mock data without a full reset.
      const existingChats = await storageAdapter.getItem(KEYS.CHATS);
      if (!existingChats) {
        await storageAdapter.setItem(KEYS.CHATS, JSON.stringify(chatsSeed));
      }
    }
  }

  static async reset() {
    await storageAdapter.removeItem(KEYS.INITIALIZED);
    await this.seed();
  }

  // Generic Helpers
  private static async getList<T>(key: string): Promise<T[]> {
    await this.seed();
    const data = await storageAdapter.getItem(key);
    return data ? JSON.parse(data) : [];
  }

  private static async saveList<T>(key: string, list: T[]): Promise<void> {
    await storageAdapter.setItem(key, JSON.stringify(list));
  }

  // Cases
  static async getCases(): Promise<any[]> {
    return this.getList(KEYS.CASES);
  }

  static async getCaseById(id: string): Promise<any | null> {
    const cases = await this.getCases();
    return cases.find(c => c.id === id) || null;
  }

  static async createCase(caseData: any): Promise<any> {
    const cases = await this.getCases();
    const newCase = {
      id: `case-${Date.now()}`,
      status: 'Active',
      ...caseData,
    };
    cases.push(newCase);
    await this.saveList(KEYS.CASES, cases);
    
    // Auto-create a hearing for this case if date is provided
    if (caseData.hearingDate) {
      await this.createHearing({
        caseId: newCase.id,
        caseName: `${caseData.plaintiff} vs ${(caseData.defendants || []).join(', ')}`,
        stNumber: caseData.stNumber,
        court: caseData.court,
        hearingDate: caseData.hearingDate,
        hearingTime: '10:00 AM',
        purpose: 'First Hearing',
        advocateId: caseData.advocateId || 'adv-1',
      });
    }

    return newCase;
  }

  static async updateCase(id: string, updates: any): Promise<any> {
    const cases = await this.getCases();
    const index = cases.findIndex(c => c.id === id);
    if (index === -1) throw new Error('Case not found');
    cases[index] = { ...cases[index], ...updates };
    await this.saveList(KEYS.CASES, cases);
    return cases[index];
  }

  // Clients
  static async getClients(): Promise<any[]> {
    return this.getList(KEYS.CLIENTS);
  }

  static async createClient(clientData: any): Promise<any> {
    const clients = await this.getClients();
    // If a client with this mobile already exists, update and return them
    const existingIndex = clients.findIndex((c: any) => c.mobile === clientData.mobile);
    if (existingIndex !== -1) {
      clients[existingIndex] = { ...clients[existingIndex], ...clientData };
      await this.saveList(KEYS.CLIENTS, clients);
      return clients[existingIndex];
    }
    const newClient = {
      id: `cli-${Date.now()}`,
      ...clientData,
    };
    clients.push(newClient);
    await this.saveList(KEYS.CLIENTS, clients);
    return newClient;
  }

  // Advocates
  static async getAdvocates(): Promise<any[]> {
    return this.getList(KEYS.ADVOCATES);
  }

  static async createAdvocate(advocateData: any): Promise<any> {
    const advocates = await this.getAdvocates();
    // If an advocate with this mobile already exists, update and return them
    const existingIndex = advocates.findIndex((a: any) => a.mobile === advocateData.mobile);
    if (existingIndex !== -1) {
      advocates[existingIndex] = { ...advocates[existingIndex], ...advocateData };
      await this.saveList(KEYS.ADVOCATES, advocates);
      return advocates[existingIndex];
    }
    const newAdvocate = {
      id: `adv-${Date.now()}`,
      rating: 5.0,
      experience: 1,
      ...advocateData,
    };
    advocates.push(newAdvocate);
    await this.saveList(KEYS.ADVOCATES, advocates);
    return newAdvocate;
  }

  // Templates
  static async getTemplates(): Promise<any[]> {
    return this.getList(KEYS.TEMPLATES);
  }

  // Hearings
  static async getHearings(): Promise<any[]> {
    return this.getList(KEYS.HEARINGS);
  }

  static async createHearing(hearingData: any): Promise<any> {
    const hearings = await this.getHearings();
    const newHearing = {
      id: `hear-${Date.now()}`,
      ...hearingData,
    };
    hearings.push(newHearing);
    await this.saveList(KEYS.HEARINGS, hearings);
    return newHearing;
  }

  // Notifications
  static async getNotifications(): Promise<any[]> {
    return this.getList(KEYS.NOTIFICATIONS);
  }

  static async createNotification(notifData: any): Promise<any> {
    const notifs = await this.getNotifications();
    const newNotif = {
      id: `notif-${Date.now()}`,
      timestamp: new Date().toISOString(),
      isRead: false,
      ...notifData,
    };
    notifs.unshift(newNotif);
    await this.saveList(KEYS.NOTIFICATIONS, notifs);
    return newNotif;
  }

  static async markNotificationAsRead(id: string): Promise<any> {
    const notifs = await this.getNotifications();
    const index = notifs.findIndex(n => n.id === id);
    if (index !== -1) {
      notifs[index].isRead = true;
      await this.saveList(KEYS.NOTIFICATIONS, notifs);
      return notifs[index];
    }
    return null;
  }

  // Chats
  static async getChats(): Promise<any[]> {
    return this.getList(KEYS.CHATS);
  }

  static async getChatsForUser(userId: string): Promise<any[]> {
    const chats = await this.getChats();
    return chats.filter(c => c.advocateId === userId || c.clientId === userId);
  }

  static async getChatById(id: string): Promise<any | null> {
    const chats = await this.getChats();
    return chats.find(c => c.id === id) || null;
  }

  static async getChatForCase(caseId: string): Promise<any | null> {
    const chats = await this.getChats();
    return chats.find(c => c.caseId === caseId) || null;
  }

  static async sendMessage(chatId: string, message: any): Promise<any> {
    const chats = await this.getChats();
    const index = chats.findIndex(c => c.id === chatId);
    if (index === -1) throw new Error('Chat not found');
    const newMessage = {
      id: `msg-${Date.now()}`,
      timestamp: new Date().toISOString(),
      status: 'sent',
      ...message,
    };
    chats[index].messages.push(newMessage);
    await this.saveList(KEYS.CHATS, chats);
    return newMessage;
  }

  // Courts and Languages
  static async getCourts(): Promise<string[]> {
    return this.getList(KEYS.COURTS);
  }

  static async getLanguages(): Promise<string[]> {
    return this.getList(KEYS.LANGUAGES);
  }
}
