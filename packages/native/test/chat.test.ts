import { describe, expect, it } from "vitest";
import { voiceClock, waveformFor } from "../src/chat.js";

describe("chat helpers", () => {
  it("writes seconds as minutes and seconds", () => {
    expect(voiceClock(7)).toBe("0:07");
    expect(voiceClock(65.4)).toBe("1:05");
    expect(voiceClock(-3)).toBe("0:00");
  });
  it("draws the same waveform for the same note and keeps bars between 0.2 and 1", () => {
    const a = waveformFor("note-1");
    expect(waveformFor("note-1")).toEqual(a);
    expect(waveformFor("note-2")).not.toEqual(a);
    expect(a).toHaveLength(32);
    expect(a.every((bar) => bar >= 0.2 && bar <= 1)).toBe(true);
  });
});
