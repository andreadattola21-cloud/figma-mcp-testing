# Lessons Learned — Figma to Component

This file is updated iteratively as issues are found and resolved.
Check this before starting a new component to avoid repeating mistakes.

## Template

```
### [Issue Title]
**Date:** YYYY-MM-DD
**Problem:** What went wrong
**Root Cause:** Why it happened
**Solution:** How it was fixed
**Prevention:** Rule to avoid recurrence
```

---

<!-- Add new lessons below this line, newest first -->

### Community files not accessible via MCP
**Date:** 2026-04-02
**Problem:** `get_screenshot` and `get_metadata` returned "This figma file could not be accessed" on a Figma Community file.
**Root Cause:** The user is authenticated with a Snam Enterprise account (View seat). Community files don't belong to the user's organization, so MCP cannot access them. Additionally, View seat limits MCP to 6 calls/month.
**Solution:** Duplicate the Community file into personal Drafts (within the organization workspace), then use the new file link. For full MCP access, upgrade to Full/Dev seat.
**Prevention:** Always verify file ownership before starting. Run `whoami` first to check seat type. Community files must be duplicated to Drafts.
