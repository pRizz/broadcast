import { redirect } from "@solidjs/router";
import { and, desc, eq, isNotNull, isNull } from "drizzle-orm";
import { linkedAccounts, type LinkedAccountRow } from "../../../drizzle/schema";
import { getAppMetadata } from "~/lib/app-metadata";
import { db } from "~/lib/db/client";
import {
  parseCheckLinkedAccountForm,
  parseCreateLinkedAccountForm,
  parseRemoveLinkedAccountForm,
  parseToggleLinkedAccountForm,
  parseUpdateLinkedAccountForm,
} from "./forms";
import { checkAuthStateFile } from "./readiness";
import type { AccountWorkspaceData, LinkedAccountView } from "./types";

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

function serializeLinkedAccount(account: LinkedAccountRow): LinkedAccountView {
  const maybeLastCheckedAt = account.lastCheckedAt;
  const maybeDeletedAt = account.deletedAt;

  return {
    id: account.id,
    platform: account.platform as LinkedAccountView["platform"],
    label: account.label,
    handle: account.handle,
    authStatePath: account.authStatePath,
    notes: account.notes,
    isEnabled: account.isEnabled,
    readinessStatus:
      account.readinessStatus as LinkedAccountView["readinessStatus"],
    readinessMessage: account.readinessMessage,
    createdAt: account.createdAt.toISOString(),
    updatedAt: account.updatedAt.toISOString(),
    lastCheckedAt: maybeLastCheckedAt ? maybeLastCheckedAt.toISOString() : null,
    deletedAt: maybeDeletedAt ? maybeDeletedAt.toISOString() : null,
  };
}

function maybeLoadActiveAccount(
  accountId: number,
): LinkedAccountRow | undefined {
  return db
    .select()
    .from(linkedAccounts)
    .where(
      and(eq(linkedAccounts.id, accountId), isNull(linkedAccounts.deletedAt)),
    )
    .get();
}

export async function getAccountWorkspace(): Promise<AccountWorkspaceData> {
  const activeAccounts = db
    .select()
    .from(linkedAccounts)
    .where(isNull(linkedAccounts.deletedAt))
    .orderBy(desc(linkedAccounts.updatedAt))
    .all()
    .map(serializeLinkedAccount);

  const archivedAccounts = db
    .select()
    .from(linkedAccounts)
    .where(isNotNull(linkedAccounts.deletedAt))
    .orderBy(desc(linkedAccounts.deletedAt))
    .all()
    .map(serializeLinkedAccount);

  const enabledCount = activeAccounts.filter(
    (account) => account.isEnabled,
  ).length;
  const readyCount = activeAccounts.filter(
    (account) => account.readinessStatus === "ready",
  ).length;

  return {
    metadata: getAppMetadata(),
    stats: {
      activeCount: activeAccounts.length,
      archivedCount: archivedAccounts.length,
      enabledCount,
      readyCount,
    },
    artifactPaths: {
      authRoot: "playwright/auth/",
      evidenceRoot: "playwright/evidence/",
    },
    activeAccounts,
    archivedAccounts,
  };
}

export async function createLinkedAccount(formData: FormData) {
  try {
    const input = parseCreateLinkedAccountForm(formData);
    const now = new Date();

    db.insert(linkedAccounts)
      .values({
        ...input,
        readinessStatus: "unknown",
        readinessMessage: "Not checked yet",
        createdAt: now,
        updatedAt: now,
      })
      .run();

    redirectWithFlash(`Linked account "${input.label}" created.`, "success");
  } catch (error) {
    rethrowRedirect(error);
    redirectWithFlash(describeError(error), "error");
  }
}

export async function updateLinkedAccount(formData: FormData) {
  try {
    const input = parseUpdateLinkedAccountForm(formData);
    const maybeExistingAccount = maybeLoadActiveAccount(input.accountId);

    if (!maybeExistingAccount) {
      redirectWithFlash("Linked account not found.", "error");
    }

    db.update(linkedAccounts)
      .set({
        platform: input.platform,
        label: input.label,
        handle: input.handle,
        authStatePath: input.authStatePath,
        notes: input.notes,
        isEnabled: input.isEnabled,
        updatedAt: new Date(),
      })
      .where(eq(linkedAccounts.id, input.accountId))
      .run();

    redirectWithFlash(`Saved "${input.label}".`, "success");
  } catch (error) {
    rethrowRedirect(error);
    redirectWithFlash(describeError(error), "error");
  }
}

export async function toggleLinkedAccount(formData: FormData) {
  try {
    const input = parseToggleLinkedAccountForm(formData);
    const maybeExistingAccount = maybeLoadActiveAccount(input.accountId);

    if (!maybeExistingAccount) {
      redirectWithFlash("Linked account not found.", "error");
    }

    db.update(linkedAccounts)
      .set({
        isEnabled: input.isEnabled,
        updatedAt: new Date(),
      })
      .where(eq(linkedAccounts.id, input.accountId))
      .run();

    redirectWithFlash(
      `${maybeExistingAccount.label} ${input.isEnabled ? "enabled" : "disabled"}.`,
      "success",
    );
  } catch (error) {
    rethrowRedirect(error);
    redirectWithFlash(describeError(error), "error");
  }
}

export async function removeLinkedAccount(formData: FormData) {
  try {
    const input = parseRemoveLinkedAccountForm(formData);
    const maybeExistingAccount = maybeLoadActiveAccount(input.accountId);

    if (!maybeExistingAccount) {
      redirectWithFlash("Linked account not found.", "error");
    }

    const removedAt = new Date();

    db.update(linkedAccounts)
      .set({
        deletedAt: removedAt,
        isEnabled: false,
        updatedAt: removedAt,
      })
      .where(eq(linkedAccounts.id, input.accountId))
      .run();

    redirectWithFlash(
      `${maybeExistingAccount.label} archived without deleting future history references.`,
      "success",
    );
  } catch (error) {
    rethrowRedirect(error);
    redirectWithFlash(describeError(error), "error");
  }
}

export async function runLinkedAccountReadinessCheck(formData: FormData) {
  try {
    const input = parseCheckLinkedAccountForm(formData);
    const maybeExistingAccount = maybeLoadActiveAccount(input.accountId);

    if (!maybeExistingAccount) {
      redirectWithFlash("Linked account not found.", "error");
    }

    const readiness = checkAuthStateFile(
      process.cwd(),
      maybeExistingAccount.authStatePath,
    );

    db.update(linkedAccounts)
      .set({
        readinessStatus: readiness.status,
        readinessMessage: readiness.message,
        lastCheckedAt: readiness.checkedAt,
        updatedAt: readiness.checkedAt,
      })
      .where(eq(linkedAccounts.id, input.accountId))
      .run();

    redirectWithFlash(
      `${maybeExistingAccount.label}: ${readiness.message}`,
      readiness.status === "ready" ? "success" : "error",
    );
  } catch (error) {
    rethrowRedirect(error);
    redirectWithFlash(describeError(error), "error");
  }
}
