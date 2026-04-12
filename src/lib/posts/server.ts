import { redirect } from "@solidjs/router";
import { and, asc, desc, eq, inArray, isNull } from "drizzle-orm";
import {
  linkedAccounts,
  postDraftDestinations,
  postDrafts,
  postQueueDestinations,
  type LinkedAccountRow,
  type PostDraftDestinationRow,
  type PostDraftRow,
  type PostQueueDestinationRow,
} from "../../../drizzle/schema";
import { db } from "~/lib/db/client";
import {
  parseArchivePostDraftForm,
  parseCreatePostDraftForm,
  parseDeletePostDraftForm,
  parseQueuePostDraftForm,
  parseUpdatePostDraftForm,
  parseUpdateQueueDestinationStatusForm,
} from "./forms";
import {
  canCancelQueueDestination,
  canPauseQueueDestination,
  canResumeQueueDestination,
  deriveQueueReadiness,
  resolveQueueScheduledFor,
  type QueueDestinationStatus,
} from "./queue";
import type {
  DraftDestinationOption,
  DraftWorkspaceData,
  PostDraftDestinationView,
  PostDraftView,
  QueueDestinationView,
  QueuedPostDraftView,
} from "./types";

type DraftDestinationRecord = {
  draftId: number;
  destination: PostDraftDestinationView;
};

type QueueDestinationRecord = {
  draftId: number;
  destination: QueueDestinationView;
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

function serializeQueueDestinationRecord(
  record: {
    draftId: number;
    linkedAccount: LinkedAccountRow;
    postQueueDestination: PostQueueDestinationRow;
  },
  now: Date,
): QueueDestinationRecord {
  return {
    draftId: record.draftId,
    destination: {
      queueDestinationId: record.postQueueDestination.id,
      linkedAccountId: record.postQueueDestination.linkedAccountId,
      platform: record.linkedAccount
        .platform as QueueDestinationView["platform"],
      label: record.linkedAccount.label,
      handle: record.linkedAccount.handle,
      scheduledFor: record.postQueueDestination.scheduledFor.toISOString(),
      status: record.postQueueDestination.status as QueueDestinationStatus,
      readiness: deriveQueueReadiness({
        status: record.postQueueDestination.status as QueueDestinationStatus,
        scheduledFor: record.postQueueDestination.scheduledFor,
        now,
      }),
      createdAt: record.postQueueDestination.createdAt.toISOString(),
      updatedAt: record.postQueueDestination.updatedAt.toISOString(),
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

function serializeQueuedPostDraft(
  draft: PostDraftRow,
  queuedDestinations: QueueDestinationView[],
): QueuedPostDraftView {
  return {
    id: draft.id,
    title: draft.title,
    body: draft.body,
    status: "queued",
    createdAt: draft.createdAt.toISOString(),
    updatedAt: draft.updatedAt.toISOString(),
    queuedDestinations,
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

function loadDraftDestinationRecords(
  draftIds: number[],
): DraftDestinationRecord[] {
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

function loadQueueDestinationRecords(
  draftIds: number[],
  now: Date,
): QueueDestinationRecord[] {
  if (draftIds.length === 0) {
    return [];
  }

  return db
    .select({
      draftId: postQueueDestinations.draftId,
      linkedAccount: linkedAccounts,
      postQueueDestination: postQueueDestinations,
    })
    .from(postQueueDestinations)
    .innerJoin(
      linkedAccounts,
      eq(linkedAccounts.id, postQueueDestinations.linkedAccountId),
    )
    .where(inArray(postQueueDestinations.draftId, draftIds))
    .orderBy(
      asc(postQueueDestinations.draftId),
      asc(postQueueDestinations.scheduledFor),
      asc(linkedAccounts.platform),
      asc(linkedAccounts.label),
    )
    .all()
    .map((record) => serializeQueueDestinationRecord(record, now));
}

function mapDraftsWithDestinations(drafts: PostDraftRow[]): PostDraftView[] {
  const draftIds = drafts.map((draft) => draft.id);
  const destinationRecords = loadDraftDestinationRecords(draftIds);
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

function mapQueuedDrafts(
  drafts: PostDraftRow[],
  now: Date,
): QueuedPostDraftView[] {
  const draftIds = drafts.map((draft) => draft.id);
  const queueDestinationRecords = loadQueueDestinationRecords(draftIds, now);
  const destinationsByDraftId = new Map<number, QueueDestinationView[]>();

  for (const record of queueDestinationRecords) {
    const maybeCurrentEntries = destinationsByDraftId.get(record.draftId) ?? [];
    maybeCurrentEntries.push(record.destination);
    destinationsByDraftId.set(record.draftId, maybeCurrentEntries);
  }

  return drafts.map((draft) =>
    serializeQueuedPostDraft(draft, destinationsByDraftId.get(draft.id) ?? []),
  );
}

function maybeLoadDraft(draftId: number): PostDraftRow | undefined {
  return db.select().from(postDrafts).where(eq(postDrafts.id, draftId)).get();
}

function maybeLoadActiveDraft(draftId: number): PostDraftRow | undefined {
  return db
    .select()
    .from(postDrafts)
    .where(and(eq(postDrafts.id, draftId), eq(postDrafts.status, "active")))
    .get();
}

function maybeLoadQueueDestination(
  queueDestinationId: number,
): PostQueueDestinationRow | undefined {
  return db
    .select()
    .from(postQueueDestinations)
    .where(eq(postQueueDestinations.id, queueDestinationId))
    .get();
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

function loadDraftDestinationIds(draftId: number): number[] {
  return db
    .select({ linkedAccountId: postDraftDestinations.linkedAccountId })
    .from(postDraftDestinations)
    .where(eq(postDraftDestinations.draftId, draftId))
    .orderBy(asc(postDraftDestinations.linkedAccountId))
    .all()
    .map((record) => record.linkedAccountId);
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
  const now = new Date();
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

  const queuedDraftRows = db
    .select()
    .from(postDrafts)
    .where(eq(postDrafts.status, "queued"))
    .orderBy(desc(postDrafts.updatedAt))
    .all();

  const queuedDrafts = mapQueuedDrafts(queuedDraftRows, now);
  const dueDestinationCount = queuedDrafts
    .flatMap((draft) => draft.queuedDestinations)
    .filter((destination) => destination.readiness === "due").length;

  return {
    stats: {
      activeCount: activeDraftRows.length,
      archivedCount: archivedDraftRows.length,
      queuedCount: queuedDraftRows.length,
      selectableDestinationCount: destinationOptions.length,
      dueDestinationCount,
    },
    destinationOptions,
    activeDrafts: mapDraftsWithDestinations(activeDraftRows),
    archivedDrafts: mapDraftsWithDestinations(archivedDraftRows),
    queuedDrafts,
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

    redirectWithFlash(`Draft "${input.title}" created.`, "success");
  } catch (error) {
    rethrowRedirect(error);
    redirectWithFlash(describeError(error), "error");
  }
}

export async function updatePostDraft(formData: FormData) {
  try {
    const input = parseUpdatePostDraftForm(formData);
    const maybeExistingDraft = maybeLoadActiveDraft(input.draftId);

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

    redirectWithFlash(`Saved draft "${input.title}".`, "success");
  } catch (error) {
    rethrowRedirect(error);
    redirectWithFlash(describeError(error), "error");
  }
}

export async function archivePostDraft(formData: FormData) {
  try {
    const input = parseArchivePostDraftForm(formData);
    const maybeExistingDraft = maybeLoadActiveDraft(input.draftId);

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
      `Archived draft "${maybeExistingDraft.title}".`,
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

    if (maybeExistingDraft.status === "queued") {
      redirectWithFlash(
        "Queued drafts cannot be deleted before queue cleanup exists.",
        "error",
      );
    }

    db.delete(postDrafts).where(eq(postDrafts.id, input.draftId)).run();

    redirectWithFlash(
      `Deleted draft "${maybeExistingDraft.title}".`,
      "success",
    );
  } catch (error) {
    rethrowRedirect(error);
    redirectWithFlash(describeError(error), "error");
  }
}

export async function queuePostDraft(formData: FormData) {
  try {
    const input = parseQueuePostDraftForm(formData);
    const maybeExistingDraft = maybeLoadActiveDraft(input.draftId);

    if (!maybeExistingDraft) {
      redirectWithFlash("Active draft not found.", "error");
    }

    const destinationAccountIds = loadDraftDestinationIds(input.draftId);

    if (destinationAccountIds.length === 0) {
      redirectWithFlash("Draft has no selected destinations.", "error");
    }

    assertSelectableDestinationIds(destinationAccountIds);

    const now = new Date();
    const scheduledFor = resolveQueueScheduledFor({
      intent: input.intent,
      maybeScheduledFor: input.maybeScheduledFor,
      now,
    });

    db.transaction((tx) => {
      tx.insert(postQueueDestinations)
        .values(
          destinationAccountIds.map((linkedAccountId) => ({
            draftId: input.draftId,
            linkedAccountId,
            scheduledFor,
            status: "pending",
            createdAt: now,
            updatedAt: now,
          })),
        )
        .run();

      tx.update(postDrafts)
        .set({
          status: "queued",
          updatedAt: now,
        })
        .where(eq(postDrafts.id, input.draftId))
        .run();
    });

    redirectWithFlash(
      input.intent === "now"
        ? `Queued draft "${maybeExistingDraft.title}" for immediate dispatch.`
        : `Scheduled draft "${maybeExistingDraft.title}" for later dispatch.`,
      "success",
    );
  } catch (error) {
    rethrowRedirect(error);
    redirectWithFlash(describeError(error), "error");
  }
}

export async function updateQueueDestinationStatus(formData: FormData) {
  try {
    const input = parseUpdateQueueDestinationStatusForm(formData);
    const maybeQueueDestination = maybeLoadQueueDestination(
      input.queueDestinationId,
    );

    if (!maybeQueueDestination) {
      redirectWithFlash("Queued destination not found.", "error");
    }

    const status = maybeQueueDestination.status as QueueDestinationStatus;
    const now = new Date();

    if (input.nextStatus === "paused" && !canPauseQueueDestination(status)) {
      redirectWithFlash("Only pending destinations can be paused.", "error");
    }

    if (input.nextStatus === "pending" && !canResumeQueueDestination(status)) {
      redirectWithFlash("Only paused destinations can resume.", "error");
    }

    if (input.nextStatus === "canceled" && !canCancelQueueDestination(status)) {
      redirectWithFlash("This queued destination cannot be canceled.", "error");
    }

    db.update(postQueueDestinations)
      .set({
        status: input.nextStatus,
        pausedAt: input.nextStatus === "paused" ? now : null,
        canceledAt: input.nextStatus === "canceled" ? now : null,
        updatedAt: now,
      })
      .where(eq(postQueueDestinations.id, input.queueDestinationId))
      .run();

    const messageMap: Record<typeof input.nextStatus, string> = {
      pending: "Queued destination resumed.",
      paused: "Queued destination paused.",
      canceled: "Queued destination canceled.",
    };

    redirectWithFlash(messageMap[input.nextStatus], "success");
  } catch (error) {
    rethrowRedirect(error);
    redirectWithFlash(describeError(error), "error");
  }
}
