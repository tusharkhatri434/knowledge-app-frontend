import { MockDatabase } from '../mock/mockDatabase';
import { delay } from './authRepository';
import { IS_MOCK_MODE, http } from '../api/apiClient';

export interface Advocate {
  id: string;
  name: string;
  photo?: string;
  mobile: string;
  registrationNumber: string;
  copNumber: string;
  barAssociation: string;
  court: string;
  practiceAreas: string[];
  location: string;
  rating: number;
  experience: number;
}

export class AdvocateService {
  static async getAdvocates(): Promise<Advocate[]> {
    if (!IS_MOCK_MODE) {
      const data = await http.get('/lawyers');
      return (data.lawyers || []).map((l: any) => ({
        id: l.id || l._id,
        name: l.name,
        photo: l.photo || l.photo_url,
        mobile: l.mobile || l.phone,
        registrationNumber: l.registrationNumber || '',
        copNumber: l.copNumber || '',
        barAssociation: l.barAssociation || '',
        court: l.court || '',
        practiceAreas: l.practiceAreas || l.practice_areas || [],
        location: l.location || l.city || '',
        rating: l.rating || 5.0,
        experience: l.experience || l.years_of_experience || 0,
      }));
    }
    await delay(500);
    return MockDatabase.getAdvocates();
  }

  static async getAdvocateProfile(): Promise<Advocate | null> {
    if (!IS_MOCK_MODE) {
      const data = await http.get('/advocate/profile');
      return data.profile || null;
    }
    await delay(400);
    const advocates = await MockDatabase.getAdvocates();
    return advocates[0] || null;
  }

  static async registerAdvocate(advocateData: Omit<Advocate, 'id' | 'rating' | 'experience'>): Promise<Advocate> {
    if (!IS_MOCK_MODE) {
      const data = await http.post('/advocate/profile', {
        name: advocateData.name,
        bar_enrolment_number: advocateData.registrationNumber,
        practice_areas: advocateData.practiceAreas,
        court: advocateData.court,
        city: advocateData.location,
        phone: advocateData.mobile,
        copNumber: advocateData.copNumber,
        barAssociation: advocateData.barAssociation,
        registrationNumber: advocateData.registrationNumber,
      });
      const p = data.profile;
      return {
        id: p.id,
        name: p.name,
        photo: p.photo,
        mobile: p.mobile,
        registrationNumber: p.registrationNumber || '',
        copNumber: p.copNumber || '',
        barAssociation: p.barAssociation || '',
        court: p.court || '',
        practiceAreas: p.practiceAreas || [],
        location: p.location || '',
        rating: p.rating || 5.0,
        experience: p.experience || 1,
      };
    }
    await delay(800);
    return MockDatabase.createAdvocate(advocateData);
  }

  static async searchAdvocates(filters: {
    court?: string;
    practiceArea?: string;
    location?: string;
    rating?: number;
    search?: string;
  }): Promise<Advocate[]> {
    if (!IS_MOCK_MODE) {
      const data = await http.get('/lawyers', {
        city: filters.location,
        practice_area: filters.practiceArea,
        search: filters.search,
      });
      return (data.lawyers || []).map((l: any) => ({
        id: l.id || l._id,
        name: l.name,
        photo: l.photo || l.photo_url,
        mobile: l.mobile || l.phone,
        registrationNumber: l.registrationNumber || '',
        copNumber: l.copNumber || '',
        barAssociation: l.barAssociation || '',
        court: l.court || '',
        practiceAreas: l.practiceAreas || l.practice_areas || [],
        location: l.location || l.city || '',
        rating: l.rating || 5.0,
        experience: l.experience || l.years_of_experience || 0,
      }));
    }
    await delay(600);
    const advocates = await MockDatabase.getAdvocates();
    return advocates.filter((adv: Advocate) => {
      if (filters.court && adv.court !== filters.court) return false;
      if (filters.location && adv.location.toLowerCase() !== filters.location.toLowerCase()) return false;
      if (filters.rating && adv.rating < filters.rating) return false;
      if (filters.practiceArea && !adv.practiceAreas.some((pa: string) => pa.toLowerCase() === filters.practiceArea?.toLowerCase())) return false;
      if (filters.search) {
        const lower = filters.search.toLowerCase();
        if (!adv.name.toLowerCase().includes(lower) &&
            !adv.copNumber.toLowerCase().includes(lower) &&
            !adv.practiceAreas.some((pa: string) => pa.toLowerCase().includes(lower))) return false;
      }
      return true;
    });
  }

  static async submitEnquiry(advocateId: string, name: string, phone: string, message: string): Promise<{ success: boolean }> {
    if (!IS_MOCK_MODE) {
      const data = await http.post('/enquiries', { advocate_id: advocateId, name, phone, message });
      return { success: data.success };
    }
    await delay(600);
    return { success: true };
  }

  static async getTemplates(): Promise<any[]> {
    await delay(300);
    return MockDatabase.getTemplates();
  }

  static async getLanguages(): Promise<string[]> {
    await delay(100);
    return MockDatabase.getLanguages();
  }
}
