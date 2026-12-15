import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ContactRow, DocumentTile, MessageBubble, OfferCard, OnlineToggle } from "../src/index.js";

const offer = { nurseryName: "Green Corner", dropArea: "DHA Phase 5", pickupDistance: "1.2 km", tripDistance: "4 km", itemsSummary: "3 plants", earning: 350 };

describe("OnlineToggle", () => {
  it("flips the state when pressed", () => {
    const onChange = vi.fn();
    render(<OnlineToggle online={false} onChange={onChange} />);
    fireEvent.click(screen.getByRole("switch"));
    expect(onChange).toHaveBeenCalledWith(true);
  });
  it("says On duty when online", () => {
    render(<OnlineToggle online onChange={() => {}} />);
    expect(screen.getByText("On duty")).toBeInTheDocument();
  });
});

describe("OfferCard", () => {
  it("answers with Accept and Decline", () => {
    const onAccept = vi.fn();
    const onDecline = vi.fn();
    render(<OfferCard {...offer} onAccept={onAccept} onDecline={onDecline} />);
    fireEvent.click(screen.getByText("Accept"));
    fireEvent.click(screen.getByText("Decline"));
    expect(onAccept).toHaveBeenCalledOnce();
    expect(onDecline).toHaveBeenCalledOnce();
  });
  it("shows the countdown, the cash and a note", () => {
    render(<OfferCard {...offer} secondsLeft={95} cashToCollect={2700} note="This is your second order." onAccept={() => {}} onDecline={() => {}} />);
    expect(screen.getByText("1:35")).toBeInTheDocument();
    expect(screen.getByText("PKR 2,700")).toBeInTheDocument();
    expect(screen.getByText("This is your second order.")).toBeInTheDocument();
  });
});

describe("OfferCard without numbers", () => {
  it("renders without distances or earning", () => {
    render(<OfferCard nurseryName="Green Corner" dropArea="DHA" itemsSummary="2 plants" onAccept={() => {}} onDecline={() => {}} />);
    expect(screen.getByText("Collect from Green Corner")).toBeInTheDocument();
    expect(screen.queryByText("You earn")).not.toBeInTheDocument();
  });
});

describe("DocumentTile", () => {
  it("offers Add photo when missing and hides the button once approved", () => {
    const onPick = vi.fn();
    const { rerender } = render(<DocumentTile title="CNIC front" state="missing" onPick={onPick} />);
    fireEvent.click(screen.getByText("Add photo"));
    expect(onPick).toHaveBeenCalledOnce();
    rerender(<DocumentTile title="CNIC front" state="approved" onPick={onPick} />);
    expect(screen.queryByText("Retake photo")).not.toBeInTheDocument();
  });
  it("shows the reason when rejected", () => {
    render(<DocumentTile title="Licence" state="rejected" reason="The photo is blurred." onPick={() => {}} />);
    expect(screen.getByText("The photo is blurred.")).toBeInTheDocument();
    expect(screen.getByText("Retake photo")).toBeInTheDocument();
  });
});

describe("ContactRow", () => {
  it("calls", () => {
    const onCall = vi.fn();
    render(<ContactRow role="Customer" name="Sana" onCall={onCall} />);
    fireEvent.click(screen.getByText("Call"));
    expect(onCall).toHaveBeenCalledOnce();
  });
});

describe("MessageBubble", () => {
  it("says You for your own message and the sender for others", () => {
    const { rerender } = render(<MessageBubble mine time="2:10 pm" text="On my way" />);
    expect(screen.getByText("You")).toBeInTheDocument();
    expect(screen.getByText("On my way")).toBeInTheDocument();
    rerender(<MessageBubble mine={false} sender="Sana" time="2:11 pm" text="Thanks" />);
    expect(screen.getByText("Sana")).toBeInTheDocument();
  });
});
