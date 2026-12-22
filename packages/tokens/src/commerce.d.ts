export type OrderStatus = "placed" | "packing" | "on-the-way" | "delivered" | "cancelled" | "returning" | "returned";
export type OrderTail = "cancelled" | "returning" | "returned";
export type OrderFlowStep = Exclude<OrderStatus, OrderTail>;
export type StatusToneName = "neutral" | "info" | "success" | "warning" | "danger";
export type StepState = "done" | "now" | "next";

export declare function discountPercent(original: number | undefined, amount: number): number;
export declare const ORDER_FLOW: readonly OrderFlowStep[];
export declare const ORDER_STATUS_META: Readonly<Record<OrderStatus, { label: string; tone: StatusToneName }>>;
export declare const ORDER_STEP_LABEL: Readonly<Record<OrderFlowStep, string>>;
export declare function timelineSteps(
  status: OrderStatus,
  times?: Partial<Record<OrderStatus, string>>,
): { steps: readonly OrderFlowStep[]; reached: number; cancelled: boolean; tail: OrderTail | null };
export declare function stepState(index: number, reached: number, status: OrderStatus): StepState;
