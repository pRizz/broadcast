import { z } from "zod";

export const linkedAccountPlatforms = [
  "x",
  "facebook",
  "primal",
  "other",
] as const;

export type LinkedAccountPlatform = (typeof linkedAccountPlatforms)[number];
export type LinkedAccountReadinessStatus = "unknown" | "ready" | "error";

const authStatePathSchema = z
  .string()
  .trim()
  .min(1, "Auth state path is required.")
  .max(255, "Auth state path is too long.")
  .transform((value) => value.replaceAll("\\", "/"))
  .refine((value) => !value.startsWith("/"), {
    message: "Auth state path must stay relative to the project root.",
  })
  .refine((value) => !value.includes(".."), {
    message: "Auth state path cannot traverse outside the project.",
  })
  .refine((value) => value.startsWith("playwright/auth/"), {
    message: "Auth state path must live under playwright/auth/.",
  })
  .refine((value) => value.endsWith(".json"), {
    message: "Auth state path must point to a .json file.",
  });

const linkedAccountInputSchema = z.object({
  platform: z.enum(linkedAccountPlatforms, {
    message: "Choose a supported destination platform.",
  }),
  label: z
    .string()
    .trim()
    .min(1, "Label is required.")
    .max(80, "Label must be 80 characters or fewer."),
  handle: z
    .string()
    .trim()
    .min(1, "Handle is required.")
    .max(120, "Handle must be 120 characters or fewer."),
  authStatePath: authStatePathSchema,
  notes: z
    .string()
    .trim()
    .max(600, "Notes must be 600 characters or fewer.")
    .default(""),
  isEnabled: z.boolean().default(true),
});

const accountIdSchema = z.number().int().positive("Account id is invalid.");

export type LinkedAccountInput = z.infer<typeof linkedAccountInputSchema>;

export type UpdateLinkedAccountInput = LinkedAccountInput & {
  accountId: number;
};

export type ToggleLinkedAccountInput = {
  accountId: number;
  isEnabled: boolean;
};

export type RemoveLinkedAccountInput = {
  accountId: number;
};

export type CheckLinkedAccountInput = {
  accountId: number;
};

function readTextField(formData: FormData, fieldName: string): string {
  const maybeEntry = formData.get(fieldName);

  return typeof maybeEntry === "string" ? maybeEntry : "";
}

function readBooleanField(formData: FormData, fieldName: string): boolean {
  const maybeEntry = formData.get(fieldName);

  return maybeEntry === "on" || maybeEntry === "true" || maybeEntry === "1";
}

function parseAccountId(formData: FormData): number {
  const maybeValue = Number.parseInt(readTextField(formData, "accountId"), 10);

  return accountIdSchema.parse(maybeValue);
}

export function parseCreateLinkedAccountForm(
  formData: FormData,
): LinkedAccountInput {
  return linkedAccountInputSchema.parse({
    platform: readTextField(formData, "platform"),
    label: readTextField(formData, "label"),
    handle: readTextField(formData, "handle"),
    authStatePath: readTextField(formData, "authStatePath"),
    notes: readTextField(formData, "notes"),
    isEnabled: readBooleanField(formData, "isEnabled"),
  });
}

export function parseUpdateLinkedAccountForm(
  formData: FormData,
): UpdateLinkedAccountInput {
  return {
    accountId: parseAccountId(formData),
    ...parseCreateLinkedAccountForm(formData),
  };
}

export function parseToggleLinkedAccountForm(
  formData: FormData,
): ToggleLinkedAccountInput {
  return {
    accountId: parseAccountId(formData),
    isEnabled: z.boolean().parse(readBooleanField(formData, "isEnabled")),
  };
}

export function parseRemoveLinkedAccountForm(
  formData: FormData,
): RemoveLinkedAccountInput {
  return {
    accountId: parseAccountId(formData),
  };
}

export function parseCheckLinkedAccountForm(
  formData: FormData,
): CheckLinkedAccountInput {
  return {
    accountId: parseAccountId(formData),
  };
}
