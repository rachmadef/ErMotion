export interface ProjectFile {
  payload: string;
  thumbnail?: string | null;
}

export interface ProjectMetadata {
  name: string;
  duration: number;
  bytes: number;
  thumbnail: string | null;
  layerCount: number;
}

export interface ProjectSummary extends ProjectMetadata {
  id: string;
  createdAt: number;
  updatedAt: number;
  deletedAt: number | null;
  revision: number;
  hasDraft: boolean;
}

export type ProjectSource = "saved" | "draft" | "backup";
export type MigrationSource = "localStorage-v1" | null;

export interface StoredProject {
  summary: ProjectSummary;
  payload: string;
}

export interface ProjectLibrary {
  list(): Promise<ProjectSummary[]>;
  create(file: ProjectFile, migration?: MigrationSource): Promise<ProjectSummary>;
  read(id: string, source?: ProjectSource): Promise<StoredProject | null>;
  save(id: string, revision: number, file: ProjectFile, keepBackup?: boolean): Promise<ProjectSummary>;
  checkpoint(id: string, revision: number, payload: string): Promise<void>;
  setTrashed(id: string, trashed: boolean): Promise<ProjectSummary>;
  exportFile?(id: string, source: ProjectSource): Promise<boolean>;
  onClose?(callback: () => Promise<boolean>): Promise<void>;
}

declare global {
  var ErProjectModel: typeof import("./project-model.js");
  var erMotionProjects: ProjectLibrary | undefined;
  var ErProjectLibrary: ProjectLibrary;
}
