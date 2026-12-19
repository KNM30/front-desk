import "./globals.css";
import { Workflow } from "@/context/Workflow";
export const metadata = {
  title: "Request a quote | Northfield Lane Insurance",
  robots: { index: false },
};
export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Workflow>
          <main className="mx-auto w-full max-w-[650px] p-[18px]">
            {children}
            <p className="sm mt-5">
              Demo only · Use fictional details. No messages are sent.
            </p>
          </main>
        </Workflow>
      </body>
    </html>
  );
}
