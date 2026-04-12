import type { LinkedAccountPlatform } from "~/lib/accounts/forms";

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

export type DraftWorkspaceData = {
  stats: {
    activeCount: number;
    archivedCount: number;
    selectableDestinationCount: number;
  };
  destinationOptions: DraftDestinationOption[];
  activeDrafts: PostDraftView[];
  archivedDrafts: PostDraftView[];
};
