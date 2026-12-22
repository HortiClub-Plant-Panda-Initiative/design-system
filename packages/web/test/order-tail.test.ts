import { describe, expect, it } from "vitest";
import { ORDER_STATUS_META, stepState, timelineSteps } from "@nurserypanda/tokens/commerce";

describe("order timeline tail", () => {
  it("shows no tail for a normal order", () => {
    expect(timelineSteps("packing").tail).toBeNull();
  });
  it("ends a cancelled order with Cancelled", () => {
    const t = timelineSteps("cancelled", { placed: "1:00 pm" });
    expect(t.tail).toBe("cancelled");
    expect(t.cancelled).toBe(true);
  });
  it("shows the three steps, then Coming back, for plants on their way back", () => {
    const t = timelineSteps("returning");
    expect(t.steps).toEqual(["placed", "packing", "on-the-way"]);
    expect(t.tail).toBe("returning");
    expect(t.cancelled).toBe(false);
    expect(stepState(2, t.reached, "returning")).toBe("done");
    expect(ORDER_STATUS_META.returning.label).toBe("Coming back");
  });
  it("ends with Returned once the nursery has the plants", () => {
    expect(timelineSteps("returned").tail).toBe("returned");
    expect(ORDER_STATUS_META.returned.label).toBe("Returned");
  });
});
