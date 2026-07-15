/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as admin from "../admin.js";
import type * as ai from "../ai.js";
import type * as aiChat from "../aiChat.js";
import type * as aiProjects from "../aiProjects.js";
import type * as billing from "../billing.js";
import type * as http from "../http.js";
import type * as market from "../market.js";
import type * as monitoring from "../monitoring.js";
import type * as moomoo from "../moomoo.js";
import type * as notifications from "../notifications.js";
import type * as researchWorkspace from "../researchWorkspace.js";
import type * as seedAdmin from "../seedAdmin.js";
import type * as trades from "../trades.js";
import type * as users from "../users.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  admin: typeof admin;
  ai: typeof ai;
  aiChat: typeof aiChat;
  aiProjects: typeof aiProjects;
  billing: typeof billing;
  http: typeof http;
  market: typeof market;
  monitoring: typeof monitoring;
  moomoo: typeof moomoo;
  notifications: typeof notifications;
  researchWorkspace: typeof researchWorkspace;
  seedAdmin: typeof seedAdmin;
  trades: typeof trades;
  users: typeof users;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
