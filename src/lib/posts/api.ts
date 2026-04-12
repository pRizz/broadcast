import { action, query } from "@solidjs/router";
import {
  archivePostDraft as archivePostDraftServer,
  createPostDraft as createPostDraftServer,
  deletePostDraft as deletePostDraftServer,
  getDraftWorkspace as getDraftWorkspaceServer,
  updatePostDraft as updatePostDraftServer,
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
