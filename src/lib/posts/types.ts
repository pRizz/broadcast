import type { LinkedAccountPlatform } from "~/lib/accounts/forms";
import type { QueueDestinationStatus, QueueReadiness } from "~/lib/posts/queue";

export type DraftDestinationOption = {
  linkedAccountId: number;
  platform: LinkedAccountPlatform;
  label: string;
  handle: string;
};

export type PostDraftDestinationView = DraftDestinationOption & {
  isEnabled: boolean;
  isArchived: boolean;
};

export type PostDraftView = {
  id: number;
  title: string;
  body: string;
  status: "active" | "archived";
  createdAt: string;
  updatedAt: string;
  archivedAt: string | null;
  destinations: PostDraftDestinationView[];
};

export type QueueDestinationView = DraftDestinationOption & {
  queueDestinationId: number;
  scheduledFor: string;
  status: QueueDestinationStatus;
  readiness: QueueReadiness;
  createdAt: string;
  updatedAt: string;
};

export type QueuedPostDraftView = {
  id: number;
  title: string;
  body: string;
  status: "queued";
  createdAt: string;
  updatedAt: string;
  queuedDestinations: QueueDestinationView[];
};

export type DraftWorkspaceData = {
  stats: {
    activeCount: number;
    archivedCount: number;
    queuedCount: number;
    selectableDestinationCount: number;
    dueDestinationCount: number;
  };
  destinationOptions: DraftDestinationOption[];
  activeDrafts: PostDraftView[];
  archivedDrafts: PostDraftView[];
  queuedDrafts: QueuedPostDraftView[];
};
