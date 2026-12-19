import { test, expect, type Page } from "@playwright/test";
async function fill(p: Page, fields: Record<string, string>) {
  for (const [key, value] of Object.entries(fields))
    await p.locator("#" + key).fill(value);
}
async function next(p: Page, zip: string) {
  await fill(p, { zip });
  await p.getByText("Next: 8 questions").click();
}
async function fits(p: Page) {
  expect(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  ).toBe(true);
}
test("ineligible, unknown, booking and unearned receipt", async ({
  page: p,
}) => {
  await p.goto("/quote/sent");
  await expect(p.locator("#zip")).toBeVisible();
  await next(p, "00000");
  await expect(p.locator("main").getByRole("alert")).toContainText("valid");
  await next(p, "90210");
  await expect(p.locator("main").getByRole("alert")).toContainText(
    "can't quote",
  );
  await p.getByText("Something else").click();
  await p.getByRole("button", { name: "Book a call instead" }).click();
  await expect(p.getByRole("dialog")).toBeVisible();
});
for (const route of ["builder", "owner", "lease"])
  test(route, async ({ page: p }) => {
    const builder = route === "builder";
    await p.setViewportSize({ width: builder ? 1200 : 360, height: 850 });
    await p.goto(builder ? "/quote" : "/quote?type=bop");
    await fits(p);
    await next(p, route === "owner" ? "46204" : "43035");
    const press = (text: string) => p.getByText(text, { exact: true }).click();
    await expect(p.getByRole("checkbox")).not.toBeChecked();
    if (builder) {
      await press("Contractor");
      await expect(p.locator("#address")).toBeHidden();
      await press("Owner");
      await press("New build");
      await press("Wood frame");
      await press("Not yet");
      await fill(p, {
        value: "$540,000",
        start: "2027-01-15",
        finish: "2027-09-30",
        lender: "Sample Bank, construction loan",
      });
    } else {
      await press("Lease");
      await fill(p, { lease: "Liability" });
      await press("Own");
      await expect(p.locator("#lease")).toBeHidden();
      await fill(p, { year: "2000", roof: "5" });
      if (route === "lease") {
        await press("Lease");
        await fill(p, { lease: "Liability" });
      }
      await press("None");
      await fill(p, {
        business: "Cafe",
        sales: "380000",
        employees: "6",
        area: "1,400",
        needed: "2027-02-01",
        policy: "None yet",
      });
      await expect(p.getByText(/Ohio BWC/)).toHaveCount(
        route === "lease" ? 1 : 0,
      );
    }
    await fill(p, {
      address: "Sample Drive",
      name: "Alex Romero",
      contact: builder ? "6145550177" : "taylor@thirdshift.example",
      referral: "Website",
    });
    await fits(p);
    const send = p.getByRole("button", { name: "Send to Northfield Lane" });
    if (process.env.CAPTURES)
      await p
        .locator("main")
        .screenshot({ path: process.env.CAPTURES + "/" + route + ".png" });
    await expect(send).toBeDisabled();
    await p.getByRole("checkbox").check();
    await expect(send).toBeEnabled();
    if (builder) {
      await fill(p, { contact: "alex@sample.example" });
      await expect(p.getByRole("checkbox")).not.toBeChecked();
      await fill(p, { contact: "6145550177" });
      await p.getByRole("checkbox").check();
      await p.route(
        "**/api/quotes",
        (r) => r.fulfill({ status: 503, json: { error: "Retry" } }),
        { times: 1 },
      );
      await send.click();
      await expect(p.locator("main").getByRole("alert")).toHaveText("Retry");
      await expect(p).toHaveURL(/builders-risk/);
    }
    await send.click();
    await expect(p.getByText(/Reference FD-/)).toBeVisible();
    await fits(p);
    if (process.env.CAPTURES)
      await p
        .locator("main")
        .screenshot({ path: process.env.CAPTURES + "/" + route + "-sent.png" });
    await press("Pick a call time");
    await expect(p.getByRole("dialog")).toBeVisible();
  });
