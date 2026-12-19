import { sets } from "../src/config/questions";
console.log(
  "insert into public.agencies(slug,name,states,reply_days) values ('northfield-lane','Northfield Lane Insurance',array['OH','IN'],1);",
);
for (const s of Object.values(sets))
  console.log(
    `insert into public.question_sets(agency,line,version,definition) values ('northfield-lane','${s.type}',${s.version},'${JSON.stringify(s).replaceAll("'", "''")}');`,
  );
