import { describe, expect, it } from "vitest";
import { pilotFinished, wrongTime } from "../lib/jobs/schedule";

describe("pilotFinished", () => {
  const x = { today: "2026-12-21", pilotEnd: "2026-12-18", empty: true, wrapUpSent: true };
  const trading = ["premarket", "intraday", "preclose", "postclose"] as const;
  it("stops every trading and report job once the pilot is over", () => {
    for (const job of trading) expect(pilotFinished({ ...x, job })).toBe(true);
  });
  it("runs everything up to and including the last day", () => {
    for (const job of trading) expect(pilotFinished({ ...x, job, today: "2026-12-18" })).toBe(false);
  });
  it("keeps answering emails", () => expect(pilotFinished({ ...x, job: "inbox" })).toBe(false));
  it("still sells a leftover holding", () => {
    for (const job of trading) expect(pilotFinished({ ...x, job, empty: false })).toBe(false);
  });
  it("still sends a wrap-up that never went out, and no other report", () => {
    expect(pilotFinished({ ...x, job: "postclose", wrapUpSent: false })).toBe(false);
    expect(pilotFinished({ ...x, job: "premarket", wrapUpSent: false })).toBe(true);
  });
});

describe("wrongTime", () => {
  it("lets the normal and backup timers through", () => {
    expect(wrongTime("premarket", "08:33", "16:00")).toBeNull();
    expect(wrongTime("premarket", "08:43", "16:00")).toBeNull();
    expect(wrongTime("postclose", "16:30", "16:00")).toBeNull();
    expect(wrongTime("postclose", "16:40", "16:00")).toBeNull();
  });
  it("stops yesterday's after-close timer, which arrived at 04:33 New York on 16 December", () => {
    expect(wrongTime("postclose", "04:33", "16:00")).toContain("has not closed yet");
    expect(wrongTime("postclose", "15:59", "16:00")).toContain("has not closed yet");
  });
  it("stops yesterday's report timer just after midnight", () => {
    expect(wrongTime("premarket", "00:10", "16:00")).toContain("too early");
    expect(wrongTime("premarket", "06:59", "16:00")).toContain("too early");
  });
  it("respects an early close", () => expect(wrongTime("postclose", "13:05", "13:00")).toBeNull());
  it("leaves the other jobs alone", () => {
    for (const job of ["intraday", "preclose", "inbox"] as const) expect(wrongTime(job, "04:33", "16:00")).toBeNull();
  });
});
