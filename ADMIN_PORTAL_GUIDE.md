# Admin Portal Setup Guide

This guide explains the implementation of a dedicated admin portal for your SIFT Stock application with security, user management, and analytics features.

## Architecture Overview

### Key Components

1. **Admin Authentication** - Separate admin sign-in flow at `/admin-sign-in`
2. **Admin Guard** - Middleware-based access control ensuring only admins can access `/admin/*` routes
3. **Admin Dashboard** - Central hub with analytics, user statistics, and management tools
4. **Convex Backend** - Secure server-side functions for admin operations

## Files Created

### Convex Backend

#### `convex/auth.config.ts` (New)
- Clerk authentication configuration for Convex
- Must be configured with your actual Clerk domain

#### `convex/admin.ts` (Updated)
New functions added:

- **`createOrUpdateAdmin()`** - Mutation that creates or updates an admin user record on first login
  - Only allows `admin@exa.com` email
  - Auto-creates user with `admin` role and `enterprise` plan
  - Called automatically on admin sign-in

- **`getAdminStats()`** - Query that returns dashboard statistics
  - Total users count
  - Active subscriptions
  - Revenue estimates
  - Critical issues count
  - Breakdown by role and plan

- **`searchUsers()`** - Query to search users by email or username
  - Returns filtered user list
  - Used in user management interface

- **`getUserDetails()`** - Query to get comprehensive user information
  - Includes subscription data
  - Admin logs specific to user
  - Usage logs

- **`updateUserRole()`** - Mutation to change user role
  - Roles: `user`, `pro`, `admin`
  - Logs all changes

- **`updateUserPlan()`** - Mutation to change subscription plan
  - Plans: `free`, `pro`, `enterprise`
  - Logs all changes

### Frontend Components

#### `components/admin/admin-guard.tsx` (Existing, unchanged)
- Protects all admin routes
- Redirects non-authenticated users to sign-in
- Redirects non-admin users to dashboard

#### `components/admin/admin-dashboard-stats.tsx` (New)
- Displays key platform metrics
- Statistics cards for:
  - Total users
  - Active subscriptions
  - Total revenue
  - Critical issues
  - Users by role breakdown
  - Users by plan breakdown

#### `components/admin/admin-user-manager.tsx` (New)
- Search users by email or username
- Select user to view details
- Update user role and plan
- Adjust wallet balance

### Pages

#### `app/(auth)/admin-sign-in/[[...admin-sign-in]]/page.tsx` (New)
- Dedicated admin sign-in page
- Clerk sign-in UI
- Auto-creates user record on first login
- Redirects to `/admin` on success
- Redirects non-admin users back to regular sign-in

#### `app/(admin)/admin/page.tsx` (Updated)
- Main admin hub
- Navigation links to all admin sections
- Displays admin overview

#### `app/(admin)/admin/dashboard/page.tsx` (New)
- Comprehensive admin dashboard
- Statistics overview
- User management interface

### Other Files

#### `middleware.ts` (Updated)
- Added `/admin-sign-in(.*)` to public routes
- Protects all `/admin(.*)` routes with Clerk authentication

#### `app/(auth)/sign-in/[[...sign-in]]/page.tsx` (Updated)
- Added link to admin sign-in page
- Visual indicator for admin users

#### `convex/schema.ts` (Updated)
- Added optional `name` field to users table
- Stores admin's full name from Clerk

## Security Implementation

### Email-Based Access Control
Only `admin@exa.com` can create admin accounts:

```typescript
if (args.email !== "admin@exa.com") {
  throw new Error("Only admin@exa.com can create admin accounts.");
}
```

### Server-Side Authorization
All admin functions require `requireAdmin()` check:

```typescript
async function requireAdmin(ctx: QueryCtx | MutationCtx): Promise<Doc<"users">> {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new Error("Not authenticated.");
  
  const user = await ctx.db.query("users").withIndex("by_clerk_id", ...).unique();
  
  if (user?.role !== "admin") {
    throw new Error("Admin privileges required.");
  }
  
  return user;
}
```

### Route Protection
- Middleware protects all `/admin/*` routes
- Client-side `AdminGuard` component prevents UI rendering
- Server-side mutations check admin status

### Audit Logging
All admin actions are logged to `adminLogs` table:

```typescript
await ctx.db.insert("adminLogs", {
  adminId: admin._id,
  action: `updateUserRole(${args.newRole})`,
  targetUser: target._id,
  timestamp: Date.now()
});
```

## Setup Instructions

### 1. Update Clerk Auth Config

Edit `convex/auth.config.ts` with your actual Clerk domain:

```typescript
export default {
  providers: [
    {
      domain: "https://your-clerk-instance.clerk.accounts.dev",
      applicationID: "convex",
    },
  ],
};
```

Get your domain from Clerk Dashboard → API Keys → Clerk Endpoints

### 2. Deploy Convex Schema

The schema has been updated with the new `name` field. Deploy:

```bash
npx convex deploy
```

### 3. Create Admin Account

Option A: Direct Database Access
- Create a new user record in Convex with:
  - `clerkId`: Your Clerk user ID
  - `email`: `admin@exa.com`
  - `role`: `admin`
  - `plan`: `enterprise`
  - `createdAt`: Current timestamp

Option B: First Login
- Sign up with `admin@exa.com` in Clerk
- Visit `/admin-sign-in`
- Auto-creation will trigger during sign-in

### 4. Test Admin Portal

1. Sign in at `/admin-sign-in` with `admin@exa.com`
2. Should redirect to `/admin`
3. Should see admin dashboard
4. Navigate to `/admin/dashboard` for full management interface

## User Management Features

### View User Statistics
- Dashboard shows total users by role and plan
- Real-time counts of active subscriptions
- Revenue estimates

### Search Users
- Search by email address
- Search by username
- Click to select and view details

### Modify User Accounts
- Change role: `user` → `pro` → `admin`
- Change plan: `free` → `pro` → `enterprise`
- Adjust wallet balance (add/subtract funds)
- All changes logged in audit trail

## Admin Routes

- `/admin` - Main admin hub
- `/admin/dashboard` - Analytics & user management
- `/admin/users` - User list and management
- `/admin/subscriptions` - Billing information
- `/admin/analytics` - Platform analytics
- `/admin/logs` - Audit logs
- `/admin/transactions` - Trade history
- `/admin/risk` - Risk analysis

## Database Tables

### Updated Tables

**users** - Added optional `name` field
```typescript
{
  _id: Id<'users'>,
  clerkId: string,
  email: string,
  name?: string,
  username?: string,
  role: "user" | "pro" | "admin",
  plan: "free" | "pro" | "enterprise",
  walletBalance?: number,
  createdAt: number,
  ... other fields
}
```

### Related Tables

**adminLogs** - Tracks all admin actions
```typescript
{
  adminId: Id<'users'>,
  action: string,
  targetUser?: Id<'users'>,
  timestamp: number
}
```

**subscriptions** - User subscription data
**payments** - Payment history

## API Functions

### Mutations

#### `createOrUpdateAdmin`
```typescript
mutation({
  clerkId: string,
  email: string,
  name?: string
})
// Returns: userId
```

#### `updateUserRole`
```typescript
mutation({
  userId: Id<'users'>,
  newRole: "user" | "pro" | "admin"
})
// Returns: { ok: true, userId, newRole }
```

#### `updateUserPlan`
```typescript
mutation({
  userId: Id<'users'>,
  newPlan: "free" | "pro" | "enterprise"
})
// Returns: { ok: true, userId, newPlan }
```

#### `adjustUserBalance`
```typescript
mutation({
  userId: Id<'users'>,
  delta: number
})
// Returns: { ok: true, userId, walletBalance }
```

### Queries

#### `getAdminStats`
```typescript
query({})
// Returns: { 
//   totalUsers, activeSubscriptions, totalRevenue,
//   activeErrors, usersByRole, usersByPlan, timestamp
// }
```

#### `getAllUsers`
```typescript
query({})
// Returns: Array of users with subscription status
```

#### `searchUsers`
```typescript
query({ query: string })
// Returns: Array of matching users
```

#### `getUserDetails`
```typescript
query({ userId: Id<'users'> })
// Returns: User with subscription, logs, usage data
```

## Testing the Implementation

### Test Admin Sign-In
1. Visit `/admin-sign-in`
2. Sign in with `admin@exa.com`
3. Should create user record automatically
4. Should redirect to `/admin`

### Test Non-Admin Access
1. Visit `/admin` as regular user
2. Should see "Admins only" message
3. Should have option to return to dashboard

### Test User Management
1. Go to `/admin/dashboard`
2. Search for a user
3. Click to select user
4. Test updating role and plan
5. Verify changes in user details

### Test Audit Trail
1. Make admin changes
2. Check `adminLogs` table
3. Verify all actions are logged with timestamp and admin ID

## Troubleshooting

### "Only admin@exa.com can create admin accounts"
- Make sure you're signing in with the correct email
- Check Clerk user email matches `admin@exa.com`

### "Admin privileges required"
- User doesn't have `role: "admin"` in database
- Create user manually or sign in with admin email

### Changes not appearing
- Push to production: `npx convex deploy`
- Restart development server: `npm run dev`
- Clear browser cache

### Auth config not loading
- Verify `convex/auth.config.ts` exists
- Check domain is correct
- Ensure JWKS endpoint is accessible

## Production Considerations

1. **Email Validation** - Consider expanding allowed admin emails
2. **2FA** - Enable two-factor authentication in Clerk for admin account
3. **Rate Limiting** - Add rate limits to admin mutations
4. **Monitoring** - Monitor admin logs for suspicious activity
5. **Backups** - Regular database backups before bulk admin actions
6. **Audit Trail** - Regularly review admin logs for compliance

## Future Enhancements

- [ ] Role-based permissions system (beyond just admin/non-admin)
- [ ] Bulk user operations
- [ ] Advanced analytics and reporting
- [ ] User impersonation for support
- [ ] API key management for admins
- [ ] Two-factor authentication enforcement
- [ ] Session management and device tracking
- [ ] Admin activity notifications
- [ ] Backup and restore functionality
- [ ] Custom admin roles with granular permissions
