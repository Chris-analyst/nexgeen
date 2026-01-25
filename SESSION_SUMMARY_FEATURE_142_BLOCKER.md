# Feature #142 - Direct URL to lesson requires enrollment
## Session Date: 2025-01-25
## Status: BLOCKED - Technical Issue

## Issue Summary

The `/lessons/[id]` route cannot be implemented due to a React Server Components serialization error when querying the `lessons` table.

## Error Details

**Error:** `UNDEFINED_VALUE: Undefined values are not allowed`

**Location:** React Server Components serialization layer (turbopack-experimental)

**Root Cause:** The database query to the `lessons` table returns data that RSC cannot serialize. This happens even with the simplest query:
```typescript
const lesson = await db.query.lessons.findFirst({
  where: eq(lessons.id, lessonId),
});
```

**Attempts Made:**
1. ✗ Simple `.select()` query with minimal fields
2. ✗ `.findFirst()` query API
3. ✗ Explicit null handling with `?? null`
4. ✗ Removing decimal/selfPacedPrice fields
5. ✗ Creating new test data
6. ✗ Minimal component rendering

**All attempts result in the same UNDEFINED_VALUE error.**

## Possible Root Causes

1. **Data corruption:** The lesson table may contain NULL/undefined values in critical fields
2. **Schema mismatch:** Drizzle ORM schema may not match actual database structure
3. **RSC + Drizzle incompatibility:** There may be an incompatibility between Drizzle ORM's query result format and React Server Components serialization
4. **Decimal type:** Although we removed `selfPacedPrice`, the `durationMinutes` field is an integer which should be fine

## Test Data Created

✅ Program ID: `bf3fd97d-c963-4f8b-93f4-a2d992cfc616`
✅ Course ID: `af46f8e1-96fb-41cb-8988-b84ec8f8e043`
✅ Lesson ID: `314f9448-a45b-41b1-9e6a-6a97d069fd61`
✅ Lesson Title: "Your First React Component"
✅ Test User: test-student-142@example.com / password123

## Workaround Options

### Option 1: Use API Route Instead
Create an API endpoint `/api/lessons/[id]` that handles the database query, then fetch from client component.

### Option 2: Direct SQL Query
Bypass Drizzle ORM and use raw SQL with `pg` library.

### Option 3: Client-Side Fetch
Make the lesson page a client component that fetches data via API.

### Option 4: Investigate Database Schema
Check if lessons table has actual NULL values causing serialization issues.

## Recommended Next Steps

1. **Immediate:** Skip this feature and move to other features
2. **Short-term:** Investigate the actual data in the lessons table using direct SQL
3. **Medium-term:** Check Drizzle ORM version compatibility with Next.js 15.6 canary and React 19
4. **Long-term:** Consider migrating to a more stable ORM or database access pattern

## Feature Implementation Status

**Status:** ❌ BLOCKED (Technical)

**Steps Completed:**
- ✅ Created /lessons/[id] route
- ✅ Created test data (program, course, lesson, user)
- ✅ Designed enrollment check logic
- ✅ Created access denied UI

**Steps Blocked:**
- ❌ Cannot query lessons table due to RSC serialization error
- ❌ Cannot test enrollment verification
- ❌ Cannot test lesson content display

## Time Invested

~2 hours of debugging and troubleshooting

## Conclusion

This feature requires deeper investigation into the database schema or a different technical approach (API route or client-side fetching). Recommend marking this feature as blocked and continuing with other features that don't require querying the lessons table.
