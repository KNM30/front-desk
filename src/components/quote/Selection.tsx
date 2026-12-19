"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { request, useWorkflow } from "@/context/Workflow";
import { eligibility } from "@/schemas/quote";
import { Booking } from "./Booking";
import { Button } from "../ui/Button";
const cards = [
  [
    "builders-risk",
    "Builder's Risk",
    "A home or building under construction or renovation",
  ],
  [
    "business-owners",
    "Business Owner's Policy (BOP)",
    "A shop, office, studio or service business, often for a lease",
  ],
  ["other", "Something else", "Home, auto, umbrella: book a call instead"],
];
export function InsuranceCard({
  card,
  selected,
  choose,
}: {
  card: string[];
  selected: boolean;
  choose: () => void;
}) {
  return (
    <label className={"opt " + (selected ? "on" : "")}>
      <input
        type="radio"
        name="line"
        className="rad"
        checked={selected}
        onChange={choose}
      />
      <span>
        <b className="block">{card[1]}</b>
        <span className="sm">{card[2]}</span>
      </span>
    </label>
  );
}
export function Selection({ initial }: { initial?: string }) {
  const [type, choose] = useState(
    initial === "bop"
      ? "business-owners"
      : cards.some((c) => c[0] === initial)
        ? initial!
        : "builders-risk",
  );
  const { set } = useWorkflow();
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<{ zip: string }>();
  const next = handleSubmit(async (values) => {
    try {
      const { state, eligible } = await request("eligibility", values);
      if (!eligible)
        return setError("zip", {
          message:
            "Northfield Lane is licensed in Ohio and Indiana, so it can't quote there. Your state's insurance department lists licensed agents.",
        });
      const questions = await request("questions/" + type);
      set({
        questions,
        state,
        zip: values.zip,
        id: crypto.randomUUID(),
        referrer: document.referrer ? new URL(document.referrer).hostname : "",
      });
      router.push("/quote/" + type);
    } catch (e) {
      setError("zip", {
        message:
          e instanceof Error && e.message.startsWith("Check")
            ? "Enter a valid US ZIP code."
            : "Unable to check your ZIP. Please try again.",
      });
    }
  });
  return (
    <form onSubmit={next} noValidate>
      <fieldset
        className="stack"
        disabled={isSubmitting}
        aria-labelledby="heading"
      >
        <div>
          <h1 id="heading" className="text-[18px] font-semibold">
            What do you need insured?
          </h1>
          <div className="sm">
            Northfield Lane Insurance · licensed in Ohio and Indiana
          </div>
        </div>
        {cards.map((card) => (
          <InsuranceCard
            key={card[0]}
            card={card}
            selected={type === card[0]}
            choose={() => {
              clearErrors();
              choose(card[0]);
            }}
          />
        ))}
        {type !== "other" && (
          <div className="fld">
            <label htmlFor="zip">ZIP code of the property or business</label>
            <input
              id="zip"
              className="in"
              inputMode="numeric"
              maxLength={5}
              aria-invalid={!!errors.zip}
              {...register("zip", {
                validate: (zip) =>
                  eligibility.safeParse({ zip }).success ||
                  "Enter a five-digit ZIP code.",
              })}
            />
            {errors.zip && <p role="alert">{errors.zip.message}</p>}
          </div>
        )}
        <div className="btns">
          {type === "other" ? (
            <Booking primary />
          ) : (
            <Button type="submit">
              {isSubmitting ? "Checking…" : "Next: 8 questions"}
            </Button>
          )}
        </div>
      </fieldset>
    </form>
  );
}
