#!/usr/bin/env tsx
/**
 * stripe-sync.ts
 *
 * Pulls every completed Stripe checkout session and syncs missing records
 * into Convex. Designed to recover from webhook gaps (e.g. the swapped
 * STRIPE_WEBHOOK_SECRET period) or to bootstrap a fresh deployment.
 *
 * Usage:
 *   npx tsx app/scripts/stripe-sync.ts            # live sync
 *   npx tsx app/scripts/stripe-sync.ts --dry-run  # preview only, no writes
 *   npx tsx app/scripts/stripe-sync.ts --from 2025-01-01  # limit to date range
 *   npx tsx app/scripts/stripe-sync.ts --limit 50         # cap sessions fetched
 *
 * Required env vars (loaded from .env automatically):
 *   STRIPE_SECRET_KEY
 *   NEXT_PUBLIC_CONVEX_URL
 */

import * as fs from "node:fs";
import * as path from "node:path";
import * as readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import Stripe from "stripe";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../convex/_generated/api";

// ─── Env loading ─────────────────────────────────────────────────────────────

function loadEnv(files = [".env.local", ".env"]) {
  const root = path.resolve(process.cwd());
  for (const file of files) {
    const full = path.join(root, file);
    if (!fs.existsSync(full)) continue;
    const lines = fs.readFileSync(full, "utf-8").split("\n");
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      const val = trimmed
        .slice(eq + 1)
        .trim()
        .replace(/^['"]|['"]$/g, ""); // strip surrounding quotes
      if (key && !(key in process.env)) {
        process.env[key] = val;
      }
    }
  }
}

loadEnv();

// ─── CLI args ─────────────────────────────────────────────────────────────────

const args = process.argv.slice(2);
const DRY_RUN = args.includes("--dry-run");
const LIMIT = (() => {
  const i = args.indexOf("--limit");
  return i !== -1 ? Number(args[i + 1]) : 0; // 0 = no limit
})();
const FROM_DATE = (() => {
  const i = args.indexOf("--from");
  if (i === -1) return 0;
  const d = new Date(args[i + 1]);
  return isNaN(d.getTime()) ? 0 : Math.floor(d.getTime() / 1000);
})();

// ─── Config validation ────────────────────────────────────────────────────────

const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY;
const CONVEX_URL = process.env.NEXT_PUBLIC_CONVEX_URL;

if (!STRIPE_SECRET_KEY) {
  console.error("❌  STRIPE_SECRET_KEY is not set. Add it to .env or .env.local.");
  process.exit(1);
}
if (!CONVEX_URL) {
  console.error("❌  NEXT_PUBLIC_CONVEX_URL is not set.");
  process.exit(1);
}

// ─── Clients ─────────────────────────────────────────────────────────────────

const stripe = new Stripe(STRIPE_SECRET_KEY);
const convex = new ConvexHttpClient(CONVEX_URL);

// ─── Types ────────────────────────────────────────────────────────────────────

type SyncResult = {
  sessionId: string;
  purpose: string;
  clerkUserId: string;
  amount: number;
  currency: string;
  status: "synced" | "skipped" | "error" | "dry-run";
  detail: string;
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function cents(value: number | null | undefined): number {
  return typeof value === "number" ? value / 100 : 0;
}

function fmtAmount(amount: number, currency: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
    minimumFractionDigits: 2
  }).format(amount);
}

function fmtDate(ts: number) {
  return new Date(ts * 1000).toISOString().replace("T", " ").slice(0, 19) + " UTC";
}

function colorize(s: string, code: number) {
  return `\x1b[${code}m${s}\x1b[0m`;
}
const green  = (s: string) => colorize(s, 32);
const yellow = (s: string) => colorize(s, 33);
const red    = (s: string) => colorize(s, 31);
const cyan   = (s: string) => colorize(s, 36);
const bold   = (s: string) => colorize(s, 1);
const dim    = (s: string) => colorize(s, 2);

// ─── Core: fetch all completed sessions ──────────────────────────────────────

async function fetchAllCompletedSessions(): Promise<Stripe.Checkout.Session[]> {
  const sessions: Stripe.Checkout.Session[] = [];

  const params: Stripe.Checkout.SessionListParams = {
    limit: 100,
    expand: ["data.subscription", "data.payment_intent"]
  };

  if (FROM_DATE > 0) {
    params.created = { gte: FROM_DATE };
  }

  let fetched = 0;

  process.stdout.write("  Fetching sessions from Stripe");
  for await (const session of stripe.checkout.sessions.list(params)) {
    if (session.status !== "complete") continue;
    sessions.push(session);
    fetched++;
    if (fetched % 25 === 0) process.stdout.write(".");
    if (LIMIT > 0 && fetched >= LIMIT) break;
  }
  process.stdout.write(` done (${fetched} complete)\n`);

  return sessions;
}

// ─── Core: check if session already exists in Convex ────────────────────────

async function isAlreadySynced(sessionId: string): Promise<boolean> {
  try {
    const result = await convex.query(api.billing.isCheckoutSessionSynced, {
      stripeCheckoutSessionId: sessionId
    });
    return result;
  } catch {
    // If query doesn't exist yet, assume not synced (handled below)
    return false;
  }
}

// ─── Core: process a single session ──────────────────────────────────────────

async function processSession(
  session: Stripe.Checkout.Session
): Promise<SyncResult> {
  const purpose = session.metadata?.purpose ?? "unknown";
  const clerkUserId = session.metadata?.clerkUserId ?? "";
  const amount = cents(session.amount_total);
  const currency = session.currency ?? "usd";

  const base = { sessionId: session.id, purpose, clerkUserId, amount, currency };

  if (!clerkUserId) {
    return { ...base, status: "skipped", detail: "No clerkUserId in metadata — not a SIFT session" };
  }

  // Check idempotency
  const alreadySynced = await isAlreadySynced(session.id);
  if (alreadySynced) {
    return { ...base, status: "skipped", detail: "Already in Convex" };
  }

  if (DRY_RUN) {
    return { ...base, status: "dry-run", detail: `Would sync ${purpose}` };
  }

  try {
    if (purpose === "account_deposit") {
      await convex.mutation(api.billing.applyDepositSettlement, {
        clerkId: clerkUserId,
        stripeCheckoutSessionId: session.id,
        stripePaymentIntentId:
          typeof session.payment_intent === "string"
            ? session.payment_intent
            : (session.payment_intent as Stripe.PaymentIntent | null)?.id,
        amount,
        currency,
        status: "settled"
      });
      return { ...base, status: "synced", detail: `Deposit ${fmtAmount(amount, currency)} applied` };
    }

    if (purpose === "plan_upgrade") {
      const plan = session.metadata?.plan === "enterprise" ? "enterprise" : "pro";
      const customerId =
        typeof session.customer === "string"
          ? session.customer
          : (session.customer as Stripe.Customer | null)?.id ?? "";
      const subscriptionId =
        typeof session.subscription === "string"
          ? session.subscription
          : (session.subscription as Stripe.Subscription | null)?.id ?? "";

      if (!subscriptionId) {
        return { ...base, status: "error", detail: "No subscription ID on session" };
      }

      await convex.mutation(api.billing.applySubscriptionCheckout, {
        clerkId: clerkUserId,
        stripeCheckoutSessionId: session.id,
        stripeCustomerId: customerId,
        stripeSubscriptionId: subscriptionId,
        stripeInvoiceId:
          typeof session.invoice === "string" ? session.invoice : undefined,
        stripePaymentIntentId:
          typeof session.payment_intent === "string"
            ? session.payment_intent
            : undefined,
        amount,
        currency,
        plan,
        status: "active",
        currentPeriodEnd: undefined
      });
      return {
        ...base,
        status: "synced",
        detail: `Plan upgraded to ${plan} (${fmtAmount(amount, currency)})`
      };
    }

    return { ...base, status: "skipped", detail: `Unrecognised purpose: "${purpose}"` };
  } catch (err) {
    return {
      ...base,
      status: "error",
      detail: err instanceof Error ? err.message : String(err)
    };
  }
}

// ─── Rendering ────────────────────────────────────────────────────────────────

function printHeader() {
  console.log();
  console.log(bold("  ╔══════════════════════════════════════════════════╗"));
  console.log(bold("  ║          SIFT — Stripe Checkout Sync             ║"));
  console.log(bold("  ╚══════════════════════════════════════════════════╝"));
  console.log();
  if (DRY_RUN) {
    console.log(yellow("  ⚠  DRY-RUN mode — no data will be written to Convex\n"));
  }
  if (FROM_DATE > 0) {
    console.log(dim(`  Date filter: sessions created after ${fmtDate(FROM_DATE)}\n`));
  }
  if (LIMIT > 0) {
    console.log(dim(`  Session limit: ${LIMIT}\n`));
  }
}

function printResults(results: SyncResult[], durationMs: number) {
  const synced   = results.filter((r) => r.status === "synced");
  const dryRuns  = results.filter((r) => r.status === "dry-run");
  const skipped  = results.filter((r) => r.status === "skipped");
  const errors   = results.filter((r) => r.status === "error");

  const colW = [12, 14, 34, 28, 50];
  const sep  = "  " + colW.map((w) => "─".repeat(w)).join("─┼─");

  const hdr = (s: string, w: number) => bold(s.padEnd(w));
  console.log();
  console.log(
    "  " +
      [
        hdr("Session", colW[0]),
        hdr("Purpose", colW[1]),
        hdr("Clerk User", colW[2]),
        hdr("Amount", colW[3]),
        hdr("Result", colW[4])
      ].join(" │ ")
  );
  console.log(sep);

  for (const r of results) {
    const statusIcon =
      r.status === "synced"   ? green("✓ synced") :
      r.status === "dry-run"  ? cyan("◎ dry-run") :
      r.status === "skipped"  ? dim("– skipped") :
                                red("✗ error");

    console.log(
      "  " +
        [
          dim(r.sessionId.slice(-12)).padEnd(colW[0]),
          r.purpose.padEnd(colW[1]),
          r.clerkUserId.padEnd(colW[2]),
          fmtAmount(r.amount, r.currency).padStart(colW[3]),
          `${statusIcon}  ${r.detail}`
        ].join(" │ ")
    );
  }

  console.log(sep);
  console.log();
  console.log(`  ${bold("Summary")}`);
  console.log(`  Sessions processed : ${bold(String(results.length))}`);
  if (DRY_RUN) {
    console.log(`  Would sync         : ${cyan(bold(String(dryRuns.length)))}`);
  } else {
    console.log(`  Synced             : ${green(bold(String(synced.length)))}`);
  }
  console.log(`  Skipped (already)  : ${dim(String(skipped.length))}`);
  console.log(`  Errors             : ${errors.length > 0 ? red(bold(String(errors.length))) : dim("0")}`);
  console.log(`  Duration           : ${dim(durationMs + "ms")}`);

  const syncedAmount = [...synced, ...dryRuns].reduce((s, r) => s + r.amount, 0);
  if (syncedAmount > 0) {
    console.log(
      `  ${DRY_RUN ? "Would sync" : "Total synced"}   : ${green(fmtAmount(syncedAmount, "usd"))}`
    );
  }
  console.log();

  if (errors.length > 0) {
    console.log(red(bold("  Errors:")));
    for (const e of errors) {
      console.log(`  ${red("✗")} ${e.sessionId} — ${e.detail}`);
    }
    console.log();
  }
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  printHeader();

  // Confirm before writing in live mode
  if (!DRY_RUN) {
    const rl = readline.createInterface({ input, output });
    const answer = await rl.question(
      `  ${yellow("⚠")}  This will write to Convex at ${cyan(CONVEX_URL!)}.\n` +
        "  Type  yes  to continue, anything else to abort: "
    );
    rl.close();
    if (answer.trim().toLowerCase() !== "yes") {
      console.log("\n  Aborted.\n");
      process.exit(0);
    }
    console.log();
  }

  console.log("  Step 1/2 — Fetching sessions from Stripe…");
  const sessions = await fetchAllCompletedSessions();

  if (sessions.length === 0) {
    console.log(dim("  No completed sessions found.\n"));
    return;
  }

  console.log(`\n  Step 2/2 — Processing ${sessions.length} session(s)…\n`);
  const start = Date.now();
  const results: SyncResult[] = [];

  for (const session of sessions) {
    const result = await processSession(session);
    results.push(result);

    const icon =
      result.status === "synced"   ? green("✓") :
      result.status === "dry-run"  ? cyan("◎") :
      result.status === "skipped"  ? dim("–") :
                                     red("✗");
    process.stdout.write(
      `  ${icon}  ${dim(session.id.slice(-12))}  ${result.detail}\n`
    );
  }

  printResults(results, Date.now() - start);
}

main().catch((err) => {
  console.error(red("\n  Fatal error:"), err instanceof Error ? err.message : err);
  process.exit(1);
});
