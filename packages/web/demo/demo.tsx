import { CircleX, Heart, Leaf, Package, Search, ShoppingBag, ShoppingCart, Truck } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import {
  Avatar,
  Badge,
  Button,
  Checkbox,
  Chip,
  ChipGroup,
  ChipGroupItem,
  Divider,
  Field,
  IconButton,
  Input,
  Link,
  Progress,
  QuantityStepper,
  Radio,
  RadioGroup,
  RadioTile,
  Rating,
  RatingInput,
  SearchBar,
  Select,
  Skeleton,
  Spinner,
  StatusLabel,
  Switch,
  Tag,
  Textarea,
} from "../src/index.js";

function Block({ id, title, note, children }: { id: string; title: string; note: ReactNode; children: ReactNode }) {
  return (
    <section className="sec demo-sec" id={id} aria-labelledby={`${id}-h`}>
      <h2 id={`${id}-h`}>{title}</h2>
      <p className="sub">{note}</p>
      {children}
    </section>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="demo-row">
      <p className="demo-label">{label}</p>
      <div className="demo-items">{children}</div>
    </div>
  );
}

const cities = [
  { value: "fsd", label: "Faisalabad" },
  { value: "lhr", label: "Lahore" },
  { value: "isb", label: "Islamabad" },
  { value: "khi", label: "Karachi" },
];

function Buttons() {
  const [busy, setBusy] = useState(false);
  return (
    <>
      <Row label="Variants">
        <Button>Add to cart</Button>
        <Button variant="secondary">See details</Button>
        <Button variant="warm">Order today</Button>
      </Row>
      <Row label="With an icon">
        <Button>
          <ShoppingCart aria-hidden="true" />
          Add to cart
        </Button>
        <IconButton label="Save to wishlist" variant="secondary">
          <Heart aria-hidden="true" />
        </IconButton>
        <IconButton label="Search">
          <Search aria-hidden="true" />
        </IconButton>
      </Row>
      <Row label="Large (rider screens, 56 px)">
        <Button size="large">Picked up</Button>
        <Button size="large" variant="secondary">
          Call customer
        </Button>
      </Row>
      <Row label="Loading and disabled">
        <Button
          loading={busy}
          onClick={() => {
            setBusy(true);
            setTimeout(() => setBusy(false), 2200);
          }}
        >
          Place order
        </Button>
        <Button disabled>Out of stock</Button>
      </Row>
      <Row label="Full width (phones)">
        <Button block>Continue to payment</Button>
      </Row>
    </>
  );
}

function Fields() {
  const [q, setQ] = useState("");
  return (
    <>
      <Row label="Text field with help">
        <div className="demo-field">
          <Field label="Full name" help="As it should appear on the delivery label.">
            <Input name="name" autoComplete="name" defaultValue="Ayesha Khan" />
          </Field>
        </div>
      </Row>
      <Row label="With an error">
        <div className="demo-field">
          <Field label="Phone number" error="Enter 11 digits, like 03001234567.">
            <Input name="phone" inputMode="tel" defaultValue="0300 123" />
          </Field>
        </div>
      </Row>
      <Row label="Optional multi-line field">
        <div className="demo-field">
          <Field label="Note for the rider" optional>
            <Textarea name="note" placeholder="Gate colour, nearest landmark" />
          </Field>
        </div>
      </Row>
      <Row label="Disabled">
        <div className="demo-field">
          <Field label="Email">
            <Input name="email" disabled defaultValue="ayesha@example.com" />
          </Field>
        </div>
      </Row>
      <Row label="Select (a panel here, a bottom sheet below 768 px wide)">
        <div className="demo-field">
          <Field label="City">
            <Select options={cities} placeholder="Choose a city" />
          </Field>
        </div>
      </Row>
      <Row label="Search bar">
        <div className="demo-field demo-field--wide">
          <SearchBar value={q} onValueChange={setQ} onSearch={() => {}} />
        </div>
      </Row>
    </>
  );
}

function Choices() {
  const [slot, setSlot] = useState("morning");
  const [pay, setPay] = useState("cod");
  return (
    <>
      <Row label="Checkbox: off, on, mixed, disabled">
        <div className="demo-stack">
          <Checkbox label="Leave at the gate" description="The rider will not ring the bell." />
          <Checkbox label="Gift wrap" defaultChecked />
          <Checkbox label="All plants in this order" checked="indeterminate" />
          <Checkbox label="Keep me posted by SMS" disabled />
        </div>
      </Row>
      <Row label="Radio group">
        <RadioGroup aria-label="Pot size" defaultValue="medium">
          <Radio value="small" label="Small" description="Up to 15 cm" />
          <Radio value="medium" label="Medium" description="Up to 25 cm" />
          <Radio value="large" label="Large" description="Up to 40 cm" />
        </RadioGroup>
      </Row>
      <Row label="Radio tiles for big choices">
        <div className="demo-field demo-field--wide">
          <RadioGroup aria-label="Delivery slot" value={slot} onValueChange={setSlot}>
            <RadioTile value="morning" title="Tomorrow morning" description="9 am to 1 pm" aside="PKR 150" />
            <RadioTile value="evening" title="Tomorrow evening" description="4 pm to 8 pm" aside="PKR 150" />
            <RadioTile value="pickup" title="Pick up from the nursery" description="Ready in 2 hours" aside="PKR 0" />
          </RadioGroup>
        </div>
      </Row>
      <Row label="Radio tiles, two across">
        <div className="demo-field demo-field--wide demo-pair">
          <RadioGroup aria-label="How to pay" value={pay} onValueChange={setPay} className="demo-pair__group">
            <RadioTile value="cod" title="Cash on delivery" />
            <RadioTile value="card" title="Card" />
          </RadioGroup>
        </div>
      </Row>
      <Row label="Switch">
        <div className="demo-field">
          <Switch label="Order updates" description="A message when your order moves." defaultChecked />
          <Switch label="Offers" description="Seasonal plants and care guides." />
        </div>
      </Row>
    </>
  );
}

function Stepper() {
  const [n, setN] = useState(2);
  return (
    <>
      <Row label="Quantity, 1 to 10">
        <QuantityStepper label="Money plant quantity" value={n} onValueChange={setN} max={10} />
        <p className="demo-note">Now {n}. The minus key is off at 1 and the plus key at 10.</p>
      </Row>
    </>
  );
}

function ValidationForm() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const next: Record<string, string> = {};
    if (!String(data.get("name") ?? "").trim()) next["name"] = "Enter the name for the delivery label.";
    if (!/^0\d{10}$/.test(String(data.get("phone") ?? "").replace(/\s|-/g, ""))) next["phone"] = "Enter 11 digits, like 03001234567.";
    if (!data.get("city")) next["city"] = "Choose the city you want it delivered to.";
    if (!data.get("terms")) next["terms"] = "Tick this to place the order.";
    setErrors(next);
    setDone(false);
    if (Object.keys(next).length === 0) {
      setBusy(true);
      setTimeout(() => {
        setBusy(false);
        setDone(true);
      }, 1200);
    }
  };
  return (
    <form className="demo-form" onSubmit={submit} noValidate>
      <Field label="Full name" error={errors["name"]}>
        <Input name="name" autoComplete="name" />
      </Field>
      <Field label="Phone number" help="Only used if the rider cannot find you." error={errors["phone"]}>
        <Input name="phone" inputMode="tel" autoComplete="tel" />
      </Field>
      <Field label="City" error={errors["city"]}>
        <Select name="city" options={cities} placeholder="Choose a city" />
      </Field>
      <div>
        <Checkbox name="terms" label="I agree to the delivery terms" aria-invalid={errors["terms"] ? true : undefined} />
        {errors["terms"] ? (
          <p className="np-field__error" role="alert">
            {errors["terms"]}
          </p>
        ) : null}
      </div>
      <Button type="submit" loading={busy} block>
        Place order
      </Button>
      {done ? (
        <p className="demo-ok" role="status">
          Order placed. The nursery confirms within 30 minutes.
        </p>
      ) : null}
    </form>
  );
}


function Chips() {
  const [size, setSize] = useState("6");
  const [filters, setFilters] = useState<string[]>(["indoor"]);
  return (
    <>
      <Row label="Size chips: one choice, like radio buttons">
        <ChipGroup aria-label="Pot size" value={size} onValueChange={setSize}>
          <ChipGroupItem value="4">4 in</ChipGroupItem>
          <ChipGroupItem value="6">6 in</ChipGroupItem>
          <ChipGroupItem value="8">8 in</ChipGroupItem>
          <ChipGroupItem value="12">12 in</ChipGroupItem>
        </ChipGroup>
        <p className="demo-note">Chosen: {size} in. Arrow keys move between chips.</p>
      </Row>
      <Row label="Filter chips: several at once">
        <ChipGroup type="multiple" aria-label="Plant filters" value={filters} onValueChange={setFilters}>
          <ChipGroupItem value="indoor">Indoor</ChipGroupItem>
          <ChipGroupItem value="pet" icon={<Leaf aria-hidden="true" />}>
            Pet safe
          </ChipGroupItem>
          <ChipGroupItem value="low">Low light</ChipGroupItem>
          <ChipGroupItem value="flowering">Flowering</ChipGroupItem>
        </ChipGroup>
      </Row>
      <Row label="A category row that scrolls sideways, scrollbar hidden">
        <div className="demo-field demo-field--narrow">
          <ChipGroup scroll aria-label="Categories" defaultValue="indoor">
            {["Indoor", "Outdoor", "Flowering", "Herbs", "Cactus", "Pots", "Soil", "Seeds", "Tools"].map((c) => (
              <ChipGroupItem key={c} value={c.toLowerCase()}>
                {c}
              </ChipGroupItem>
            ))}
          </ChipGroup>
        </div>
      </Row>
      <Row label="A single chip that switches on and off, and a disabled one">
        <Chip>In stock only</Chip>
        <Chip disabled>Out of season</Chip>
      </Row>
    </>
  );
}

function Badges() {
  const [n, setN] = useState(3);
  return (
    <>
      <Row label="Count badge on the cart (it bumps when the number changes)">
        <Badge count={n} label="items in cart">
          <IconButton label="Open cart">
            <ShoppingCart aria-hidden="true" />
          </IconButton>
        </Badge>
        <Button variant="secondary" onClick={() => setN(n + 1)}>
          Add one
        </Button>
        <Button variant="secondary" onClick={() => setN(Math.max(0, n - 1))}>
          Remove one
        </Button>
        <Button variant="secondary" onClick={() => setN(120)}>
          Make it 120
        </Button>
        <p className="demo-note">The badge hides at zero and shows 99+ above 99.</p>
      </Row>
      <Row label="Tags: a short fact or a filter">
        <Tag>Low light</Tag>
        <Tag tone="accent" icon={<Leaf aria-hidden="true" />}>
          Pet safe
        </Tag>
        <Tag tone="warm">20% off</Tag>
        <Tag onRemove={() => {}} removeLabel="Remove filter Indoor">
          Indoor
        </Tag>
      </Row>
      <Row label="Status labels: always an icon and the name of the state">
        <StatusLabel icon={<ShoppingBag aria-hidden="true" />}>Placed</StatusLabel>
        <StatusLabel tone="warning" icon={<Package aria-hidden="true" />}>
          Packing
        </StatusLabel>
        <StatusLabel tone="info" icon={<Truck aria-hidden="true" />}>
          On the way
        </StatusLabel>
        <StatusLabel tone="success">Delivered</StatusLabel>
        <StatusLabel tone="danger" icon={<CircleX aria-hidden="true" />}>
          Cancelled
        </StatusLabel>
      </Row>
    </>
  );
}

function Avatars() {
  return (
    <Row label="Small, medium and large: photo, initials, and a name in Urdu">
      <Avatar name="Green Thumb Nursery" src="mascot/happy-light.svg" size="lg" />
      <Avatar name="Ayesha Khan" size="sm" />
      <Avatar name="Bilal Ahmed" />
      <Avatar name="Fatima Noor" size="lg" />
      <Avatar name="عائشہ خان" />
    </Row>
  );
}

function Ratings() {
  const [mine, setMine] = useState(0);
  return (
    <>
      <Row label="Shown on cards: five leaves, the number, the count">
        <div className="demo-stack">
          <Rating value={4.6} count={120} />
          <Rating value={3.5} count={18} />
          <Rating value={5} count={2} />
          <Rating value={2.2} />
        </div>
        <Rating value={4.6} count={120} size="sm" />
      </Row>
      <Row label="Choosing a rating (a review form)">
        <RatingInput label="Your rating" value={mine} onValueChange={setMine} />
        <p className="demo-note">{mine ? `You chose ${mine} out of 5.` : "Nothing chosen yet."}</p>
      </Row>
    </>
  );
}

function Dividers() {
  return (
    <>
      <Row label="Plain and with a word in the middle">
        <div className="demo-field demo-field--wide">
          <Divider />
          <Divider label="or" />
        </div>
      </Row>
      <Row label="Vertical">
        <div className="demo-inline">
          <span>Details</span>
          <Divider orientation="vertical" decorative />
          <span>Reviews</span>
          <Divider orientation="vertical" decorative />
          <span>Care</span>
        </div>
      </Row>
    </>
  );
}

function Loading() {
  const [pct, setPct] = useState(35);
  const [loaded, setLoaded] = useState(false);
  return (
    <>
      <Row label="Skeleton: stands in for a plant card while it loads">
        <div className="demo-card" aria-busy={!loaded}>
          {loaded ? (
            <p className="demo-note">Loaded. The real card would appear here.</p>
          ) : (
            <>
              <Skeleton style={{ aspectRatio: "4 / 3" }} />
              <Skeleton shape="text" lines={3} />
              <div className="demo-inline">
                <Skeleton shape="circle" size="sm" />
                <Skeleton shape="text" />
              </div>
            </>
          )}
        </div>
        <Button variant="secondary" onClick={() => setLoaded(!loaded)}>
          {loaded ? "Show skeleton again" : "Pretend it loaded"}
        </Button>
      </Row>
      <Row label="Spinner: small, medium, large">
        <Spinner size="sm" />
        <Spinner />
        <Spinner size="lg" label="Loading the map" />
      </Row>
      <Row label="Progress: known length, with the percentage, and not known">
        <div className="demo-field demo-field--wide">
          <Progress value={pct} label="Upload photo" showValue />
          <Progress label="Finding a rider" />
        </div>
        <Button variant="secondary" onClick={() => setPct(pct >= 100 ? 0 : Math.min(100, pct + 20))}>
          {pct >= 100 ? "Start again" : "Add 20%"}
        </Button>
      </Row>
    </>
  );
}

function Demo() {
  return (
    <>
      <Block id="buttons" title="Button and icon button" note="Sticker look, a fill that sweeps across on hover, a spring press, a hard shadow on keyboard focus. Press Tab to see the focus shadow. Dots replace the label while loading.">
        <Buttons />
      </Block>
      <Block id="links" title="Link" note="Underlined inside text. Keyboard focus gets the same 3 px ring as the other small controls.">
        <p className="demo-sentence">
          Each plant page lists its light and watering needs. <Link href="#links">Read the care guide</Link> before you order, or <Link href="#links">message the nursery</Link>.
        </p>
      </Block>
      <Block id="fields" title="Fields" note="Label above, then the control, then help or an error. An error always has an icon and words, never colour alone, and is tied to the control for screen readers.">
        <Fields />
      </Block>
      <Block id="choices" title="Checkbox, radio, radio tile and switch" note="Small yes or no choices use plain sticker controls. Big choices such as a delivery slot or a way to pay use tiles. All of them work with the arrow keys and the space key.">
        <Choices />
      </Block>
      <Block id="stepper" title="Quantity stepper" note="One sticker box with two 44 px keys. The number is announced when it changes.">
        <Stepper />
      </Block>
      <Block id="chips" title="Chip and chip group" note="Chips switch an option on or off. Size chips choose one, filter chips choose several, and a category row scrolls by swipe with its scrollbar hidden.">
        <Chips />
      </Block>
      <Block id="badges" title="Badge, tag and status label" note="The count badge sits on the cart. Tags carry a short fact. Status labels are sticker chips with an icon and the state in words, so colour never works alone.">
        <Badges />
      </Block>
      <Block id="avatars" title="Avatar" note="A round photo, with initials while it loads or if there is no photo.">
        <Avatars />
      </Block>
      <Block id="ratings" title="Rating" note="Five leaves filled to the rating, with the number always shown. Screen readers hear the whole sentence, such as Rated 4.6 out of 5, 120 reviews.">
        <Ratings />
      </Block>
      <Block id="dividers" title="Divider" note="A 2 px line between groups.">
        <Dividers />
      </Block>
      <Block id="loading" title="Skeleton, spinner and progress" note="Skeletons hold the shape of content that is coming. Spinners are for work with no known length. Progress shows how far along something is. With reduced motion switched on, the shimmer stops and the spinner fades instead of turning.">
        <Loading />
      </Block>
      <Block id="validation" title="Form with validation" note="Press Place order on the empty form. Errors appear under each field when you submit, then clear as you correct them.">
        <ValidationForm />
      </Block>
    </>
  );
}

const root = document.getElementById("demo-root");
if (root) createRoot(root).render(<Demo />);
