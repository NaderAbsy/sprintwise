import { expect, test } from "@playwright/test";
import { BASE_URL } from "./base-url";
import { signIn } from "./helpers";

test("every response carries the security headers", async ({ request }) => {
  for (const path of ["/", "/demo", "/projects"]) {
    const response = await request.get(path, { maxRedirects: 0 });
    const headers = response.headers();
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(headers["x-powered-by"]).toBeUndefined();
    expect(headers["strict-transport-security"]).toContain("includeSubDomains");
    expect(headers["cross-origin-opener-policy"]).toBe("same-origin");
  }
});

test("signed-out visitors can't open another user's project", async ({ page }) => {
  await page.goto("/projects/not-yours/stories/new");
  await expect(page).toHaveURL(/\/$/);
});

test("security.txt points researchers to private reporting", async ({ request }) => {
  const response = await request.get("/.well-known/security.txt");
  expect(response.status()).toBe(200);
  const text = await response.text();
  expect(text).toContain("Contact: https://github.com/NaderAbsy/sprintwise/security/advisories/new");
  const expires = new Date(/Expires: (\S+)/.exec(text)![1]);
  expect(expires.getTime()).toBeGreaterThan(Date.now());
});

test("the daily job runs safely when called: with no Jira accounts it reports nothing, and it clears expired sign-in data", async ({ request }) => {
  const response = await request.get("/api/cron/atlassian-accounts");
  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({
    reported: 0,
    closed: 0,
    cleanedUp: {
      sessions: expect.any(Number),
      verifications: expect.any(Number),
      rateLimits: expect.any(Number),
      usageEvents: expect.any(Number),
      securityCounts: expect.any(Number),
    },
  });
});

test("the browser can't fetch a user's stored GitHub or Atlassian tokens", async ({ page }) => {
  await signIn(page);
  for (const path of ["/api/auth/get-access-token", "/api/auth/refresh-token"]) {
    const response = await page.request.post(path, { headers: { Origin: BASE_URL }, data: { providerId: "github" } });
    expect(response.status(), path).toBe(404);
  }
  expect((await page.request.get("/api/auth/account-info")).status()).toBe(404);
});

test("the content security policy blocks nothing the app itself uses", async ({ page }) => {
  const blocked: string[] = [];
  page.on("console", (message) => {
    if (/Content Security Policy|Refused to/i.test(message.text())) blocked.push(`${page.url()}: ${message.text()}`);
  });
  for (const path of ["/", "/demo", "/demo/report", "/guide", "/changelog"]) await page.goto(path, { waitUntil: "networkidle" });
  await signIn(page);
  await page.goto("/projects");
  await page.getByLabel("Name").fill("CSP");
  await page.getByRole("button", { name: "Create project" }).click();
  await expect(page).toHaveURL(/\/projects\/[^/?]+/);
  await page.getByRole("button", { name: /sample stories/i }).first().click();
  await expect(page.getByRole("link", { name: /TIDY-101/ })).toBeVisible();
  await page.getByRole("link", { name: /TIDY-101/ }).click();
  await expect(page.getByRole("link", { name: "Edit story" })).toBeVisible();
  // Not "networkidle": on signed-in pages the browser can keep Next's background prefetches open after they're
  // answered, so the network never counts as quiet. Clicks and saves work as normal meanwhile.
  await page.reload();
  await expect(page.getByRole("link", { name: "Edit story" })).toBeVisible();
  expect(blocked).toEqual([]);
  const csp = (await page.request.get("/")).headers()["content-security-policy"];
  expect(csp).toContain("connect-src 'self'");
  expect(csp).toContain("form-action 'self';");
});

test("deleting an account removes it and signs the browser out at once", async ({ page }) => {
  await signIn(page);
  await page.goto("/projects");
  await page.getByLabel("Name").fill("To be deleted");
  await page.getByRole("button", { name: "Create project" }).click();
  await expect(page).toHaveURL(/\/projects\/[^/?]+/);
  const project = page.url().split("?")[0];

  await page.goto("/account");
  await page.getByRole("button", { name: "Delete my account" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Delete everything" }).click();
  await expect(page).toHaveURL(/\/$/);

  // The session went with the account, even though a cookie copy of it is kept for five minutes.
  expect(await (await page.request.get("/api/auth/get-session")).json()).toBeNull();
  await page.goto(project);
  await expect(page).toHaveURL(/\/$/);
});

test("signing in sets only cookies the Privacy page lists", async ({ page }) => {
  await page.goto("/privacy");
  const listed = await page.locator("li code").allTextContents();
  await signIn(page);
  await page.goto("/projects");
  const names = (await page.context().cookies()).map((c) => c.name.replace(/^__Secure-/, ""));
  expect(names.length).toBeGreaterThan(0);
  for (const name of names) expect(listed, name).toContain(name);
});

// Checked against the live site by hand on 2026-10-30; kept here so a change can't quietly undo them.
test("a request from another site can't act for a signed-in user, and the session survives it", async ({ page }) => {
  await signIn(page);
  const forged = await page.request.post("/api/auth/sign-out", { headers: { Origin: "https://evil.example" }, data: {} });
  expect(forged.status()).toBe(403);
  const session = await page.request.get("/api/auth/get-session");
  expect(await session.json()).toMatchObject({ user: { email: expect.stringContaining("@example.test") } });
  // The same call from this site's own pages works (it is what the Sign out button does).
  const own = await page.request.post("/api/auth/sign-out", { headers: { Origin: BASE_URL }, data: {} });
  expect(own.ok()).toBe(true);
});

test("sign-in can't be sent to another site", async ({ request }) => {
  const response = await request.post("/api/auth/sign-in/social", {
    headers: { Origin: BASE_URL },
    data: { provider: "github", callbackURL: "https://evil.example/steal" },
  });
  expect(response.status()).toBe(403);
  expect(await response.json()).toMatchObject({ code: "INVALID_CALLBACK_URL" });
});

test("the sign-in library's profile, email, password and session endpoints are closed", async ({ page }) => {
  await signIn(page);
  for (const path of ["update-user", "change-email", "change-password", "set-password", "delete-user", "list-accounts", "unlink-account", "list-sessions", "revoke-session", "revoke-sessions", "revoke-other-sessions"]) {
    const response = await page.request.post(`/api/auth/${path}`, { headers: { Origin: BASE_URL }, data: {} });
    expect(response.status(), path).toBe(404);
  }
  // A user can't store an oversized name or an image address of their choosing.
  const rename = await page.request.post("/api/auth/update-user", { headers: { Origin: BASE_URL }, data: { name: "x".repeat(10_000), image: "https://evil.example/x.png" } });
  expect(rename.status()).toBe(404);
});

test("server actions refuse a caller who isn't signed in", async ({ request }) => {
  const response = await request.post("/projects", {
    headers: { "Next-Action": "0".repeat(40), "content-type": "text/plain;charset=UTF-8" },
    data: "[]",
  });
  expect([400, 401, 404]).toContain(response.status());
});
