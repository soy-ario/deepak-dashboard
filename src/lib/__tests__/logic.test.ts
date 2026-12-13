import { describe, expect, it } from "vitest";
import { periodFor, periodLabel, resetLabel } from "../billing";
import { detectKind, detectPlatform, youtubeId } from "../youtube";
import { doneCount, getSteps, nextStep } from "../steps";
import { clock, compact, minutes } from "../format";
import type { Project } from "../types";

const ist = (s: string) => new Date(s + "+05:30");

describe("billing period", () => {
  it("starts Dec 13 and ends before Jan 13 (IST)", () => {
    const p = periodFor(ist("2026-12-13T00:00:00"));
    expect(p.start.toISOString()).toBe(ist("2026-12-13T00:00:00").toISOString());
    expect(p.end.toISOString()).toBe(ist("2027-01-13T00:00:00").toISOString());
    expect(periodLabel(p)).toBe("Dec 13 – Jan 12");
    expect(resetLabel(p)).toBe("Jan 13");
  });
  it("puts Jan 12 late evening IST in the Dec period", () => {
    expect(periodFor(ist("2027-01-12T23:59:00")).start).toEqual(ist("2026-12-13T00:00:00"));
  });
  it("puts Jan 13 IST in the next period", () => {
    expect(periodFor(ist("2027-01-13T00:00:00")).start).toEqual(ist("2027-01-13T00:00:00"));
  });
  it("handles a date before the 13th in January (rolls to previous year)", () => {
    expect(periodFor(ist("2027-01-05T10:00:00")).start).toEqual(ist("2026-12-13T00:00:00"));
  });
});

describe("links", () => {
  it("reads youtube ids from all url shapes", () => {
    expect(youtubeId("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=3")).toBe("dQw4w9WgXcQ");
    expect(youtubeId("https://youtu.be/dQw4w9WgXcQ?si=x")).toBe("dQw4w9WgXcQ");
    expect(youtubeId("https://youtube.com/shorts/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(youtubeId("https://m.youtube.com/live/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(youtubeId("https://example.com/watch?v=dQw4w9WgXcQ")).toBeNull();
  });
  it("detects platform and kind", () => {
    expect(detectPlatform("https://www.instagram.com/reel/abc/")).toBe("instagram");
    expect(detectPlatform("https://fb.watch/xyz")).toBe("facebook");
    expect(detectPlatform("https://m.facebook.com/watch?v=1")).toBe("facebook");
    expect(detectPlatform("not a url")).toBeNull();
    expect(detectKind("https://www.instagram.com/reel/abc/")).toBe("short");
    expect(detectKind("https://www.facebook.com/reels/123")).toBe("short");
    expect(detectKind("https://youtube.com/shorts/abc")).toBe("short");
    expect(detectKind("https://youtube.com/watch?v=abc")).toBe("long");
  });
});

const blank: Project = {
  id: "1", title: "Ikigai", created_at: new Date(), reference_url: null, script_text: null,
  script_file_id: null, script_approved_at: null, intro_file_id: null, intro_file_name: null,
  outro_file_id: null, outro_file_name: null, voice_file_id: null, voice_file_name: null,
  voice_seconds: null, voice_approved_at: null, final_file_id: null, final_file_name: null,
  final_approved_at: null, drive_folder_id: null, published_at: null, assets_deleted_at: null,
  final_deleted_at: null,
};

describe("steps", () => {
  it("starts with the reference as next step", () => {
    const s = getSteps(blank);
    expect(doneCount(s)).toBe(0);
    expect(nextStep(s)?.key).toBe("reference");
  });
  it("an unapproved script is waiting for review, and is the next step", () => {
    const s = getSteps({ ...blank, reference_url: "https://x", script_text: "Once…" });
    expect(s[1].state).toBe("review");
    expect(nextStep(s)?.action).toBe("Approve script");
    expect(doneCount(s)).toBe(1);
  });
  it("is all done once published with everything approved", () => {
    const d = new Date();
    const s = getSteps({
      ...blank, reference_url: "x", script_text: "x", script_approved_at: d, intro_file_id: "i",
      outro_file_id: "o", voice_file_id: "v", voice_approved_at: d, final_file_id: "f",
      final_approved_at: d, published_at: d,
    });
    expect(doneCount(s)).toBe(7);
    expect(nextStep(s)).toBeNull();
  });
});

describe("format", () => {
  it("formats durations and numbers", () => {
    expect(clock(402)).toBe("6:42");
    expect(clock(3725)).toBe("1:02:05");
    expect(minutes(2250)).toBe("37.5");
    expect(minutes(2400)).toBe("40");
    expect(compact(48213)).toBe("48.2K");
    expect(compact(null)).toBe("–");
  });
});
