import { redirect } from "@solidjs/router";
import { and, asc, desc, eq, inArray, isNull } from "drizzle-orm";
import {
  linkedAccounts,
  postDraftDestinations,
  postDrafts,
  type LinkedAccountRow,
  type PostDraftDestinationRow,
  type PostDraftRow,
} from "../../../drizzle/schema";
import { db } from "~/lib/db/client";
import {
  parseArchivePostDraftForm,
  parseCreatePostDraftForm,
  parseDeletePostDraftForm,
  parseUpdatePostDraftForm,
} from "./forms";
import type {
  DraftDestinationOption,
  DraftWorkspaceData,
  PostDraftDestinationView,
  PostDraftView,
} from "./types";

type DraftDestinationRecord = {
  draftId: number;
  destination: PostDraftDestinationView;
};

type DraftDestinationInserter = Pick<typeof db, "insert">;

function flashUrl(message: string, severity: "success" | "error"): string {
  const params = new URLSearchParams({
    message,
    severity,
  });

  return `/?${params.toString()}`;
}

function redirectWithFlash(
  message: string,
  severity: "success" | "error",
): never {
  throw redirect(flashUrl(message, severity));
}

function describeError(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return "The request could not be completed.";
}

function rethrowRedirect(error: unknown): void {
  if (error instanceof Response) {
    throw error;
  }
}

function serializeDraftDestinationOption(
  account: LinkedAccountRow,
): DraftDestinationOption {
  return {
    linkedAccountId: account.id,
    platform: account.platform as DraftDestinationOption["platform"],
    label: account.label,
    handle: account.handle,
  };
}

function serializeDraftDestinationRecord(record: {
  draftId: number;
  linkedAccount: LinkedAccountRow;
  postDraftDestination: PostDraftDestinationRow;
}): DraftDestinationRecord {
  return {
    draftId: record.draftId,
    destination: {
      linkedAccountId: record.postDraftDestination.linkedAccountId,
      platform: record.linkedAccount
        .platform as PostDraftDestinationView["platform"],
      label: record.linkedAccount.label,
      handle: record.linkedAccount.handle,
      isEnabled: record.linkedAccount.isEnabled,
      isArchived: record.linkedAccount.deletedAt !== null,
    },
  };
}

function serializePostDraft(
  draft: PostDraftRow,
  destinations: PostDraftDestinationView[],
): PostDraftView {
  return {
    id: draft.id,
    title: draft.title,
    body: draft.body,
    status: draft.status as PostDraftView["status"],
    createdAt: draft.createdAt.toISOString(),
    updatedAt: draft.updatedAt.toISOString(),
    archivedAt: draft.archivedAt ? draft.archivedAt.toISOString() : null,
    destinations,
  };
}

function loadSelectableDestinationOptions(): DraftDestinationOption[] {
  return db
    .select()
    .from(linkedAccounts)
    .where(
      and(eq(linkedAccounts.isEnabled, true), isNull(linkedAccounts.deletedAt)),
    )
    .orderBy(asc(linkedAccounts.platform), asc(linkedAccounts.label))
    .all()
    .map(serializeDraftDestinationOption);
}

function loadDestinationRecords(draftIds: number[]): DraftDestinationRecord[] {
  if (draftIds.length === 0) {
    return [];
  }

  return db
    .select({
      draftId: postDraftDestinations.draftId,
      linkedAccount: linkedAccounts,
      postDraftDestination: postDraftDestinations,
    })
    .from(postDraftDestinations)
    .innerJoin(
      linkedAccounts,
      eq(linkedAccounts.id, postDraftDestinations.linkedAccountId),
    )
    .where(inArray(postDraftDestinations.draftId, draftIds))
    .orderBy(
      asc(postDraftDestinations.draftId),
      asc(linkedAccounts.platform),
      asc(linkedAccounts.label),
    )
    .all()
    .map(serializeDraftDestinationRecord);
}

function mapDraftsWithDestinations(drafts: PostDraftRow[]): PostDraftView[] {
  const draftIds = drafts.map((draft) => draft.id);
  const destinationRecords = loadDestinationRecords(draftIds);
  const destinationsByDraftId = new Map<number, PostDraftDestinationView[]>();

  for (const record of destinationRecords) {
    const maybeCurrentEntries = destinationsByDraftId.get(record.draftId) ?? [];
    maybeCurrentEntries.push(record.destination);
    destinationsByDraftId.set(record.draftId, maybeCurrentEntries);
  }

  return drafts.map((draft) =>
    serializePostDraft(draft, destinationsByDraftId.get(draft.id) ?? []),
  );
}

function maybeLoadEditableDraft(draftId: number): PostDraftRow | undefined {
  return db
    .select()
    .from(postDrafts)
    .where(and(eq(postDrafts.id, draftId), eq(postDrafts.status, "active")))
    .get();
}

function maybeLoadDraft(draftId: number): PostDraftRow | undefined {
  return db.select().from(postDrafts).where(eq(postDrafts.id, draftId)).get();
}

function assertSelectableDestinationIds(destinationAccountIds: number[]): void {
  const selectableIds = new Set(
    loadSelectableDestinationOptions().map((option) => option.linkedAccountId),
  );

  const hasInvalidSelection = destinationAccountIds.some(
    (linkedAccountId) => !selectableIds.has(linkedAccountId),
  );

  if (hasInvalidSelection) {
    throw new Error("Choose enabled linked accounts only.");
  }
}

function insertDraftDestinations(
  tx: DraftDestinationInserter,
  draftId: number,
  destinationAccountIds: number[],
  createdAt: Date,
): void {
  tx.insert(postDraftDestinations)
    .values(
      destinationAccountIds.map((linkedAccountId) => ({
        draftId,
        linkedAccountId,
        createdAt,
      })),
    )
    .run();
}

export async function getDraftWorkspace(): Promise<DraftWorkspaceData> {
  const destinationOptions = loadSelectableDestinationOptions();

  const activeDraftRows = db
    .select()
    .from(postDrafts)
    .where(eq(postDrafts.status, "active"))
    .orderBy(desc(postDrafts.updatedAt))
    .all();

  const archivedDraftRows = db
    .select()
    .from(postDrafts)
    .where(eq(postDrafts.status, "archived"))
    .orderBy(desc(postDrafts.archivedAt), desc(postDrafts.updatedAt))
    .all();

  return {
    stats: {
      activeCount: activeDraftRows.length,
      archivedCount: archivedDraftRows.length,
      selectableDestinationCount: destinationOptions.length,
    },
    destinationOptions,
    activeDrafts: mapDraftsWithDestinations(activeDraftRows),
    archivedDrafts: mapDraftsWithDestinations(archivedDraftRows),
  };
}

export async function createPostDraft(formData: FormData) {
  try {
    const input = parseCreatePostDraftForm(formData);
    assertSelectableDestinationIds(input.destinationAccountIds);

    const now = new Date();

    db.transaction((tx) => {
      const draftInsert = tx
        .insert(postDrafts)
        .values({
          title: input.title,
          body: input.body,
          status: "active",
          createdAt: now,
          updatedAt: now,
        })
        .run();

      insertDraftDestinations(
        tx,
        Number(draftInsert.lastInsertRowid),
        input.destinationAccountIds,
        now,
      );
    });

    redirectWithFlash(`Draft \"${input.title}\" created.`, "success");
  } catch (error) {
    rethrowRedirect(error);
    redirectWithFlash(describeError(error), "error");
  }
}

export async function updatePostDraft(formData: FormData) {
  try {
    const input = parseUpdatePostDraftForm(formData);
    const maybeExistingDraft = maybeLoadEditableDraft(input.draftId);

    if (!maybeExistingDraft) {
      redirectWithFlash("Active draft not found.", "error");
    }

    assertSelectableDestinationIds(input.destinationAccountIds);

    const now = new Date();

    db.transaction((tx) => {
      tx.update(postDrafts)
        .set({
          title: input.title,
          body: input.body,
          updatedAt: now,
        })
        .where(eq(postDrafts.id, input.draftId))
        .run();

      tx.delete(postDraftDestinations)
        .where(eq(postDraftDestinations.draftId, input.draftId))
        .run();

      insertDraftDestinations(
        tx,
        input.draftId,
        input.destinationAccountIds,
        now,
      );
    });

    redirectWithFlash(`Saved draft \"${input.title}\".`, "success");
  } catch (error) {
    rethrowRedirect(error);
    redirectWithFlash(describeError(error), "error");
  }
}

export async function archivePostDraft(formData: FormData) {
  try {
    const input = parseArchivePostDraftForm(formData);
    const maybeExistingDraft = maybeLoadEditableDraft(input.draftId);

    if (!maybeExistingDraft) {
      redirectWithFlash("Active draft not found.", "error");
    }

    const archivedAt = new Date();

    db.update(postDrafts)
      .set({
        status: "archived",
        archivedAt,
        updatedAt: archivedAt,
      })
      .where(eq(postDrafts.id, input.draftId))
      .run();

    redirectWithFlash(
      `Archived draft \"${maybeExistingDraft.title}\".`,
      "success",
    );
  } catch (error) {
    rethrowRedirect(error);
    redirectWithFlash(describeError(error), "error");
  }
}

export async function deletePostDraft(formData: FormData) {
  try {
    const input = parseDeletePostDraftForm(formData);
    const maybeExistingDraft = maybeLoadDraft(input.draftId);

    if (!maybeExistingDraft) {
      redirectWithFlash("Draft not found.", "error");
    }

    db.delete(postDrafts).where(eq(postDrafts.id, input.draftId)).run();

    redirectWithFlash(
      `Deleted draft \"${maybeExistingDraft.title}\".`,
      "success",
    );
  } catch (error) {
    rethrowRedirect(error);
    redirectWithFlash(describeError(error), "error");
  }
}
