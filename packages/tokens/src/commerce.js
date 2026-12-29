// Pure rules that every app shares: the words and tone of each order state, how far an order has got, and the discount sum.
// Web and native both import this module, so a label or a step can only change in one place.

/** Whole-number discount, for example 20 for 20% off. 0 when there is no discount. */
export function discountPercent(original, amount) {
  if (!original || original <= amount) return 0;
  return Math.round(((original - amount) / original) * 100);
}

/** The four steps of a delivery, in order. A cancelled order is not a step: it ends the flow. */
export const ORDER_FLOW = ["placed", "packing", "on-the-way", "delivered"];

/** The word and tone of each order state (decision 32B). Icons are drawn by each platform's own icon set. */
export const ORDER_STATUS_META = {
  placed: { label: "Placed", tone: "neutral" },
  packing: { label: "Packing", tone: "warning" },
  "on-the-way": { label: "On the way", tone: "info" },
  delivered: { label: "Delivered", tone: "success" },
  cancelled: { label: "Cancelled", tone: "danger" },
  returning: { label: "Coming back", tone: "info" },
  returned: { label: "Returned", tone: "neutral" },
};

/** What each step of the timeline is called (decision 33A). */
export const ORDER_STEP_LABEL = {
  placed: "Order placed",
  packing: "Packed",
  "on-the-way": "On the way",
  delivered: "Delivered",
};

/**
 * Which steps to draw and how far the order has got. A cancelled order shows only the steps it got through
 * (placed, plus any step that has a time), then Cancelled. An order whose plants are coming back to the nursery
 * shows the steps up to On the way, then Coming back, and finally Returned. `tail` names that last row.
 */
export function timelineSteps(status, times) {
  const cancelled = status === "cancelled";
  const coming = status === "returning" || status === "returned";
  const steps = cancelled
    ? ORDER_FLOW.filter((step) => step === "placed" || (times && times[step]))
    : coming
      ? ORDER_FLOW.slice(0, 3)
      : ORDER_FLOW;
  const reached = cancelled || coming ? steps.length : ORDER_FLOW.indexOf(status);
  return { steps, reached, cancelled, tail: cancelled || coming ? status : null };
}

/** done, now or next for the step at an index. A delivered order has no step that is still now. */
export function stepState(index, reached, status) {
  if (index < reached) return "done";
  if (index === reached) return status === "delivered" ? "done" : "now";
  return "next";
}

/**
 * The steps of a delivery inside two days. The backend names the stage; the app shows these six steps.
 * DELAYED is not a step: it ends the list with a warning row, after the steps the order had reached.
 */
export const DELIVERY_FLOW = ["placed", "rider", "collecting", "on-the-way", "nearby", "delivered"];

export const DELIVERY_STEP_LABEL = {
  placed: "Order placed",
  rider: "Rider assigned",
  collecting: "Rider collects your plants",
  "on-the-way": "On the way",
  nearby: "Rider is nearby",
  delivered: "Delivered",
};

/** Which step is now for each stage the backend sends. A stage the list does not know is treated as waiting for a rider. */
const STAGE_NOW = { WAITING_FOR_RIDER: 1, RIDER_ASSIGNED: 2, COLLECTING_TODAY: 2, ON_THE_WAY: 3, NEARBY: 4, DELAYED: 1, DELIVERED: 5 };

/** Which steps to draw and how far the order has got, for a delivery inside two days. */
export function deliveryTimelineSteps(stage) {
  const now = STAGE_NOW[stage] ?? 1;
  const delivered = stage === "DELIVERED";
  const delayed = stage === "DELAYED";
  return { steps: DELIVERY_FLOW, reached: now, delivered, delayed };
}

/** done, now or next for the step at an index. A delayed order stops at its step and shows the delay below. */
export function deliveryStepState(index, reached, delivered) {
  if (index < reached) return "done";
  if (index === reached) return delivered ? "done" : "now";
  return "next";
}
