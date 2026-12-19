import { useFormContext } from "react-hook-form";
import { wording } from "@/config/questions";
import type { Submission } from "@/schemas/quote";
import type { Field } from "@/types/quote";

export function RadioCardGroup({ field: f }: { field: Field }) {
  const { register } = useFormContext<Submission>();
  return (
    <div className="seg" role="radiogroup" aria-labelledby={f.key}>
      {f.options?.map((opt) => (
        <label key={opt}>
          <input
            type="radio"
            className="sr-only"
            value={opt}
            {...register(`answers.${f.key}`, { shouldUnregister: !!f.when })}
          />
          <span>{opt}</span>
        </label>
      ))}
    </div>
  );
}
export function QuestionField({ field: f }: { field: Field }) {
  const {
    register,
    formState: { errors, touchedFields },
  } = useFormContext<Submission>();
  const error =
    touchedFields.answers?.[f.key] && errors.answers?.[f.key]?.message;
  return (
    <div className="fld">
      {f.options ? (
        <>
          <span className="label" id={f.key}>
            {f.label}
          </span>
          <RadioCardGroup field={f} />
        </>
      ) : (
        <>
          <label htmlFor={f.key} className={f.key === "lease" ? "sr-only" : ""}>
            {f.n === 5 && f.key === "employees" ? "5 · " : ""}
            {f.label}
          </label>
          <input
            className="in"
            type={f.kind === "date" ? "date" : "text"}
            inputMode={
              f.kind === "money"
                ? "decimal"
                : f.kind === "count" || f.kind === "year"
                  ? "numeric"
                  : undefined
            }
            maxLength={300}
            id={f.key}
            placeholder={f.optional ? "Optional" : undefined}
            aria-invalid={!!error}
            aria-describedby={error ? f.key + "-error" : undefined}
            {...register(`answers.${f.key}`, { shouldUnregister: !!f.when })}
          />
        </>
      )}
      {error && (
        <p role="alert" id={f.key + "-error"}>
          {error}
        </p>
      )}
    </div>
  );
}
export function ContactFields() {
  const {
    register,
    setValue,
    getValues,
    formState: { errors, touchedFields },
  } = useFormContext<Submission>();
  return (
    <>
      <div className="two">
        <div className="fld">
          <label htmlFor="name">Name</label>
          <input
            id="name"
            className="in"
            maxLength={300}
            {...register("name")}
          />
          {touchedFields.name && errors.name && (
            <p role="alert">{errors.name.message}</p>
          )}
        </div>
        <div className="fld">
          <label htmlFor="contact">Phone or email</label>
          <input
            id="contact"
            className="in"
            placeholder="alex@sample.example"
            maxLength={300}
            aria-describedby="sample"
            {...register("contact", {
              onChange: (e) => {
                if (getValues("consent") !== wording(e.target.value).text)
                  setValue("consent", "", { shouldValidate: true });
              },
            })}
          />
          <span className="sm" id="sample">
            {touchedFields.contact && errors.contact ? (
              <span role="alert">{errors.contact.message}</span>
            ) : (
              "Demo · .example or (614) 555-0177"
            )}
          </span>
        </div>
      </div>
      <div className="fld">
        <label htmlFor="referral">How did you find us?</label>
        <input
          id="referral"
          className="in"
          maxLength={300}
          placeholder="Optional"
          {...register("referral")}
        />
      </div>
    </>
  );
}
export function ConsentCheckbox() {
  const { watch, setValue } = useFormContext<Submission>();
  const text = wording(watch("contact")).text;
  return (
    <label className="cons">
      <input
        type="checkbox"
        checked={watch("consent") === text}
        onChange={(e) =>
          setValue("consent", e.target.checked ? text : "", {
            shouldValidate: true,
          })
        }
      />
      <span>{text}</span>
    </label>
  );
}
export function ProgressBar({
  title,
  count,
}: {
  title: string;
  count: number;
}) {
  return (
    <h1 className="prog">
      <span>{title}</span>
      <span className="bar">
        <i style={{ width: count * 12.5 + "%" }} />
      </span>
      <span aria-live="polite">{count} of 8</span>
    </h1>
  );
}
