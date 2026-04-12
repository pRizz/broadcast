import { action, query } from "@solidjs/router";
import {
  archivePostDraft as archivePostDraftServer,
  createPostDraft as createPostDraftServer,
  deletePostDraft as deletePostDraftServer,
  getDraftWorkspace as getDraftWorkspaceServer,
  queuePostDraft as queuePostDraftServer,
  updatePostDraft as updatePostDraftServer,
  updateQueueDestinationStatus as updateQueueDestinationStatusServer,
} from "./server";

export const getDraftWorkspace = query(async () => {
  "use server";

  return getDraftWorkspaceServer();
}, "draftWorkspace");

export const createPostDraft = action(async (formData: FormData) => {
  "use server";

  return createPostDraftServer(formData);
}, "createPostDraft");

export const updatePostDraft = action(async (formData: FormData) => {
  "use server";

  return updatePostDraftServer(formData);
}, "updatePostDraft");

export const archivePostDraft = action(async (formData: FormData) => {
  "use server";

  return archivePostDraftServer(formData);
}, "archivePostDraft");

export const deletePostDraft = action(async (formData: FormData) => {
  "use server";

  return deletePostDraftServer(formData);
}, "deletePostDraft");

export const queuePostDraft = action(async (formData: FormData) => {
  "use server";

  return queuePostDraftServer(formData);
}, "queuePostDraft");

export const updateQueueDestinationStatus = action(
  async (formData: FormData) => {
    "use server";

    return updateQueueDestinationStatusServer(formData);
  },
  "updateQueueDestinationStatus",
);
