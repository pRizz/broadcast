import { z } from "zod";

const draftTitleSchema = z
  .string()
  .trim()
  .min(1, "Draft title is required.")
  .max(120, "Draft title must be 120 characters or fewer.");

const draftBodySchema = z
  .string()
  .trim()
  .min(1, "Draft body is required.")
  .max(5_000, "Draft body must be 5000 characters or fewer.");
const queueIntentSchema = z.enum(["now", "schedule"], {
  message: "Queue intent is invalid.",
});

const draftIdSchema = z.number().int().positive("Draft id is invalid.");
const queueDestinationIdSchema = z
  .number()
  .int()
  .positive("Queued destination id is invalid.");
const destinationAccountIdSchema = z
  .number()
  .int()
  .positive("Choose valid linked accounts.");

const destinationAccountIdsSchema = z
  .array(destinationAccountIdSchema)
  .min(1, "Select at least one enabled linked account.")
  .superRefine((value, context) => {
    const uniqueValue = new Set(value);

    if (uniqueValue.size !== value.length) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Select each linked account at most once.",
      });
    }
  });

export type PostDraftInput = {
  title: string;
  body: string;
  destinationAccountIds: number[];
};

export type UpdatePostDraftInput = PostDraftInput & {
  draftId: number;
};

export type ArchivePostDraftInput = {
  draftId: number;
};

export type DeletePostDraftInput = {
  draftId: number;
};

export type QueuePostDraftInput = {
  draftId: number;
  intent: "now" | "schedule";
  maybeScheduledFor: string;
};

export type UpdateQueueDestinationStatusInput = {
  queueDestinationId: number;
  nextStatus: "paused" | "pending" | "canceled";
};

function readTextField(formData: FormData, fieldName: string): string {
  const maybeEntry = formData.get(fieldName);

  return typeof maybeEntry === "string" ? maybeEntry : "";
}

function parseDraftId(formData: FormData): number {
  const maybeValue = Number.parseInt(readTextField(formData, "draftId"), 10);

  return draftIdSchema.parse(maybeValue);
}

function parseQueueDestinationId(formData: FormData): number {
  const maybeValue = Number.parseInt(
    readTextField(formData, "queueDestinationId"),
    10,
  );

  return queueDestinationIdSchema.parse(maybeValue);
}

function parseDestinationAccountIds(formData: FormData): number[] {
  const maybeDestinationIds = formData
    .getAll("destinationAccountId")
    .filter((entry): entry is string => typeof entry === "string")
    .map((value) => Number.parseInt(value, 10));

  return destinationAccountIdsSchema.parse(maybeDestinationIds);
}

export function parseCreatePostDraftForm(formData: FormData): PostDraftInput {
  return {
    title: draftTitleSchema.parse(readTextField(formData, "title")),
    body: draftBodySchema.parse(readTextField(formData, "body")),
    destinationAccountIds: parseDestinationAccountIds(formData),
  };
}

export function parseUpdatePostDraftForm(
  formData: FormData,
): UpdatePostDraftInput {
  return {
    draftId: parseDraftId(formData),
    ...parseCreatePostDraftForm(formData),
  };
}

export function parseArchivePostDraftForm(
  formData: FormData,
): ArchivePostDraftInput {
  return {
    draftId: parseDraftId(formData),
  };
}

export function parseDeletePostDraftForm(
  formData: FormData,
): DeletePostDraftInput {
  return {
    draftId: parseDraftId(formData),
  };
}

export function parseQueuePostDraftForm(
  formData: FormData,
): QueuePostDraftInput {
  return {
    draftId: parseDraftId(formData),
    intent: queueIntentSchema.parse(readTextField(formData, "intent")),
    maybeScheduledFor: readTextField(formData, "scheduledFor"),
  };
}

export function parseUpdateQueueDestinationStatusForm(
  formData: FormData,
): UpdateQueueDestinationStatusInput {
  return {
    queueDestinationId: parseQueueDestinationId(formData),
    nextStatus: z
      .enum(["paused", "pending", "canceled"])
      .parse(readTextField(formData, "nextStatus")),
  };
}
