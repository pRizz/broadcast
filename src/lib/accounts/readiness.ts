import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

export type AuthStateSnapshot = {
  cookies?: unknown;
  origins?: unknown;
};

export type LinkedAccountReadiness = {
  status: "ready" | "error";
  message: string;
  checkedAt: Date;
};

function countSnapshotItems(maybeValue: unknown): number {
  return Array.isArray(maybeValue) ? maybeValue.length : 0;
}

export function assessAuthStateSnapshot(
  maybeSnapshot: AuthStateSnapshot,
): Omit<LinkedAccountReadiness, "checkedAt"> {
  const cookiesCount = countSnapshotItems(maybeSnapshot.cookies);
  const originsCount = countSnapshotItems(maybeSnapshot.origins);

  if (cookiesCount === 0 && originsCount === 0) {
    return {
      status: "error",
      message:
        "Auth state exists but contains no cookies or origins. Re-authenticate the linked account.",
    };
  }

  return {
    status: "ready",
    message: `Auth state looks usable: ${cookiesCount} cookies and ${originsCount} origins captured.`,
  };
}

export function resolveAuthStateAbsolutePath(
  projectRoot: string,
  authStatePath: string,
): string {
  const authRoot = path.resolve(projectRoot, "playwright/auth");
  const absolutePath = path.resolve(projectRoot, authStatePath);
  const maybeRelativePath = path.relative(authRoot, absolutePath);

  if (
    maybeRelativePath.startsWith("..") ||
    path.isAbsolute(maybeRelativePath)
  ) {
    throw new Error("Auth state path must stay inside playwright/auth/.");
  }

  return absolutePath;
}

export function checkAuthStateFile(
  projectRoot: string,
  authStatePath: string,
): LinkedAccountReadiness {
  const checkedAt = new Date();

  try {
    const absolutePath = resolveAuthStateAbsolutePath(
      projectRoot,
      authStatePath,
    );

    if (!existsSync(absolutePath)) {
      return {
        status: "error",
        message: `Auth state file was not found at ${authStatePath}.`,
        checkedAt,
      };
    }

    const rawSnapshot = readFileSync(absolutePath, "utf8");
    const parsedSnapshot = JSON.parse(rawSnapshot) as AuthStateSnapshot;
    const assessment = assessAuthStateSnapshot(parsedSnapshot);

    return {
      ...assessment,
      checkedAt,
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Readiness check failed before the file could be validated.";

    return {
      status: "error",
      message,
      checkedAt,
    };
  }
}
