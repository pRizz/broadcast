import { readFileSync } from "node:fs";

type PackageJson = {
  version?: string;
};

export type AppMetadata = {
  version: string;
  commit: string;
  buildTime: string;
  summary: string;
};

function resolveMetadataValue(maybeValue: string | undefined): string {
  const value = maybeValue?.trim();

  if (!value) {
    return "Unavailable";
  }

  return value;
}

function loadPackageVersion(): string {
  try {
    const packageJson = JSON.parse(
      readFileSync(new URL("../../package.json", import.meta.url), "utf8"),
    ) as PackageJson;

    return resolveMetadataValue(packageJson.version);
  } catch {
    return "Unavailable";
  }
}

export function getAppMetadata(): AppMetadata {
  const version = loadPackageVersion();
  const commit = resolveMetadataValue(
    process.env.COMMIT_SHA ??
      process.env.GIT_COMMIT ??
      process.env.VERCEL_GIT_COMMIT_SHA,
  );
  const buildTime = resolveMetadataValue(
    process.env.BUILD_TIME ?? process.env.BUILD_TIMESTAMP,
  );

  return {
    version,
    commit,
    buildTime,
    summary: `Version: ${version}\nCommit: ${commit}\nBuild: ${buildTime}`,
  };
}
