import { Band } from "@/components/Band";

export const metadata = { title: "Privacy · Dashboard" };

export default function Privacy() {
  return (
    <>
      <Band back>
        <h1 className="mt-5 text-[28px] leading-tight font-semibold tracking-[-0.02em]">Privacy</h1>
      </Band>
      <main className="mx-auto max-w-3xl px-5 pt-6 pb-16 text-[15px] leading-relaxed sm:px-8">
        <div className="max-w-[65ch] space-y-4">
          <p>
            Dashboard is a private tool for producing videos for one client. It has no user accounts and does not
            collect personal data about visitors.
          </p>
          <p>
            <b>Google Drive.</b> When the owner connects Google Drive, Dashboard can only see and change files it
            creates itself (the <code>drive.file</code> permission). It stores uploaded scripts, intros, outros, voice
            recordings and final videos in a “Dashboard” folder, and deletes them after the video is published. It
            cannot read any other file in the Drive.
          </p>
          <p>
            <b>What is stored.</b> Video titles, script text, reference and published links, and public view, like and
            comment counts. Nothing is shared with or sold to anyone.
          </p>
          <p>
            <b>YouTube.</b> Public video statistics are read with the YouTube Data API, under the{" "}
            <a className="underline" href="https://www.youtube.com/t/terms">YouTube Terms of Service</a> and{" "}
            <a className="underline" href="https://policies.google.com/privacy">Google Privacy Policy</a>.
          </p>
          <p>
            <b>Removing access.</b> Disconnect Dashboard any time at{" "}
            <a className="underline" href="https://myaccount.google.com/permissions">myaccount.google.com/permissions</a>.
          </p>
        </div>
      </main>
    </>
  );
}
