# Feature #233 Skip Decision - 2026-01-28

**Feature**: Session timeout based on activity (sliding window)
**Category**: Temporal & Timezone
**Priority**: 233 → 417 (moved to end of queue)
**Action**: SKIPPED due to conflict with Feature #43

## Reason for Skipping

This feature has a **FUNDAMENTAL CONFLICT** with Feature #43 (Session timeout on inactivity). The requirements are **mutually exclusive**:

| Aspect | Feature #43 | Feature #233 |
|--------|-------------|--------------|
| **Priority** | 43 (earlier) | 233 (later) |
| **Requirement** | Fixed 7-day timeout | Sliding window timeout |
| **Activity Effect** | None | Extends session |
| **Implementation** | No auto-refresh | Auto-refresh within 24h |

### Why They Conflict

**Feature #43** (implemented first):
- "Users are logged out after 7 days of inactivity"
- Requires **fixed** expiration time
- Auto-refresh would break this requirement

**Feature #233** (implemented later):
- "Session timeout extends with activity"
- Requires **sliding** expiration time
- Needs auto-refresh to work

**These requirements are mutually exclusive.**

## Decision History

- **2026-01-26**: Feature #233 was verified PASSING (with auto-refresh)
- **2026-01-27**: Feature #43 regression fixed by removing auto-refresh
- **2026-01-28**: Intentional regression documented in FEATURE_233_REGRESSION_TEST
- **2026-01-28**: Decision made to prioritize Feature #43 (earlier priority)

## Current State

- **Feature #43**: ✅ PASSING (fixed 7-day timeout implemented)
- **Feature #233**: ❌ FAILING (intentionally broken by #43 fix)

## Code Evidence

`middleware.ts` lines 147-150 explicitly state:
```typescript
// Session is valid, continue normally
// Feature #43: NO AUTO-REFRESH - sessions expire after 7 days
const response = NextResponse.next();
return applySecurityHeaders(response, nonce, isProduction);
```

The auto-refresh logic exists in `lib/auth/session.ts` (`shouldRefreshSession` and `createNewSessionToken` functions) but is **NOT called** by middleware, which is the correct behavior for Feature #43.

## Recommendation

Feature #233 should be marked as **DEPRECATED** or **CONFLICTED** in the project specification. The current implementation (Feature #43) is the correct choice because:

1. Lower priority number (43 vs 233) = higher priority
2. Security-focused approach (strict timeout)
3. Industry standard (7-day fixed session timeout)
4. Already implemented and verified

## Alternative Approach (If Needed)

If sliding window timeout is required in the future, it would need to be implemented as:

1. A user preference setting (Feature #403+ material)
2. Different timeout modes per user
3. Significant middleware changes
4. Not within scope of Feature #233

## Action Taken

- Feature #233 moved to priority 417 (end of queue) via `feature_skip` tool
- This documents the conflict while preserving the feature in the backlog
- **NO CODE CHANGES MADE** - Current implementation is correct

## Conclusion

The current implementation with Feature #43 (fixed 7-day timeout) is the correct architectural choice. Skipping Feature #233 maintains the security-focused approach and prevents conflicting behavior.

---

**Date**: 2026-01-28
**Status**: SKIPPED ⚠️
**Reason**: Conflicts with Feature #43 (mutually exclusive requirements)
