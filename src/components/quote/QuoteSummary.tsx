import { addBusinessDays, format } from "date-fns";
import { toZonedTime } from "date-fns-tz";
import type { Submission } from "@/schemas/quote";
import type { Receipt } from "@/types/quote";
import { titles, visible, sets } from "@/config/questions";
import { Booking } from "./Booking";
export function QuoteSummary({
  data,
  receipt,
}: {
  data: Submission;
  receipt: Receipt;
}) {
  const date = toZonedTime(receipt.submittedAt, "America/New_York");
  const { answers: a, type, zip } = data;
  const builder = type === "builders-risk";
  const answers = visible(sets[type].fields, a)
    .filter((f) => a[f.key])
    .map((f) => {
      const value = a[f.key];
      if (f.kind === "money")
        return "$" + Number(value.replace(/[$,]/g, "")).toLocaleString("en-US");
      if (f.kind === "date")
        return format(new Date(value + "T12:00:00"), "MMM d, yyyy");
      const labels: Record<string, string> = {
        employees: "Employees",
        area: "Square feet",
        claims: "Claims",
        year: "Built",
        roof: "Roof age",
        lease: "Lease",
        policy: "Current policy",
        lender: "Lender",
      };
      return labels[f.key] ? labels[f.key] + ": " + value : value;
    });
  return (
    <div className="card">
      <div className="ok">
        <span className="dot">
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
          >
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </span>
        <div>
          <h1 className="text-[16px] font-semibold">
            Sent to Northfield Lane Insurance
          </h1>
          <p className="sm">
            Reference {receipt.reference} ·{" "}
            {format(date, "EEEE, MMMM d, h:mm aaa")} ET
          </p>
        </div>
      </div>
      <dl className="kv">
        <dt>What happens next</dt>
        <dd>
          A licensed agent will {data.contact.includes("@") ? "email" : "call"}{" "}
          you by {format(addBusinessDays(date, 1), "EEEE, h:mm aaa")} ET.
        </dd>
        <dt>What you shared</dt>
        <dd>{[titles[type], zip, ...answers].join(" · ")}</dd>
      </dl>
      <div className="sm">
        <b className="text-[#0d0d0d]">The agent may also ask: </b>
        {builder
          ? "distance to the nearest fire hydrant, site security such as fencing or cameras, your builder's details, square footage, and any soft costs you want covered."
          : "Demo · Business follow-up details are pending agency review."}
      </div>
      <p className="warnline">
        Nothing is covered until a licensed agent binds a policy.
        {builder &&
          a.lender &&
          !/^(none|no|n\/a)$/i.test(a.lender) &&
          " Ask the agent to name " + a.lender.split(",")[0] + " on it."}
      </p>
      <div className="btns">
        <Booking primary label="Pick a call time" />
      </div>
    </div>
  );
}
