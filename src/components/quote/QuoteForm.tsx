"use client";
import { useState } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, RedirectType, redirect } from "next/navigation";
import { request, useWorkflow } from "@/context/Workflow";
import { submission, issue, type Submission } from "@/schemas/quote";
import { titles, visible } from "@/config/questions";
import type { Line } from "@/types/quote";
import { Button } from "../ui/Button";
import { Booking } from "./Booking";
import {
  QuestionField,
  ContactFields,
  ConsentCheckbox,
  ProgressBar,
} from "./Fields";

export function QuoteForm({ type }: { type: Line }) {
  const { session } = useWorkflow();
  if (!session || session.questions.type !== type)
    redirect("/quote?type=" + type, RedirectType.replace);
  if (session.success) redirect("/quote/sent");
  return (
    <Intake
      key={session.id}
      initial={{
        type,
        zip: session.zip,
        id: session.id,
        referrer: session.referrer,
        version: 1,
        answers: {},
        consent: "",
        name: "",
        contact: "",
        referral: "",
      }}
    />
  );
}
function Intake({ initial }: { initial: Submission }) {
  const { session, set } = useWorkflow();
  const router = useRouter();
  const form = useForm<Submission>({
    resolver: zodResolver(submission),
    mode: "onChange",
    defaultValues: initial,
  });
  const [failure, setFailure] = useState("");
  const {
    control,
    handleSubmit,
    formState: { isValid, isSubmitting },
  } = form;
  const a = useWatch({ control, name: "answers" });
  if (!session) return null;
  const contractor = a.role === "Contractor";
  const fields = visible(session.questions.fields, a);
  const groups = Array.from({ length: 8 }, (_, i) =>
    fields.filter((f) => f.n === i + 1),
  );
  const completed = groups.filter((group) => group.every((f) => !issue(f, a)));
  const skipOptional =
    completed.length < 8 && !a.lender && initial.type === "builders-risk";
  const count = contractor ? 1 : completed.length - Number(skipOptional);
  const send = handleSubmit(async (data) => {
    setFailure("");
    try {
      const receipt = await request("quotes", data);
      if (!receipt.reference || !receipt.submittedAt)
        throw new Error("Missing receipt. Please retry.");
      set({ ...session, success: { receipt, data } });
      router.replace("/quote/sent");
    } catch (e) {
      setFailure(e instanceof Error ? e.message : "Please retry.");
    }
  });
  return (
    <FormProvider {...form}>
      <form autoComplete="off" noValidate onSubmit={send}>
        <fieldset className="stack" disabled={isSubmitting}>
          <ProgressBar title={titles[initial.type]} count={count} />
          {groups.map(([first, ...rest], i) => {
            if (!first || (contractor && i > 0) || first.key === "employees")
              return null;
            const extras = first.key === "sales" ? groups[4] : rest;
            const paired = extras.length > 0 && first.key !== "tenure";
            return (
              <div className="qn" key={first.key}>
                <span>{first.n}</span>
                <div className="grid gap-1">
                  <div className={paired ? "two" : "grid gap-[10px]"}>
                    <QuestionField field={first} />
                    {extras.length === 2 ? (
                      <div className="two">
                        {extras.map((f) => (
                          <QuestionField key={f.key} field={f} />
                        ))}
                      </div>
                    ) : (
                      extras.map((f) => <QuestionField key={f.key} field={f} />)
                    )}
                  </div>
                  {first.hint && !contractor && (
                    <span className="sm">{first.hint}</span>
                  )}
                </div>
              </div>
            );
          })}
          {contractor ? (
            <>
              <p className="warnline">
                Demo · The yearly contractor question set isn’t available.
                Please book a call instead.
              </p>
              <div>
                <Booking primary />
              </div>
            </>
          ) : (
            <>
              {session.state === "OH" &&
                Number(a.employees?.replaceAll(",", "")) > 0 && (
                  <p className="warnline" role="status">
                    You have employees in Ohio, so workers’ comp comes from the
                    state fund (Ohio BWC), not from this policy. The agent can
                    walk you through it.
                  </p>
                )}
              <ContactFields />
              <ConsentCheckbox />
              {failure && <p role="alert">{failure}</p>}
              <div className="btns">
                <Button type="submit" disabled={!isValid || isSubmitting}>
                  {isSubmitting ? "Sending…" : "Send to Northfield Lane"}
                </Button>
                <Booking />
              </div>
              <p className="never">
                We never ask for a Social Security number, date of birth, tax ID
                or bank details here.
              </p>
            </>
          )}
        </fieldset>
      </form>
    </FormProvider>
  );
}
