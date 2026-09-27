import { api } from './api';
import { SkillProfileItem, SkillGap } from '../types/skills';

export class SkillService {
  async getSkillProfile(): Promise<SkillProfileItem[]> {
    return (await api.get<SkillProfileItem[]>('/api/skills/profile')).data;
  }

  async getTopSkillGaps(): Promise<SkillGap[]> {
    return (await api.get<SkillGap[]>('/api/skills/gaps')).data;
  }

  async getSkillById(id: string): Promise<SkillProfileItem | undefined> {
    const item = (await this.getSkillProfile()).find((s) => s.id === id);
    return Promise.resolve(item);
  }
}

export const skillService = new SkillService();
export default skillService;
