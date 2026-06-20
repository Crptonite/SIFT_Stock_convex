# Admin API Reference

Quick reference for all admin-related Convex functions.

## Authentication

All admin functions require `ctx.auth.getUserIdentity()` and the user must have `role === "admin"`.

## Mutations

### createOrUpdateAdmin

Creates or updates an admin user record. Only `admin@exa.com` can create admin accounts.

**Called from:** Admin sign-in page on first login

```typescript
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";

const createOrUpdateAdmin = useMutation(api.admin.createOrUpdateAdmin);

await createOrUpdateAdmin({
  clerkId: user.id,
  email: user.primaryEmailAddress?.emailAddress,
  name: user.fullName || undefined
});
```

**Parameters:**
- `clerkId: string` - Clerk user ID
- `email: string` - Must be exactly "admin@exa.com"
- `name?: string` - User's full name (optional)

**Returns:**
- `string` - The created/updated user ID

**Throws:**
- "Not authenticated." - No auth identity
- "Only admin@exa.com can create admin accounts." - Wrong email

---

### updateUserRole

Changes a user's role.

```typescript
const updateUserRole = useMutation(api.admin.updateUserRole);

await updateUserRole({
  userId: user._id,
  newRole: "pro" // "user" | "pro" | "admin"
});
```

**Parameters:**
- `userId: Id<"users">` - Target user ID
- `newRole: "user" | "pro" | "admin"` - New role

**Returns:**
```typescript
{ 
  ok: true, 
  userId: Id<"users">, 
  newRole: "user" | "pro" | "admin" 
}
```

**Throws:**
- "Admin privileges required." - Caller not admin
- "Target user not found." - User doesn't exist

**Side Effects:**
- Creates audit log entry

---

### updateUserPlan

Changes a user's subscription plan.

```typescript
const updateUserPlan = useMutation(api.admin.updateUserPlan);

await updateUserPlan({
  userId: user._id,
  newPlan: "pro" // "free" | "pro" | "enterprise"
});
```

**Parameters:**
- `userId: Id<"users">` - Target user ID
- `newPlan: "free" | "pro" | "enterprise"` - New plan

**Returns:**
```typescript
{ 
  ok: true, 
  userId: Id<"users">, 
  newPlan: "free" | "pro" | "enterprise" 
}
```

**Throws:**
- "Admin privileges required." - Caller not admin
- "Target user not found." - User doesn't exist

**Side Effects:**
- Creates audit log entry

---

### adjustUserBalance

Adjusts a user's wallet balance by a delta amount.

```typescript
const adjustUserBalance = useMutation(api.admin.adjustUserBalance);

await adjustUserBalance({
  userId: user._id,
  delta: 100 // Add $100
});
```

**Parameters:**
- `userId: Id<"users">` - Target user ID
- `delta: number` - Amount to add/subtract (can be negative)

**Returns:**
```typescript
{ 
  ok: true, 
  userId: Id<"users">, 
  walletBalance: number 
}
```

**Throws:**
- "Admin privileges required." - Caller not admin
- "Target user not found." - User doesn't exist
- "Adjustment would drive wallet balance negative." - Result < 0

**Side Effects:**
- Creates audit log entry
- Updates user's walletBalance field

---

### resetUserPlanHistory

Clears a user's used price IDs history.

```typescript
const resetUserPlanHistory = useMutation(api.admin.resetUserPlanHistory);

await resetUserPlanHistory({
  userId: user._id
});
```

**Parameters:**
- `userId: Id<"users">` - Target user ID

**Returns:**
```typescript
{ 
  ok: true, 
  userId: Id<"users"> 
}
```

**Throws:**
- "Admin privileges required." - Caller not admin
- "Target user not found." - User doesn't exist

**Side Effects:**
- Creates audit log entry
- Clears usedPriceIds array

---

## Queries

### getAdminStats

Returns dashboard statistics for the platform.

```typescript
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

const stats = useQuery(api.admin.getAdminStats);
```

**Parameters:** None

**Returns:**
```typescript
{
  totalUsers: number,
  totalTransactions: number,
  totalRevenue: number,
  activeErrors: number,
  activeSubscriptions: number,
  usersByRole: {
    admin: number,
    pro: number,
    user: number
  },
  usersByPlan: {
    free: number,
    pro: number,
    enterprise: number
  },
  timestamp: number
}
```

**Throws:**
- "Admin privileges required." - Caller not admin

**Performance:**
- Queries first 1000 users
- Queries first 1000 trades
- Queries first 1000 subscriptions
- Queries first 1000 errors

---

### getAllUsers

Returns list of all users with subscription information.

```typescript
const allUsers = useQuery(api.admin.getAllUsers);
```

**Parameters:** None

**Returns:**
```typescript
Array<{
  _id: Id<"users">,
  email: string,
  username: string | null,
  role: "user" | "pro" | "admin",
  plan: "free" | "pro" | "enterprise",
  subscriptionStatus: string | null,
  subscriptionPlan: string,
  walletBalance: number,
  usedPriceIds: string[],
  createdAt: number
}>
```

**Throws:**
- "Admin privileges required." - Caller not admin

---

### searchUsers

Searches users by email or username.

```typescript
const searchResults = useQuery(
  api.admin.searchUsers, 
  query.length > 0 ? { query: "john" } : "skip"
);
```

**Parameters:**
- `query: string` - Search term (email or username substring)

**Returns:**
```typescript
Array<{
  _id: Id<"users">,
  email: string,
  username?: string,
  role: "user" | "pro" | "admin",
  plan: "free" | "pro" | "enterprise",
  ... other user fields
}>
```

**Throws:**
- "Admin privileges required." - Caller not admin

**Performance:**
- Returns up to 100 results
- Case-insensitive search

---

### getUserDetails

Gets comprehensive details for a single user.

```typescript
const userDetails = useQuery(
  api.admin.getUserDetails,
  selectedUserId ? { userId: selectedUserId } : "skip"
);
```

**Parameters:**
- `userId: Id<"users">` - User to fetch

**Returns:**
```typescript
{
  // User document fields:
  _id: Id<"users">,
  clerkId: string,
  email: string,
  name?: string,
  username?: string,
  role: "user" | "pro" | "admin",
  plan: "free" | "pro" | "enterprise",
  walletBalance?: number,
  createdAt: number,
  
  // Related data:
  subscription?: {
    _id: Id<"subscriptions">,
    stripeSubscriptionId: string,
    plan: string,
    status: string,
    ... subscription fields
  },
  
  logs: Array<{
    _id: Id<"adminLogs">,
    adminId: Id<"users">,
    action: string,
    timestamp: number
  }>,
  
  usageLogs: Array<{
    _id: Id<"usageLogs">,
    category: "ai" | "market_data",
    units: number,
    createdAt: number
  }>
}
```

**Throws:**
- "Admin privileges required." - Caller not admin
- "User not found." - User doesn't exist

---

### isCurrentUserAdmin

Checks if the current authenticated user is an admin.

```typescript
const isAdmin = useQuery(
  api.admin.isCurrentUserAdmin, 
  isAuthenticated ? {} : "skip"
);
```

**Parameters:** None

**Returns:**
```typescript
boolean
```

**Throws:** None (returns false if not authenticated or not admin)

---

### getAllTransactions

Returns all trades/transactions with user email information.

```typescript
const transactions = useQuery(api.admin.getAllTransactions);
```

**Parameters:** None

**Returns:**
```typescript
Array<{
  _id: Id<"trades">,
  userId: Id<"users">,
  email: string,
  symbol: string,
  side: "BUY" | "SELL",
  market: "SG" | "HKEX",
  qty: number,
  price: number,
  total: number,
  timestamp: number
}>
```

**Throws:**
- "Admin privileges required." - Caller not admin

**Performance:**
- Returns all trades (use getAllUsers instead if only need user list)

---

## Usage Examples

### Dashboard Component

```typescript
export function AdminDashboard() {
  const stats = useQuery(api.admin.getAdminStats);
  
  if (!stats) return <div>Loading...</div>;
  
  return (
    <div>
      <h1>Total Users: {stats.totalUsers}</h1>
      <h2>Active Subscriptions: {stats.activeSubscriptions}</h2>
      <h3>Revenue: ${stats.totalRevenue}</h3>
    </div>
  );
}
```

### User Manager Component

```typescript
export function UserManager() {
  const [searchQuery, setSearchQuery] = useState("");
  const results = useQuery(
    api.admin.searchUsers, 
    searchQuery.length > 0 ? { query: searchQuery } : "skip"
  );
  const updateRole = useMutation(api.admin.updateUserRole);
  
  const handleRoleChange = async (userId, newRole) => {
    await updateRole({ userId, newRole });
  };
  
  return (
    <div>
      <input 
        value={searchQuery}
        onChange={e => setSearchQuery(e.target.value)}
        placeholder="Search..."
      />
      {results?.map(user => (
        <div key={user._id}>
          {user.email}
          <button onClick={() => handleRoleChange(user._id, "pro")}>
            Make Pro
          </button>
        </div>
      ))}
    </div>
  );
}
```

### Server-Side (in Actions)

```typescript
import { action } from "./_generated/server";
import { api } from "./_generated/api";

export const someAdminAction = action({
  args: { userId: v.id("users"), newPlan: v.string() },
  handler: async (ctx, args) => {
    const result = await ctx.runMutation(api.admin.updateUserPlan, {
      userId: args.userId,
      newPlan: args.newPlan as "free" | "pro" | "enterprise"
    });
    return result;
  }
});
```

## Error Handling Pattern

```typescript
const updateRole = useMutation(api.admin.updateUserRole);

try {
  await updateRole({ userId, newRole });
  alert("Role updated successfully");
} catch (error) {
  console.error("Failed to update role:", error);
  if (error.message.includes("Admin privileges required")) {
    // Redirect to login
  } else if (error.message.includes("Target user not found")) {
    // Refresh user list
  } else {
    alert("An error occurred");
  }
}
```

## Audit Log Schema

All admin mutations create entries in the `adminLogs` table:

```typescript
{
  _id: Id<"adminLogs">,
  adminId: Id<"users">, // Who did it
  action: string,        // What they did
  targetUser: Id<"users"> | undefined, // Who it affected
  timestamp: number,     // When it happened
  _creationTime: number, // System field
}
```

**Example action strings:**
- `"updateUserRole(pro)"`
- `"updateUserPlan(enterprise)"`
- `"adjustUserBalance(100)"`
- `"resetUserPlanHistory"`

## Rate Limiting Considerations

Currently no built-in rate limiting. Consider adding:
- Max mutations per minute
- Max queries per second
- Batch operation limits

## Future API Additions

Planned functions not yet implemented:
- `bulkUpdateUserPlan()` - Update multiple users
- `bulkAdjustBalance()` - Adjust multiple balances
- `getAdminActivityReport()` - Admin actions report
- `getUserBillingHistory()` - Detailed billing info
- `suspendUser()` / `activateUser()` - Account status
- `sendAdminNotification()` - In-app notifications
