import { migratePersonalData, personalDataSchema, seedData, type PersonalData } from "@/lib/personal-os-v11";

export interface PersonalOSRepository { load(): PersonalData; save(data: PersonalData): void }
export const WORKSPACE_KEY = "personalos.workspace.v2";
const LEGACY_KEY = "personalos.mvp.v1";

export class LocalPersonalOSRepository implements PersonalOSRepository {
  constructor(private readonly storage: Storage, private readonly now: () => Date = () => new Date()) {}
  load(): PersonalData {
    const current = this.storage.getItem(WORKSPACE_KEY);
    if (current) {
      try { return personalDataSchema.parse(JSON.parse(current)); } catch { /* preserve and fall through to safe seed */ }
    }
    const legacy = this.storage.getItem(LEGACY_KEY);
    const migrated = legacy ? migratePersonalData(JSON.parse(legacy), this.now()) : seedData(this.now());
    this.save(migrated);
    return migrated;
  }
  save(data: PersonalData) { this.storage.setItem(WORKSPACE_KEY, JSON.stringify(personalDataSchema.parse(data))); }
}
