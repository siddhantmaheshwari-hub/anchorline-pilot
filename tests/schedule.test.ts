import { describe, expect, it } from "vitest";
import { wrongTime } from "../lib/jobs/schedule";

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
