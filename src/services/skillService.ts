import { MOCK_SKILL_PROFILE, MOCK_TOP_SKILL_GAPS } from '../data/skillData';
import { SkillProfileItem, SkillGap } from '../types/skills';

export class SkillService {
  async getSkillProfile(): Promise<SkillProfileItem[]> {
    return Promise.resolve(MOCK_SKILL_PROFILE);
  }

  async getTopSkillGaps(): Promise<SkillGap[]> {
    return Promise.resolve(MOCK_TOP_SKILL_GAPS);
  }

  async getSkillById(id: string): Promise<SkillProfileItem | undefined> {
    const item = MOCK_SKILL_PROFILE.find((s) => s.id === id);
    return Promise.resolve(item);
  }
}

export const skillService = new SkillService();
export default skillService;
