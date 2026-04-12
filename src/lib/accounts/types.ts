import type { AppMetadata } from "~/lib/app-metadata";
import type {
  LinkedAccountPlatform,
  LinkedAccountReadinessStatus,
} from "./forms";

export type LinkedAccountView = {
  id: number;
  platform: LinkedAccountPlatform;
  label: string;
  handle: string;
  authStatePath: string;
  notes: string;
  isEnabled: boolean;
  readinessStatus: LinkedAccountReadinessStatus;
  readinessMessage: string;
  createdAt: string;
  updatedAt: string;
  lastCheckedAt: string | null;
  deletedAt: string | null;
};

export type AccountWorkspaceData = {
  metadata: AppMetadata;
  stats: {
    activeCount: number;
    archivedCount: number;
    enabledCount: number;
    readyCount: number;
  };
  artifactPaths: {
    authRoot: string;
    evidenceRoot: string;
  };
  activeAccounts: LinkedAccountView[];
  archivedAccounts: LinkedAccountView[];
};
