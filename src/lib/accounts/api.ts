import { action, query } from "@solidjs/router";
import {
  createLinkedAccount as createLinkedAccountServer,
  getAccountWorkspace as getAccountWorkspaceServer,
  removeLinkedAccount as removeLinkedAccountServer,
  runLinkedAccountReadinessCheck as runLinkedAccountReadinessCheckServer,
  toggleLinkedAccount as toggleLinkedAccountServer,
  updateLinkedAccount as updateLinkedAccountServer,
} from "./server";

export const getAccountWorkspace = query(async () => {
  "use server";

  return getAccountWorkspaceServer();
}, "accountWorkspace");

export const createLinkedAccount = action(async (formData: FormData) => {
  "use server";

  return createLinkedAccountServer(formData);
}, "createLinkedAccount");

export const updateLinkedAccount = action(async (formData: FormData) => {
  "use server";

  return updateLinkedAccountServer(formData);
}, "updateLinkedAccount");

export const toggleLinkedAccount = action(async (formData: FormData) => {
  "use server";

  return toggleLinkedAccountServer(formData);
}, "toggleLinkedAccount");

export const removeLinkedAccount = action(async (formData: FormData) => {
  "use server";

  return removeLinkedAccountServer(formData);
}, "removeLinkedAccount");

export const runLinkedAccountReadinessCheck = action(
  async (formData: FormData) => {
    "use server";

    return runLinkedAccountReadinessCheckServer(formData);
  },
  "runLinkedAccountReadinessCheck",
);
