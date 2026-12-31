import { ArrowRight, Banknote, Bell, ChartColumn, Ellipsis, Heart, House, Leaf, LogOut, MapPin, Package, Receipt, Search, Settings, ShoppingBag, ShoppingCart, SlidersHorizontal, Trash, Truck, Users, X } from "lucide-react";
import { formatPrice } from "@nurserypanda/tokens/format";
import { useState, type FormEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import {
  AddressPicker,
  Accordion,
  AccordionItem,
  Avatar,
  Badge,
  Band,
  Banner,
  BarChart,
  Breadcrumb,
  Button,
  CartItem,
  CategoryCard,
  Checkbox,
  Chip,
  ChipGroup,
  ChipGroupItem,
  ChipLink,
  ChipLinkList,
  Container,
  DataTable,
  DocumentViewer,
  ReasonDialog,
  Dialog,
  DialogClose,
  DialogContent,
  DialogTrigger,
  Divider,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerTrigger,
  EmptyState,
  ErrorState,
  Fact,
  Feature,
  Field,
  Footer,
  Grid,
  Heading,
  PasswordInput,
  ThemeToggle,
  Header,
  IconButton,
  Input,
  LineChart,
  Link,
  Logo,
  MapFrame,
  MapPlot,
  MapMarker,
  CityPicker,
  DurationField,
  Menu,
  MenuContent,
  MenuItem,
  MenuLabel,
  MenuSeparator,
  MenuTrigger,
  NurseryCard,
  AddressCard,
  OrderCard,
  OrderStatusLabel,
  OrderTimeline,
  PageHeader,
  Pagination,
  PlantCard,
  PortalLayout,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
  Price,
  Progress,
  QuantityStepper,
  Radio,
  RadioGroup,
  RadioTile,
  Rating,
  RatingInput,
  SearchBar,
  Gallery,
  type SearchSuggestion,
  Select,
  Sidebar,
  AddOnRow,
  ReviewCard,
  StarSpread,
  CartsDrawer,
  type NurseryCartSummary,
  CartPanel,
  type CartMode,
  CategoryRow,
  FilterSidebar,
  LocationSearch,
  missingRequiredOptions,
  OptionGroup,
  type OptionGroupData,
  PlantRow,
  Skeleton,
  SkeletonPage,
  TopStrip,
  Sparkline,
  Spinner,
  Stack,
  StatCard,
  StatusLabel,
  Switch,
  TableToolbar,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Tag,
  Text,
  Textarea,
  ToastProvider,
  Tooltip,
  useToast,
  type DataTableColumn,
  type OrderStatus, OrderSummary } from "../src/index.js";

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
  const [duration, setDuration] = useState(5400);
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
      <Row label="Duration (hours and minutes, minutes and seconds, whole days)">
        <div className="demo-field">
          <Stack gap="3">
            <Field label="Ready time">
              <DurationField aria-label="Ready time" value={duration} onValueChange={setDuration} />
            </Field>
            <Field label="Offer time">
              <DurationField aria-label="Offer time" parts="minutes-seconds" value={120} onValueChange={() => {}} />
            </Field>
            <Field label="Cash hold">
              <DurationField aria-label="Cash hold" parts="days" value={5 * 86400} onValueChange={() => {}} />
            </Field>
          </Stack>
        </div>
      </Row>
      <Row label="Search bar">
        <div className="demo-field demo-field--wide">
          <SearchBar value={q} onValueChange={setQ} onSearch={() => {}} />
        </div>
      </Row>
      <Row label="Search bar, large: for a hero">
        <div className="demo-field demo-field--wide">
          <SearchBar size="large" value={q} onValueChange={setQ} onSearch={() => {}} />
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
      <Row label="Chip links: the same look, but each opens a page (the category row in the header). The current page is filled">
        <div className="demo-field demo-field--narrow">
          <ChipLinkList scroll aria-label="Categories">
            {["Indoor", "Outdoor", "Flowering", "Herbs", "Cactus", "Pots", "Soil", "Seeds", "Tools"].map((c, i) => (
              <ChipLink key={c} href="#chips" current={i === 0}>
                {c}
              </ChipLink>
            ))}
          </ChipLinkList>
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
        <StatusLabel tone="danger" icon={<X aria-hidden="true" />}>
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
      <Row label="Skeleton card: a wide photo and two lines, for a nursery or plant card">
        <div className="demo-card" aria-busy="true">
          <Skeleton shape="card" />
        </div>
      </Row>
      <Row label="Skeleton row: a picture and lines, for a list row (two lines by default)">
        <div className="demo-card" aria-busy="true">
          <Skeleton shape="row" />
          <Skeleton shape="row" lines={3} />
        </div>
      </Row>
      <Row label="Skeleton page: a list page, and the whole app shell for the first load">
        <div className="demo-card">
          <SkeletonPage variant="list" />
        </div>
        <div className="demo-card" style={{ minHeight: "24rem" }}>
          <SkeletonPage variant="shell" />
        </div>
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

function TabsDemo() {
  return (
    <Row label="Tabs: arrow keys move between them, and the row scrolls sideways on a narrow phone">
      <div className="demo-field demo-field--wide">
        <Tabs defaultValue="details">
          <TabsList aria-label="Plant information">
            <TabsTrigger value="details">Details</TabsTrigger>
            <TabsTrigger value="reviews">Reviews</TabsTrigger>
            <TabsTrigger value="care">Care</TabsTrigger>
            <TabsTrigger value="delivery">Delivery</TabsTrigger>
          </TabsList>
          <TabsContent value="details">
            <p className="demo-note">Money plant, 6 in pot. Grows well in bright, indirect light and stays under 60 cm indoors.</p>
          </TabsContent>
          <TabsContent value="reviews">
            <Rating value={4.6} count={120} />
          </TabsContent>
          <TabsContent value="care">
            <p className="demo-note">Water once the top 2 cm of soil is dry, about once a week.</p>
          </TabsContent>
          <TabsContent value="delivery">
            <p className="demo-note">Delivered in 2 to 3 days. Packed upright in a paper sleeve.</p>
          </TabsContent>
        </Tabs>
      </div>
    </Row>
  );
}

function AccordionDemo() {
  return (
    <Row label="Accordion: one open at a time, or all closed">
      <div className="demo-field demo-field--wide">
        <Accordion type="single" collapsible defaultValue="water">
          <AccordionItem value="water" title="How often do I water it?">
            Once a week in summer and every two weeks in winter. Check that the top 2 cm of soil is dry first.
          </AccordionItem>
          <AccordionItem value="light" title="How much light does it need?">
            Bright, indirect light. A spot near an east or north window suits it.
          </AccordionItem>
          <AccordionItem value="pets" title="Is it safe for pets?">
            The leaves can upset a cat or dog if chewed. Keep it out of reach.
          </AccordionItem>
        </Accordion>
      </div>
    </Row>
  );
}

function DialogDemo() {
  const { toast } = useToast();
  return (
    <>
      <Row label="Dialog: centred here, a sheet at the bottom below 768 px wide">
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="secondary">
              <Trash aria-hidden="true" />
              Remove plant
            </Button>
          </DialogTrigger>
          <DialogContent
            title="Remove from cart?"
            description="Money plant, 6 in will leave your cart. You can add it again from the plant page."
            footer={
              <>
                <DialogClose asChild>
                  <Button onClick={() => toast({ title: "Removed from cart", action: { label: "Undo", onClick: () => toast({ title: "Back in your cart", tone: "success" }) } })}>Remove</Button>
                </DialogClose>
                <DialogClose asChild>
                  <Button variant="secondary">Keep it</Button>
                </DialogClose>
              </>
            }
          />
        </Dialog>
      </Row>
      <Row label="Drawers: filters from the right, a menu from the left">
        <Drawer>
          <DrawerTrigger asChild>
            <Button variant="secondary">
              <SlidersHorizontal aria-hidden="true" />
              Filters
            </Button>
          </DrawerTrigger>
          <DrawerContent
            title="Filters"
            description="Narrow the plants you see."
            footer={
              <DrawerClose asChild>
                <Button>Show 24 plants</Button>
              </DrawerClose>
            }
          >
            <div className="demo-stack-wide">
              <ChipGroup type="multiple" aria-label="Light">
                <ChipGroupItem value="low">Low light</ChipGroupItem>
                <ChipGroupItem value="bright">Bright light</ChipGroupItem>
                <ChipGroupItem value="sun">Full sun</ChipGroupItem>
              </ChipGroup>
              <Divider />
              <Checkbox label="Pet safe" />
              <Checkbox label="In stock only" defaultChecked />
            </div>
          </DrawerContent>
        </Drawer>
        <Drawer>
          <DrawerTrigger asChild>
            <Button variant="secondary">Menu</Button>
          </DrawerTrigger>
          <DrawerContent title="Menu" side="left">
            <div className="demo-stack-wide">
              <Link href="#drawers">Plants</Link>
              <Link href="#drawers">Nurseries</Link>
              <Link href="#drawers">Your orders</Link>
            </div>
          </DrawerContent>
        </Drawer>
      </Row>
    </>
  );
}

function MenuDemo() {
  return (
    <Row label="Menu: a panel here, a sheet with big rows below 768 px wide">
      <Menu>
        <MenuTrigger asChild>
          <IconButton label="More actions for order 1024">
            <Ellipsis aria-hidden="true" />
          </IconButton>
        </MenuTrigger>
        <MenuContent>
          <MenuLabel>Order 1024</MenuLabel>
          <MenuItem icon={<Truck aria-hidden="true" />}>Track order</MenuItem>
          <MenuItem icon={<Receipt aria-hidden="true" />} disabled>
            Download receipt
          </MenuItem>
          <MenuSeparator />
          <MenuItem icon={<Trash aria-hidden="true" />} destructive>
            Cancel order
          </MenuItem>
        </MenuContent>
      </Menu>
    </Row>
  );
}

function TipsAndPopovers() {
  return (
    <>
      <Row label="Tooltip: hover or focus the icons. It never holds anything a person needs on a phone.">
        <Tooltip content="Save to wishlist">
          <IconButton label="Save to wishlist">
            <Heart aria-hidden="true" />
          </IconButton>
        </Tooltip>
        <Tooltip content="Search plants" side="bottom">
          <IconButton label="Search plants">
            <Search aria-hidden="true" />
          </IconButton>
        </Tooltip>
      </Row>
      <Row label="Popover: a panel that holds more than a menu">
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="secondary">
              <MapPin aria-hidden="true" />
              Deliver to Gulberg
            </Button>
          </PopoverTrigger>
          <PopoverContent aria-label="Delivery address">
            <div className="demo-stack-wide">
              <p className="demo-note">Gulberg III, Faisalabad. Delivery takes 2 to 3 days.</p>
              <PopoverClose asChild>
                <Button size="default">Use this address</Button>
              </PopoverClose>
            </div>
          </PopoverContent>
        </Popover>
      </Row>
    </>
  );
}

function ToastDemo() {
  const { toast } = useToast();
  return (
    <Row label="Toast: bottom of the screen, Undo gives eight seconds, then it goes. Swipe down on a phone to dismiss.">
      <Button
        variant="secondary"
        onClick={() =>
          toast({ title: "Added to cart", description: "Money plant, 6 in", tone: "success", action: { label: "Undo", onClick: () => toast({ title: "Removed from cart" }) } })
        }
      >
        Add to cart
      </Button>
      <Button variant="secondary" onClick={() => toast({ title: "Could not place the order", description: "Check your connection and try again.", tone: "danger" })}>
        Show an error
      </Button>
      <Button variant="secondary" onClick={() => toast({ title: "Your rider is 5 minutes away", tone: "info" })}>
        Show information
      </Button>
    </Row>
  );
}

function Layout() {
  const box = (n: number) => (
    <div key={n} className="demo-box">
      {n}
    </div>
  );
  return (
    <>
      <Row label="Stack: a column with a gap from the spacing scale (here 3), and a row with a gap of 2">
        <div className="demo-field demo-field--wide">
          <Stack gap="3">
            {[1, 2, 3].map(box)}
          </Stack>
        </div>
        <Stack direction="row" gap="2" align="center" wrap>
          <Tag>Low light</Tag>
          <Tag tone="accent">Pet safe</Tag>
          <Tag tone="warm">20% off</Tag>
          <Rating value={4.6} count={120} size="sm" />
        </Stack>
      </Row>
      <Row label="Grid: 2 columns on phones, 3 from 768 px wide, 4 from 1024 px wide, 6 from 1280 px wide. Resize the window to watch it.">
        <div className="demo-grid-wrap">
          <Grid cols={2} colsMd={3} colsLg={4} colsXl={6} gap="3">
            {[1, 2, 3, 4, 5, 6].map(box)}
          </Grid>
        </div>
      </Row>
      <Row label="Container: centres content, caps its width and sets the side padding for the screen size. This one is the narrow size, for forms.">
        <div className="demo-grid-wrap demo-tint">
          <Container size="narrow">
            <p className="demo-note">Narrow container. Checkout and sign-in forms sit in this width.</p>
          </Container>
        </div>
      </Row>
    </>
  );
}

const plantSizes = [
  { value: "4in", label: "4 in", price: 450 },
  { value: "6in", label: "6 in", price: 800, originalPrice: 1000 },
  { value: "8in", label: "8 in", price: 1500 },
];

function Prices() {
  return (
    <>
      <Row label="Price: PKR, a space, then the amount with commas. No decimals.">
        <Price amount={1200} />
        <Price amount={450} />
        <Price amount={125000} />
      </Row>
      <Row label="With a discount: the old price is struck through, and screen readers hear Was before it. Large size is for the plant page.">
        <Price amount={800} original={1000} />
        <Price amount={800} original={1000} size="large" />
      </Row>
    </>
  );
}

function PlantCards() {
  const [added, setAdded] = useState(0);
  return (
    <>
      <Row label={`Plant cards in a grid: 2 across on phones, 3 from 768 px, 4 from 1024 px. Pick a size, then Add to cart (${added} added so far). The whole card opens the plant, but the sizes and the button do not.`}>
        <div className="demo-grid-wrap">
          <Grid cols={2} colsMd={3} colsLg={4} gap="4">
            <PlantCard name="Money plant" href="#plant-cards" nursery="Green Corner Nursery" tags={["Pet friendly", "Low light"]} variants={plantSizes} defaultVariant="6in" onAdd={() => setAdded((n) => n + 1)} />
            <PlantCard name="Snake plant" href="#plant-cards" tags={["Low light"]} variants={[{ value: "6in", label: "6 in", price: 900 }]} onAdd={() => setAdded((n) => n + 1)} />
            <PlantCard name="Areca palm" href="#plant-cards" variants={[{ value: "8in", label: "8 in", price: 2400, outOfStock: true }]} onAdd={() => setAdded((n) => n + 1)} />
            <PlantCard
              name="Rose, red"
              href="#plant-cards"
              tags={["Full sun"]}
              variants={[
                { value: "4in", label: "4 in", price: 350, originalPrice: 500 },
                { value: "6in", label: "6 in", price: 650, originalPrice: 900 },
                { value: "8in", label: "8 in", price: 1100, outOfStock: true },
              ]}
              onAdd={() => setAdded((n) => n + 1)}
            />
          </Grid>
        </div>
      </Row>
    </>
  );
}

function SearchSuggestDemo() {
  const [q, setQ] = useState("");
  const all: SearchSuggestion[] = [
    { id: "p1", label: "Monstera Deliciosa", description: "Green Pakistan Nursery, PKR 2,490", href: "#search-suggest", group: "Plants" },
    { id: "p2", label: "Money plant", description: "Green Corner Nursery, PKR 650", href: "#search-suggest", group: "Plants" },
    { id: "n1", label: "Green Pakistan Nursery", description: "Lahore", href: "#search-suggest", group: "Nurseries" },
  ];
  const shown = q.trim().length < 2 ? [] : all.filter((item) => item.label.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <Row label="Type two letters, for example mo. Arrow keys move, Enter opens, Escape closes. The last row searches everything.">
      <div className="demo-field demo-field--wide">
        <SearchBar value={q} onValueChange={setQ} onSearch={() => {}} suggestions={shown} />
      </div>
    </Row>
  );
}

function LocationSearchDemo() {
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState("");
  const places = [
    { id: "g1", label: "Gulberg", description: "Lahore" },
    { id: "g2", label: "Gulshan-e-Ravi", description: "Lahore" },
    { id: "g3", label: "Gulistan Colony", description: "Faisalabad" },
  ];
  const typed = q.trim().toLowerCase();
  const shown = places.filter((p) => p.label.toLowerCase().includes(typed));
  return (
    <>
      <Row label="Address search: type two letters, for example gu. Arrow keys move, Enter picks, Escape closes. Type zzz to see the no-result look.">
        <div className="demo-field demo-field--wide">
          <LocationSearch value={q} onValueChange={setQ} suggestions={shown} onSelect={(s) => setPicked(`${s.label}, ${s.description ?? ""}`)} />
          {picked ? <p className="demo-note">Chosen: {picked}</p> : null}
        </div>
      </Row>
      <Row label="While suggestions load">
        <div className="demo-field demo-field--wide">
          <LocationSearch defaultValue="gul" suggestions={[]} loading onSelect={() => {}} />
        </div>
      </Row>
    </>
  );
}

function CategoryRowDemo() {
  const [c, setC] = useState("indoor");
  const items = ["All", "Indoor plants", "Outdoor plants", "Flowering", "Pots", "Soil", "Seeds", "Tools", "Gifts"].map((label) => ({ value: label.toLowerCase().split(" ")[0] ?? label, label }));
  return (
    <Row label="Category row: round pictures that scroll sideways. The chosen one has a green ring and a bold name. Leaves stand in until real photos are set.">
      <div className="demo-field demo-field--wide">
        <CategoryRow label="Categories" items={items} value={c} onValueChange={setC} />
      </div>
    </Row>
  );
}

function FilterSidebarDemo() {
  const [sort, setSort] = useState("recommended");
  const [rating, setRating] = useState(0);
  const [open, setOpen] = useState(false);
  return (
    <Row label="Filter panel for the nursery list: sort, lowest rating, open now. Clear filters appears once a rating or open now is set.">
      <div className="demo-field">
        <FilterSidebar
          sort={{
            options: [
              { value: "recommended", label: "Recommended" },
              { value: "fastest", label: "Fastest delivery" },
              { value: "rating", label: "Top rated" },
              { value: "fee", label: "Lowest delivery fee" },
            ],
            value: sort,
            onChange: setSort,
          }}
          minRating={{ value: rating, onChange: setRating }}
          openNow={{ value: open, onChange: setOpen }}
          onClear={() => {
            setRating(0);
            setOpen(false);
          }}
        />
      </div>
    </Row>
  );
}

function PlantRowDemo() {
  return (
    <Row label="Plant rows in a nursery list: name, price, badge and a picture with the Add button on it. A sold-out plant is greyed and Add is off.">
      <div className="demo-field demo-field--wide">
        <Stack gap="3">
          <PlantRow name="Monstera Deliciosa" description="Large split leaves, bright indirect light." price={2490} badge="Popular" onAdd={() => {}} href="#plant-row" />
          <PlantRow name="Money plant" description="Easy trailing plant for any shelf." price={500} originalPrice={650} onAdd={() => {}} />
          <PlantRow name="Snake plant" price={1200} soldOut onAdd={() => {}} />
        </Stack>
      </div>
    </Row>
  );
}

const demoOptionGroups: OptionGroupData[] = [
  {
    id: "pot",
    title: "Pot",
    required: true,
    type: "single",
    options: [
      { value: "none", label: "No pot" },
      { value: "clay", label: "Clay pot", price: 350 },
      { value: "ceramic", label: "Ceramic pot", price: 900 },
    ],
  },
  {
    id: "extras",
    title: "Extras",
    type: "multiple",
    options: [
      { value: "soil", label: "Potting soil", price: 200 },
      { value: "feed", label: "Plant food", price: 150 },
    ],
  },
];

function OptionGroupDemo() {
  const [selected, setSelected] = useState<Record<string, string[]>>({});
  const [tried, setTried] = useState(false);
  const missing = missingRequiredOptions(demoOptionGroups, selected);
  return (
    <Row label="Options on a plant. The pot is required: press Add to cart first to see the error, then choose a pot. Extras are optional.">
      <div className="demo-field demo-field--wide">
        <Stack gap="3">
          {demoOptionGroups.map((g) => (
            <OptionGroup key={g.id} group={g} value={selected[g.id] ?? []} onChange={(v) => setSelected({ ...selected, [g.id]: v })} error={tried && missing.includes(g.id) ? "Choose a pot to continue." : undefined} />
          ))}
          <Button onClick={() => setTried(true)} {...(missing.length > 0 ? { "aria-disabled": true } : {})}>
            Add to cart
          </Button>
        </Stack>
      </div>
    </Row>
  );
}

function CartPanelDemo() {
  const [mode, setMode] = useState<CartMode>("delivery");
  const [lines, setLines] = useState([
    { id: "a", name: "Monstera Deliciosa", variant: "8 in", unitPrice: 2490, quantity: 1 },
    { id: "b", name: "Money plant", variant: "6 in", unitPrice: 650, quantity: 2 },
  ]);
  return (
    <Row label="Cart panel for one nursery: lines, subtotal and the Delivery or Pick-up tabs. Remove both lines to see the empty look.">
      <div className="demo-field demo-field--wide">
        <CartPanel
          title="Green Corner Nursery"
          lines={lines}
          mode={mode}
          onModeChange={setMode}
          onQuantityChange={(id, q) => setLines(lines.map((l) => (l.id === id ? { ...l, quantity: q } : l)))}
          onRemove={(id) => setLines(lines.filter((l) => l.id !== id))}
        >
          <Button block>Go to checkout</Button>
        </CartPanel>
      </div>
    </Row>
  );
}

function AddOnRowDemo() {
  const [added, setAdded] = useState<string[]>([]);
  const items = [
    { id: "soil", name: "Potting soil", price: 200 },
    { id: "feed", name: "Plant food", price: 150 },
    { id: "pot", name: "Clay pot", price: 350 },
  ];
  return (
    <Row label="Popular with your order: one tap adds the item and turns the key into a tick.">
      <div className="demo-field demo-field--wide">
        <Stack gap="3">
          {items.map((i) => (
            <AddOnRow key={i.id} name={i.name} price={i.price} added={added.includes(i.id)} onAdd={() => setAdded([...added, i.id])} />
          ))}
        </Stack>
      </div>
    </Row>
  );
}

function CartsDrawerDemo() {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"full" | "empty" | "loading">("full");
  const carts: NurseryCartSummary[] =
    mode === "full"
      ? [
          { id: "c1", nursery: "Green Corner Nursery", items: [{ id: "a", name: "Monstera Deliciosa", variant: "8 in", quantity: 1, unitPrice: 2490 }, { id: "b", name: "Money plant", quantity: 2, unitPrice: 650 }] },
          { id: "c2", nursery: "Shalimar Plant House", items: [{ id: "c", name: "Snake plant", quantity: 1, unitPrice: 1200 }] },
        ]
      : [];
  return (
    <Row label="All baskets: one block per nursery, each with its own Check out. Open it with the three looks.">
      {(["full", "empty", "loading"] as const).map((m) => (
        <Button
          key={m}
          variant="secondary"
          onClick={() => {
            setMode(m);
            setOpen(true);
          }}
        >
          {m === "full" ? "Two baskets" : m === "empty" ? "Empty" : "Loading"}
        </Button>
      ))}
      <CartsDrawer open={open} onOpenChange={setOpen} carts={carts} loading={mode === "loading"} onCheckout={() => setOpen(false)} />
    </Row>
  );
}

function ReviewsDemo() {
  return (
    <Row label="Star spread and review cards. The bars show how many reviews gave each star.">
      <div className="demo-field demo-field--wide">
        <Stack gap="4">
          <StarSpread counts={{ 5: 60, 4: 25, 3: 10, 2: 3, 1: 2 }} />
          <ReviewCard name="Ayesha K." rating={4} date="2026-11-28" text="The monstera arrived healthy and well packed. One leaf was bent in the box." />
          <ReviewCard name="Bilal" rating={5} date="2026-11-01" />
          <StarSpread counts={{ 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }} />
        </Stack>
      </div>
    </Row>
  );
}

function GalleryDemo() {
  return (
    <Row label="Photos of one plant: arrows, swipe or the small photos. The first photo loads at once and a video never plays by itself.">
      <div className="demo-field demo-field--wide">
        <Gallery
          label="Photos of Monstera Deliciosa"
          items={[
            { src: "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='600'%3E%3Crect width='600' height='600' fill='%23cde8a4'/%3E%3C/svg%3E", alt: "Monstera, whole plant" },
            { src: "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='600'%3E%3Crect width='600' height='600' fill='%23f6d9a6'/%3E%3C/svg%3E", alt: "Monstera, leaf close up" },
            { src: "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='600'%3E%3Crect width='600' height='600' fill='%23a6d9f6'/%3E%3C/svg%3E", alt: "Monstera in its pot" },
          ]}
        />
      </div>
    </Row>
  );
}

function NurseryCards() {
  return (
    <Row label="Nursery cards: the wide photo on top, then name and rating, then area, distance and time. A closed nursery is greyed with a label. A new nursery with no reviews shows no rating. Area, distance and time are each optional: a card shows only what is real.">
      <div className="demo-grid-wrap">
        <Grid cols={1} colsMd={2} colsLg={3} gap="4">
          <NurseryCard name="Green Corner Nursery" href="#nursery-cards" area="Gulberg" distanceKm={2.4} etaMinutes={35} rating={4.6} reviewCount={120} />
          <NurseryCard name="Lahore Green House" href="#nursery-cards" area="DHA Phase 5" distanceKm={3.2} etaMinutes={40} rating={4.8} reviewCount={212} deliveryFee={250} freeDeliveryOver={3000} categories={["Indoor plants", "Pots", "Soil"]} badges={["Top rated"]} />
          <NurseryCard name="Shalimar Plant House" area="Madina Town" distanceKm={6.1} etaMinutes={55} rating={4.1} reviewCount={38} deliveryFee={250} categories={["Outdoor plants"]} closed />
          <Skeleton shape="card" />
          <NurseryCard name="Shalimar Plant House" href="#nursery-cards" area="Madina Town" distanceKm={6.1} etaMinutes={55} rating={4.1} reviewCount={38} closed />
          <NurseryCard name="Bagh-e-Jinnah Garden Shop" href="#nursery-cards" area="Civil Lines" distanceKm={3.8} etaMinutes={45} />
          <NurseryCard name="A nursery with only its item count known" href="#nursery-cards" itemCount={5} />
        </Grid>
      </div>
    </Row>
  );
}

function CategoryCards() {
  return (
    <Row label="Category cards: a cover photo, the name and how many items. With no photo yet, a tinted block with a sprout.">
      <div className="demo-grid-wrap">
        <Grid cols={2} colsMd={3} colsLg={4} gap="4">
          <CategoryCard name="Indoor plants" href="#category-cards" itemCount={12} image="" />
          <CategoryCard name="Flowering plants" href="#category-cards" itemCount={4} />
          <CategoryCard name="Soil and tools" href="#category-cards" itemCount={1} />
        </Grid>
      </div>
    </Row>
  );
}

function SummaryDemo() {
  return (
    <Row label="Order summary: the lines, the total and the button. A saving is written in the success colour. Before an address is chosen the delivery line says so.">
      <div className="demo-field demo-field--wide">
        <OrderSummary
          rows={[
            { label: "Subtotal", value: <Price amount={4500} /> },
            { label: "Coupon SPRING", value: "\u2212PKR 450", tone: "saving" },
            { label: "Delivery", value: <Price amount={250} /> },
          ]}
          total={{ value: <Price amount={4300} /> }}
        >
          <Button block>Place order</Button>
          <p className="demo-note">You pay cash when the plants arrive.</p>
        </OrderSummary>
      </div>
    </Row>
  );
}

function CartDemo() {
  const [lines, setLines] = useState([
    { id: "a", name: "Money plant", variant: "6 in", unitPrice: 800, quantity: 2 },
    { id: "b", name: "Snake plant with a long name that has to wrap onto a second line", variant: "8 in", unitPrice: 1500, quantity: 1 },
  ]);
  const { toast } = useToast();
  const total = lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0);
  return (
    <Row label="Cart lines: change the quantity and the line price and total follow. Remove shows a toast with Undo. On a phone the stepper and remove key sit on their own row.">
      <div className="demo-field demo-field--wide demo-field--cart">
        {lines.map((l) => (
          <CartItem
            key={l.id}
            name={l.name}
            variant={l.variant}
            unitPrice={l.unitPrice}
            quantity={l.quantity}
            onQuantityChange={(q) => setLines((all) => all.map((x) => (x.id === l.id ? { ...x, quantity: q } : x)))}
            onRemove={() => {
              const index = lines.findIndex((x) => x.id === l.id);
              setLines((all) => all.filter((x) => x.id !== l.id));
              toast({ title: "Removed from cart", action: { label: "Undo", onClick: () => setLines((all) => [...all.slice(0, index), l, ...all.slice(index)]) } });
            }}
          />
        ))}
        {lines.length === 0 ? <p className="demo-note">Your cart is empty.</p> : null}
        <div className="demo-total">
          <span>Total</span>
          <Price amount={total} size="large" />
        </div>
      </div>
    </Row>
  );
}

const orderStatuses: OrderStatus[] = ["placed", "packing", "on-the-way", "delivered", "cancelled"];

function OrdersDemo() {
  return (
    <>
      <Row label="Order cards: the nursery name opens the order, the buttons at the bottom work on their own. One for each state.">
        <div className="demo-grid-wrap">
          <Grid cols={1} colsMd={2} gap="4">
            {orderStatuses.map((status, i) => (
              <OrderCard
                key={status}
                orderNumber={`NP-10${42 + i}`}
                nurseryName="Green Corner Nursery"
                placedAt="9 Dec, 2:10 pm"
                status={status}
                itemsSummary={i % 2 ? "1 plant and 2 pots" : "2 plants and 1 pot"}
                total={3200 + i * 250}
                href="#orders"
                actions={
                  status === "on-the-way" ? (
                    <Button>Track order</Button>
                  ) : status === "delivered" ? (
                    <Button variant="secondary">
                      Order again
                    </Button>
                  ) : undefined
                }
              />
            ))}
          </Grid>
        </div>
      </Row>
      <Row label="Address cards: one address in the address book, with its name, who it is for and what you can do with it. The default is marked in words.">
        <div className="demo-grid-wrap">
          <Grid cols={1} colsMd={2} gap="4">
            <AddressCard label="Home" recipient="Ayesha Khan" phone="0300 1234567" address="House 12, Street 4, Allama Iqbal Town, Lahore" instructions="Green gate" isDefault actions={<><Button variant="secondary">Edit</Button><Button variant="secondary">Delete</Button></>} />
            <AddressCard label="Work" recipient="Ayesha Khan" phone="0300 1234567" address="Shop 4, Main Boulevard, Gulberg, Lahore" actions={<><Button variant="secondary">Make default</Button><Button variant="secondary">Edit</Button><Button variant="secondary">Delete</Button></>} />
          </Grid>
        </div>
      </Row>
      <Row label="Timeline, vertical (33A): the history of one order, with a time under each step that has happened and a line of detail where the rider gives one.">
        <div className="demo-field">
          <OrderTimeline status="on-the-way" label="Order NP-1044 progress" times={{ placed: "2:10 pm", packing: "2:25 pm", "on-the-way": "2:55 pm" }} details={{ "on-the-way": "Arrives by 3:30 pm" }} />
        </div>
        <div className="demo-field">
          <OrderTimeline status="cancelled" label="Order NP-1046 progress" times={{ placed: "2:10 pm", packing: "2:25 pm", cancelled: "2:40 pm" }} details={{ cancelled: "The nursery ran out of stock" }} />
        </div>
      </Row>
      <Row label="Timeline, bar (33B): the short version for inside a card. Each step is written in words, and the current one is bolder with a green dot.">
        <div className="demo-field demo-field--wide">
          <Stack gap="6">
            {(["placed", "packing", "on-the-way", "delivered"] as const).map((status) => (
              <OrderTimeline key={status} status={status} layout="bar" label={`Order progress, ${status}`} />
            ))}
            <OrderTimeline status="cancelled" layout="bar" label="Order progress, cancelled" times={{ packing: "2:25 pm" }} />
          </Stack>
        </div>
      </Row>
    </>
  );
}

function StatesDemo() {
  return (
    <>
      <Row label="Empty (36C): the mascot, one line on what is missing, and the next step. The mascot swaps to its dark drawing with the theme.">
        <div className="demo-grid-wrap">
          <Grid cols={1} colsMd={2} gap="4">
            <EmptyState title="Your cart is empty" description="Plants you add show up here, ready to check out." action={<Button>Browse plants</Button>} />
            <EmptyState pose="happy" title="No orders yet" description="Your first order will appear here with a live tracker." action={<Button variant="secondary">See nurseries near you</Button>} />
          </Grid>
        </div>
      </Row>
      <Row label="Errors (36C): a small icon and plain words, never the mascot. Each one says what happened and what to do next. No sorry, no oops.">
        <div className="demo-grid-wrap">
          <Grid cols={1} colsMd={3} gap="4">
            <ErrorState kind="offline" action={<Button>Try again</Button>} />
            <ErrorState kind="failed" action={<Button>Try again</Button>} />
            <ErrorState kind="not-found" action={<Button variant="secondary">Go to home page</Button>} />
          </Grid>
        </div>
      </Row>
    </>
  );
}

function BannersDemo() {
  const [shown, setShown] = useState(true);
  return (
    <Row label="Banners: one for each status, with the icon and the words carrying the meaning. Only danger is announced at once. The last one can be closed.">
      <div className="demo-field demo-field--wide demo-stack demo-stack--loose">
        <Banner tone="info" title="Delivers to Madina Town">And nearby areas. Check your address at checkout.</Banner>
        <Banner tone="success" title="Order placed">A rider picks it up soon. You can follow it under Orders.</Banner>
        <Banner tone="warning" title="Delivery is slower today" action={<Button variant="secondary">See details</Button>}>
          Expect about 60 minutes.
        </Banner>
        <Banner tone="danger" title="Address not saved">Add a house number and try again.</Banner>
        {shown ? (
          <Banner tone="info" title="Order by 5 pm for same-day delivery" onDismiss={() => setShown(false)}>
            Plants ordered after that go out the next morning.
          </Banner>
        ) : (
          <Button variant="secondary" onClick={() => setShown(true)}>
            Show the closable banner again
          </Button>
        )}
      </div>
    </Row>
  );
}

function NavigationDemo() {
  const [page, setPage] = useState(8);
  return (
    <>
      <Row label="Breadcrumb: the last step is the page you are on and not a link. On a phone the line swipes and the scrollbar is hidden.">
        <Breadcrumb items={[{ label: "Home", href: "#breadcrumb" }, { label: "Indoor plants", href: "#breadcrumb" }, { label: "Foliage", href: "#breadcrumb" }, { label: "Money plant" }]} />
      </Row>
      <Row label={`Pagination, page ${page} of 20. Seven slots whatever the page, so it never changes width. Below 768 px it becomes Previous, Page ${page} of 20, Next.`}>
        <Pagination page={page} pageCount={20} onPageChange={setPage} />
      </Row>
      <Row label="Few pages show every number.">
        <Pagination page={2} pageCount={5} onPageChange={() => {}} label="Order list pages" />
      </Row>
    </>
  );
}

/** The design site serves the logo drawings from /logos/round2. An app copies them from the package's dist/logo into its own public/logo. */
function DemoLogo({ href = "#header" }: { href?: string }) {
  return <Logo href={href} base="/logos/round2" />;
}

const categories = ["All plants", "Indoor", "Outdoor", "Flowering", "Succulents", "Herbs", "Trees", "Pots", "Soil and care"];

const demoCities = [
  { value: "faisalabad", label: "Faisalabad" },
  { value: "lahore", label: "Lahore" },
  { value: "islamabad", label: "Islamabad" },
  { value: "karachi", label: "Karachi" },
];

function HeaderDemo() {
  const [category, setCategory] = useState("All plants");
  const [city, setCity] = useState("faisalabad");
  return (
    <Row label="Header (35B plus the city button of F2A): logo, city, search and cart on top, categories underneath. Below 768 px the search drops to its own row. On a real page it slides away when you scroll down and returns when you scroll up (27B); here it is pinned open.">
      <div className="demo-frame">
        <TopStrip
          links={[
            { label: "Nursery Panda", href: "#header", current: true },
            { label: "Sell with us", href: "#header" },
            { label: "Become a rider", href: "#header" },
          ]}
        />
        <Header
          hideOnScroll={false}
          logo={<DemoLogo />}
          city={<CityPicker cities={demoCities} value={city} onChange={setCity} onUseLocation={() => setCity("faisalabad")} />}
          search={<SearchBar label="Search the whole shop" placeholder="Search plants" />}
          actions={
            <>
              <Button variant="secondary" className="demo-signin">
                Sign in
              </Button>
              <Badge count={3} label="items in cart">
                <IconButton label="Cart">
                  <ShoppingCart aria-hidden="true" />
                </IconButton>
              </Badge>
            </>
          }
          categories={
            <ChipGroup aria-label="Category" value={category} onValueChange={setCategory} className="np-chips np-chips--scroll">
              {categories.map((c) => (
                <ChipGroupItem key={c} value={c}>
                  {c}
                </ChipGroupItem>
              ))}
            </ChipGroup>
          }
        />
      </div>
    </Row>
  );
}

function FooterDemo() {
  return (
    <Row label="Footer: logo and tagline, link columns that each have a real heading, and a legal line. Columns stack two across on phones.">
      <div className="demo-frame">
        <Footer
          logo={<DemoLogo />}
          tagline="Plants from nurseries near you, delivered to your door."
          columns={[
            { title: "Shop", links: [{ label: "Indoor plants", href: "#footer" }, { label: "Outdoor plants", href: "#footer" }, { label: "Pots and soil", href: "#footer" }] },
            { title: "Sell with us", links: [{ label: "Vendor portal", href: "#footer" }, { label: "Ride with us", href: "#footer" }] },
            { title: "Help", links: [{ label: "Delivery", href: "#footer" }, { label: "Returns", href: "#footer" }, { label: "Contact", href: "#footer" }] },
          ]}
          legal="2026 Nursery Panda, a HortiClub initiative."
        />
      </div>
    </Row>
  );
}

const portalItems = (current: string) => [
  { id: "home", label: "Home", href: "#portal", icon: <House aria-hidden="true" /> },
  { id: "orders", label: "Orders", href: "#portal", icon: <ShoppingCart aria-hidden="true" />, count: 3, countLabel: "new orders" },
  { id: "plants", label: "Plants", href: "#portal", icon: <Package aria-hidden="true" /> },
  { id: "reports", label: "Reports", href: "#portal", icon: <ChartColumn aria-hidden="true" /> },
  { id: "settings", label: "Settings", href: "#portal", icon: <Settings aria-hidden="true" /> },
].map((i) => ({ ...i, current: i.id === current }));

function PortalDemo() {
  const [current, setCurrent] = useState("orders");
  const [collapsed, setCollapsed] = useState(false);
  const items = portalItems(current);
  return (
    <Row label="Portal frame (40C): a side menu on computers, a bar along the bottom of the screen on phones. Pick items to move the current marker. Collapse keeps the icons and the names for screen readers. Narrow the window below 768 px to see the tab bar.">
      <div className="demo-actions">
        <Chip pressed={collapsed} onPressedChange={setCollapsed}>
          Icons only
        </Chip>
      </div>
      <div className="demo-portal">
        <PortalLayout
          sidebar={
            <Sidebar
              items={items}
              current={current}
              label="Vendor"
              collapsed={collapsed}
              brand={<DemoLogo />}
              footer={
                <Button variant="secondary" block>
                  <LogOut aria-hidden="true" />
                  Sign out
                </Button>
              }
              onSelect={(id, e) => {
                e.preventDefault();
                setCurrent(id);
              }}
            />
          }
          topbar={<span className="demo-note">Green Corner Nursery</span>}
        >
          <PageHeader title={items.find((i) => i.current)?.label ?? "Home"} description="What needs your attention today." actions={<Button>Add plant</Button>} />
          <p className="demo-note">The page content goes here.</p>
        </PortalLayout>
      </div>
    </Row>
  );
}

interface DemoOrder {
  id: string;
  customer: string;
  area: string;
  total: number;
  status: OrderStatus;
  placed: string;
}

const demoOrders: DemoOrder[] = [
  { id: "NP-1042", customer: "Ayesha Khan", area: "Gulberg", total: 3200, status: "packing", placed: "9 Dec, 9:10 am" },
  { id: "NP-1043", customer: "Bilal Ahmed", area: "DHA Phase 5", total: 450, status: "placed", placed: "9 Dec, 9:42 am" },
  { id: "NP-1044", customer: "Chaudhry Imran", area: "Model Town", total: 12500, status: "on-the-way", placed: "9 Dec, 10:05 am" },
  { id: "NP-1045", customer: "Dua Fatima", area: "Johar Town", total: 1850, status: "delivered", placed: "8 Dec, 4:30 pm" },
  { id: "NP-1046", customer: "Ebad Hussain", area: "Gulberg", total: 980, status: "cancelled", placed: "8 Dec, 1:15 pm" },
  { id: "NP-1047", customer: "Farah Naz", area: "Bahria Town", total: 6400, status: "packing", placed: "8 Dec, 11:50 am" },
  { id: "NP-1048", customer: "Ghulam Rasool", area: "Wapda Town", total: 2750, status: "delivered", placed: "7 Dec, 6:20 pm" },
  { id: "NP-1049", customer: "Hira Malik", area: "DHA Phase 2", total: 1200, status: "placed", placed: "7 Dec, 2:05 pm" },
];

const orderColumns: DataTableColumn<DemoOrder>[] = [
  { id: "id", header: "Order", cell: (o) => o.id, sortValue: (o) => o.id },
  { id: "customer", header: "Customer", cell: (o) => o.customer, sortValue: (o) => o.customer },
  { id: "area", header: "Area", cell: (o) => o.area, sortValue: (o) => o.area, hideOnPhone: true },
  { id: "placed", header: "Placed", cell: (o) => o.placed, hideOnPhone: true },
  { id: "status", header: "Status", cell: (o) => <OrderStatusLabel status={o.status} />, sortValue: (o) => o.status },
  { id: "total", header: "Total", cell: (o) => formatPrice(o.total), sortValue: (o) => o.total, align: "end" },
];

function DataTableDemo() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [rows, setRows] = useState(demoOrders);
  const { toast } = useToast();
  const shown = rows.filter((o) => (status === "all" || o.status === status) && `${o.id} ${o.customer} ${o.area}`.toLowerCase().includes(query.trim().toLowerCase()));
  const move = (ids: string[], next: OrderStatus, message: string) => {
    setRows((all) => all.map((o) => (ids.includes(o.id) ? { ...o, status: next } : o)));
    toast({ title: message });
  };
  return (
    <>
      <Row label="A vendor's orders table (38A): search, status filter, sortable headings, row selection with a bar of actions. Pick a heading to sort, tick rows to see the bar. On phones the area and time columns drop out and the table scrolls sideways if it must.">
        <div className="demo-wide">
          <TableToolbar
            search={<SearchBar label="Search orders" placeholder="Search by order, name or area" value={query} onValueChange={setQuery} />}
            filters={
              <ChipGroup scroll aria-label="Filter by status" value={status} onValueChange={(v) => setStatus(v || "all")}>
                <ChipGroupItem value="all">All</ChipGroupItem>
                <ChipGroupItem value="placed">Placed</ChipGroupItem>
                <ChipGroupItem value="packing">Packing</ChipGroupItem>
                <ChipGroupItem value="on-the-way">On the way</ChipGroupItem>
                <ChipGroupItem value="delivered">Delivered</ChipGroupItem>
              </ChipGroup>
            }
            actions={
              <Button variant="secondary">
                <Receipt aria-hidden="true" />
                Export
              </Button>
            }
          />
          <DataTable
            caption="Orders"
            captionVisible
            columns={orderColumns}
            rows={shown}
            rowId={(o) => o.id}
            selectable
            rowLabel={(o) => `Order ${o.id}`}
            defaultSort={{ column: "id", direction: "descending" }}
            bulkActions={(ids) => (
              <>
                <Button variant="secondary" onClick={() => move(ids, "packing", "Marked as packing")}>
                  <Package aria-hidden="true" />
                  Mark as packing
                </Button>
                <Button variant="secondary" onClick={() => move(ids, "cancelled", "Orders cancelled")}>
                  <X aria-hidden="true" />
                  Cancel orders
                </Button>
              </>
            )}
            empty={<EmptyState title="No orders match" description="Clear the search or pick another status." headingLevel={3} />}
          />
        </div>
      </Row>
      <Row label="While the orders load, and with nothing to show.">
        <div className="demo-wide demo-two">
          <DataTable caption="Loading orders" columns={orderColumns} rows={[]} rowId={(o) => o.id} loading loadingRows={3} />
          <DataTable caption="No orders yet" columns={orderColumns} rows={[]} rowId={(o) => o.id} empty={<EmptyState title="No orders yet" description="New orders from customers show up here." headingLevel={3} />} />
        </div>
      </Row>
    </>
  );
}

function AdminPartsDemo() {
  const [reasonOpen, setReasonOpen] = useState(false);
  const [docOpen, setDocOpen] = useState(false);
  const [pdfOpen, setPdfOpen] = useState(false);
  const { toast } = useToast();
  return (
    <>
      <Row label="Reason dialog: asks for a note before an action someone else reads, such as reject, suspend or cancel. The confirm button stays off until a note is typed.">
        <Button variant="secondary" onClick={() => setReasonOpen(true)}>
          Reject this nursery
        </Button>
        <ReasonDialog
          open={reasonOpen}
          onOpenChange={setReasonOpen}
          title="Reject this nursery"
          description="The owner will read this note in their app."
          label="Reason"
          confirmLabel="Reject"
          onConfirm={(reason) => {
            setReasonOpen(false);
            toast({ title: `Rejected: ${reason}` });
          }}
        />
      </Row>
      <Row label="Document viewer: an image opens in a dialog with zoom buttons, a PDF opens in a new tab.">
        <Button variant="secondary" onClick={() => setDocOpen(true)}>
          Open an image
        </Button>
        <Button variant="secondary" onClick={() => setPdfOpen(true)}>
          Open a PDF
        </Button>
        <DocumentViewer open={docOpen} onOpenChange={setDocOpen} title="CNIC front" kind="image" src="data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='380'%3E%3Crect width='600' height='380' fill='%23eee'/%3E%3Ctext x='40' y='200' font-size='40'%3ESample document%3C/text%3E%3C/svg%3E" alt="A sample document" />
        <DocumentViewer open={pdfOpen} onOpenChange={setPdfOpen} title="Trade licence" kind="pdf" src="https://example.com/licence.pdf" />
      </Row>
      <Row label="Table as cards on a phone: the same table, each row a card with the column name beside its value. Make the window narrow to see it.">
        <div className="demo-wide">
          <DataTable caption="Orders as cards" columns={orderColumns} rows={demoOrders.slice(0, 3)} rowId={(o) => o.id} phoneLayout="cards" />
        </div>
      </Row>
    </>
  );
}

function StatsDemo() {
  return (
    <Row label="Stat cards: one number, how it moved in words and an arrow, and a small trend. Cancellations falling is good news, so that card has a green down arrow.">
      <div className="demo-wide">
        <Grid cols={1} colsMd={2} colsLg={4} gap="4">
          <StatCard
            label="Orders today"
            value="48"
            icon={<ShoppingCart aria-hidden="true" />}
            delta={{ value: "12%", direction: "up", comparedTo: "than yesterday" }}
            chart={<Sparkline label="Orders over the last 12 days" values={[22, 28, 25, 31, 27, 35, 33, 38, 36, 42, 45, 48]} />}
          />
          <StatCard
            label="Revenue today"
            value={formatPrice(184500)}
            icon={<Banknote aria-hidden="true" />}
            delta={{ value: "4%", direction: "up", comparedTo: "than yesterday" }}
            chart={<Sparkline label="Revenue over the last 12 days" values={[120, 150, 140, 165, 130, 170, 160, 175, 168, 172, 180, 184]} />}
          />
          <StatCard
            label="Cancellations"
            value="3"
            icon={<X aria-hidden="true" />}
            delta={{ value: "2", direction: "down", comparedTo: "than yesterday", goodDirection: "down" }}
            chart={<Sparkline label="Cancellations over the last 12 days" values={[6, 5, 7, 5, 6, 4, 5, 4, 5, 3, 4, 3]} />}
          />
          <StatCard label="Delivered on time" value="92%" icon={<Truck aria-hidden="true" />} delta={{ value: "No change", direction: "flat", comparedTo: "since last week" }} />
        </Grid>
      </div>
    </Row>
  );
}

const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const monthDays = Array.from({ length: 14 }, (_, i) => `${i + 1} Dec`);

function ChartsDemo() {
  return (
    <>
      <Row label="Bar charts (39B). The brand green pair for two series, up to 24 px columns with rounded tops, a hairline grid, one number on the tallest column. Hover or move across to read each value. View as table lists every value.">
        <div className="demo-wide demo-two">
          <BarChart title="Orders per day" description="This week" categories={weekDays} series={[{ label: "Orders", values: [32, 41, 28, 47, 52, 66, 48] }]} />
          <BarChart
            title="Orders, this week and last"
            description="Orders per day"
            categories={weekDays}
            series={[
              { label: "This week", values: [32, 41, 28, 47, 52, 66, 48] },
              { label: "Last week", values: [28, 35, 30, 40, 44, 58, 45] },
            ]}
          />
        </div>
      </Row>
      <Row label="Line charts: 2 px lines with an 8 px dot. One series shows its last value; two series use the legend. The third series onward comes from the standard set.">
        <div className="demo-wide demo-two">
          <LineChart title="Revenue" description="Last 14 days" categories={monthDays} series={[{ label: "Revenue", values: [92000, 104000, 98000, 121000, 133000, 150000, 118000, 126000, 139000, 144000, 152000, 161000, 170000, 184500] }]} formatValue={formatPrice} />
          <LineChart
            title="Orders by city"
            description="Last 7 days"
            categories={weekDays}
            series={[
              { label: "Lahore", values: [20, 26, 18, 30, 34, 42, 31] },
              { label: "Faisalabad", values: [8, 10, 7, 12, 13, 18, 12] },
              { label: "Islamabad", values: [4, 5, 3, 5, 5, 6, 5] },
            ]}
          />
        </div>
      </Row>
    </>
  );
}

const sampleAddresses = [
  { line: "House 12, Street 4, Block C", area: "Gulberg III, Lahore" },
  { line: "House 88, Main Boulevard", area: "DHA Phase 5, Lahore" },
  { line: "House 5, Street 21", area: "Model Town, Lahore" },
];

function MapsDemo() {
  const [moving, setMoving] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
  const [step, setStep] = useState(0);
  const { toast } = useToast();
  const down = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag({ x: e.clientX, y: e.clientY });
    setMoving(true);
  };
  const move = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!drag) return;
    setOffset((o) => ({ x: o.x + e.clientX - drag.x, y: o.y + e.clientY - drag.y }));
    setDrag({ x: e.clientX, y: e.clientY });
  };
  const up = () => {
    if (!drag) return;
    setDrag(null);
    setMoving(false);
    setStep((n) => (n + 1) % sampleAddresses.length);
  };
  return (
    <>
      <Row label="Address picker (decision 35B and 33). The map stays in the middle and moves under the pin: drag the stand-in map below. The pin lifts while you drag, the address line says it is finding the address, and the confirm key stays off until it has one. The real map library is plugged in by each app.">
        <div className="demo-field demo-field--cart">
          <AddressPicker
            search={<SearchBar label="Search for an address" placeholder="Search for your street or area" />}
            map={
              <div className="demo-map" style={{ backgroundPosition: `${offset.x}px ${offset.y}px` }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
            }
            moving={moving}
            address={moving ? undefined : sampleAddresses[step]}
            onUseLocation={() => toast({ title: "Using your location" })}
            onConfirm={() => toast({ title: "Address saved" })}
          >
            <Field label="House number or landmark" help="The rider sees this.">
              <Input placeholder="For example, green gate" />
            </Field>
          </AddressPicker>
        </div>
      </Row>
      <Row label="Map markers: the pin, the rider, the customer's home and a nursery. The follow-the-rider view (33C) puts the map first and shows the rider moving between the nursery and the home.">
        <div className="demo-field demo-field--cart">
          <MapFrame
            label="Rider on the way"
            overlay={
              <>
                <span className="demo-marker demo-marker--nursery">
                  <MapMarker kind="nursery" label="Green Corner Nursery" />
                </span>
                <span className="demo-marker demo-marker--rider">
                  <MapMarker kind="rider" label="Rider, 6 minutes away" />
                </span>
                <span className="demo-marker demo-marker--home">
                  <MapMarker kind="home" label="Your home" />
                </span>
              </>
            }
          >
            <div className="demo-map" />
          </MapFrame>
        </div>
      </Row>
      <Row label="Map plot: the same three markers on a quiet grid with a dotted route, for an app that has positions but no map library yet. It shows how the places lie against each other, not streets.">
        <div className="demo-field demo-field--cart">
          <MapPlot
            label="Rider on the way"
            route={["nursery", "rider", "home"]}
            points={[
              { id: "nursery", kind: "nursery", label: "Green Corner Nursery", x: 20, y: 72 },
              { id: "rider", kind: "rider", label: "Rider, 6 minutes away", x: 52, y: 52 },
              { id: "home", kind: "home", label: "Your home", x: 80, y: 28 },
            ]}
          />
        </div>
      </Row>
    </>
  );
}

function TypographyDemo() {
  return (
    <>
      <Row label="Heading: the level is what screen readers announce, the look follows it. One level 1 per page.">
        <Stack gap="2">
          <Heading level={1}>Plants from nurseries near you</Heading>
          <Heading level={2}>Nurseries open now</Heading>
          <Heading level={3}>Delivery details</Heading>
        </Stack>
      </Row>
      <Row label="Text: body, small, caption and label, in the default, muted and danger colours.">
        <Stack gap="2">
          <Text>Body: delivered by the nursery's own riders, paid in cash on delivery.</Text>
          <Text variant="small" tone="muted">Small and muted: Opens at 9 am.</Text>
          <Text variant="caption" tone="muted">Caption: 3 items in your cart.</Text>
          <Text variant="label">Label: Delivery address</Text>
          <Text variant="small" tone="danger">Danger: Enter a phone number with 11 digits.</Text>
        </Stack>
      </Row>
    </>
  );
}

function PasswordThemeDemo() {
  return (
    <>
      <Row label="Password field: the Show key reveals the password and becomes Hide.">
        <div style={{ width: "100%", maxWidth: "24rem" }}>
          <Field label="Password" help="At least 8 characters.">
            <PasswordInput autoComplete="new-password" />
          </Field>
        </div>
      </Row>
      <Row label="Theme switch: the key names the mode it switches to. The same switch drives this page.">
        <ThemeToggle />
      </Row>
    </>
  );
}

function LogoDemo() {
  return (
    <>
      <Row label="Logo (locked 9 Dec 2026): the panda seal, the name in the heritage swash with a sprout, and by HortiClub. Light and dark drawings, the page theme picks one. Below 1024 px the seal stands in for the whole logo.">
        <DemoLogo href="#logo" />
      </Row>
      <Row label="full: the whole logo at every width, for a page with room for it, such as sign-in. It shrinks to fit a narrow phone.">
        <Logo href="#logo" base="/logos/round2" full />
      </Row>
      <Row label="Skip link: hidden until the keyboard reaches it. Press Tab at the top of the page to see it.">
        <Text variant="small" tone="muted">The first Tab press on any page shows it in the top left corner.</Text>
      </Row>
    </>
  );
}

function BandsDemo() {
  return (
    <>
      <Row label="Bands: four backgrounds that break a page into parts. Forest and sprout carry their own colour roles, so the text, cards and buttons inside stay readable in light and in dark. Switch the theme to check.">
        <div className="demo-wide">
          {(["forest", "sprout", "tint", "cream"] as const).map((tone) => (
            <Band key={tone} tone={tone} aria-label={`${tone} band`} className="demo-band">
              <Stack gap="4">
                <Heading level={3}>{tone === "forest" ? "Made by a company that has grown plants since 2001" : `The ${tone} band`}</Heading>
                <Text tone="muted">Body text and a button, to check the colours at a glance.</Text>
                <Stack direction="row" gap="3" wrap>
                  <Button>Primary</Button>
                  <Button variant="secondary">Secondary</Button>
                </Stack>
              </Stack>
            </Band>
          ))}
        </div>
      </Row>
      <Row label="Feature: an icon, a short title and a sentence. One promise or one step; lay several out in a Grid.">
        <Grid cols={1} colsMd={3} gap="6">
          <Feature icon={<Package aria-hidden="true" />} title="Pick a nursery near you">Every plant comes from one nursery, so you see who is packing your order.</Feature>
          <Feature icon={<Banknote aria-hidden="true" />} title="Pay cash on delivery">You pay the rider when the plants reach your door.</Feature>
          <Feature icon={<Truck aria-hidden="true" />} title="Track your rider">Follow the order on a map from the nursery to your address.</Feature>
        </Grid>
      </Row>
      <Row label="Fact: one number with a label, for a trust section or a summary.">
        <Band tone="forest" aria-label="Facts on a forest band" className="demo-band">
          <Grid cols={2} colsMd={4} gap="6">
            <Fact value="2001" label="year HortiClub started" />
            <Fact value="25+" label="years growing plants" />
            <Fact value="460+" label="team members" />
            <Fact value="1000+" label="landscaping projects" />
          </Grid>
        </Band>
      </Row>
    </>
  );
}

function Demo() {
  return (
    <>
      <Block id="logo" title="Logo and skip link" note="The logo for the header and footer, and the link that lets a keyboard user jump past the header.">
        <LogoDemo />
      </Block>
      <Block id="bands" title="Band, Feature and Fact" note="Bands give a page colour in stripes instead of one flat cream. Features and facts fill a band: a promise with an icon, and a number with a label.">
        <BandsDemo />
      </Block>
      <Block id="password-theme" title="Password field and theme switch" note="The password key is words, not an icon, so it reads the same in every language setting. The theme switch remembers the choice. A page opens in light until someone changes it (decision 44B).">
        <PasswordThemeDemo />
      </Block>
      <Block id="typography" title="Heading and text" note="The type scale as two pieces, so a page never sets its own font size. Headings use the display face; text uses the body face.">
        <TypographyDemo />
      </Block>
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
      <Block id="tabs" title="Tabs" note="Switch between views of the same thing. The chosen tab has a thick underline and darker text, not colour alone.">
        <TabsDemo />
      </Block>
      <Block id="accordion" title="Accordion" note="Questions that open to show the answer. The title is a real heading, so the level is set where you use it.">
        <AccordionDemo />
      </Block>
      <Block id="drawers" title="Dialog and drawer" note="Both trap the keyboard focus, close with Escape, and give focus back to the button that opened them. Dialogs become a sheet at the bottom on phones. Open Remove plant and press Remove to see a toast with Undo.">
        <DialogDemo />
      </Block>
      <Block id="menus" title="Menu, tooltip and popover" note="Menus follow decision 20B. Tooltips label icon buttons for mouse and keyboard users. Popovers hold small panels such as an address picker.">
        <MenuDemo />
        <TipsAndPopovers />
      </Block>
      <Block id="price" title="Price" note="Every price in every app is written by this one piece, so PKR, the space and the commas never drift apart.">
        <Prices />
      </Block>
      <Block id="search-suggest" title="Search suggestions" note="The search bar can list matching plants and nurseries while the person types. It is a combobox for screen readers: the active row is announced and the count is read out. Without the suggestions prop it stays the plain search field.">
        <SearchSuggestDemo />
      </Block>
      <Block id="location-search" title="Address search" note="The delivery address box. Suggestions come from the server as the person types, and a place is chosen with the keyboard or a tap. If nothing matches, it points to the map pin.">
        <LocationSearchDemo />
      </Block>
      <Block id="category-row" title="Category row" note="The row of round category pictures under the header on the home page. One category is always chosen. It scrolls sideways by swipe, with the scrollbar hidden.">
        <CategoryRowDemo />
      </Block>
      <Block id="filter-sidebar" title="Filter sidebar" note="The panel beside the nursery list on wide screens. Each control reports its own change, so the page decides how to reload the list.">
        <FilterSidebarDemo />
      </Block>
      <Block id="plant-row" title="Plant row" note="One line of a nursery's plant list. The Add button sits on the picture corner and is a full 44 px target.">
        <PlantRowDemo />
      </Block>
      <Block id="option-group" title="Option choice" note="A required choice such as the pot blocks Add to cart until one is chosen, and the error says what to do. Each option shows the price it adds.">
        <OptionGroupDemo />
      </Block>
      <Block id="cart-panel" title="Cart panel" note="The basket for one nursery. Delivery and Pick-up are tabs, the subtotal sits under the lines, and the checkout button goes in as the content.">
        <CartPanelDemo />
      </Block>
      <Block id="add-on-row" title="Add-on row" note="The small rows under the cart lines, headed Popular with your order.">
        <AddOnRowDemo />
      </Block>
      <Block id="carts-drawer" title="All-carts drawer" note="Opens from the cart button in the header. A nursery's plants check out on their own, so each basket has its own button.">
        <CartsDrawerDemo />
      </Block>
      <Block id="reviews" title="Review card and star spread" note="A review shows who wrote it, the stars, the day and the text. The spread shows the average and one bar per star.">
        <ReviewsDemo />
      </Block>
      <Block id="gallery" title="Photo gallery" note="The plant page photo area. One large photo, small ones to choose from, previous and next keys, and a swipe on touch screens. Video has controls and never starts on its own.">
        <GalleryDemo />
      </Block>
      <Block id="plant-cards" title="Plant card" note="Decision 30D: the size picker is part of the card, so a plant goes in the cart from the grid without opening its page. Add to cart turns into Added for two seconds and screen readers hear that it was added.">
        <PlantCards />
      </Block>
      <Block id="nursery-cards" title="Nursery card" note="Decision 29A: the photo leads. The card shows what customers use to choose a nursery: rating, area, distance and delivery time.">
        <NurseryCards />
        <CategoryCards />
      </Block>
      <Block id="cart" title="Cart line" note="One line of the cart. The stepper never goes below 1; the bin key removes the line and offers Undo.">
        <CartDemo />
      </Block>
      <Block id="order-summary" title="Order summary" note="The sums of an order on the cart, at checkout and on the order page: subtotal, saving, delivery, total, and the button that moves on.">
        <SummaryDemo />
      </Block>
      <Block id="orders" title="Order card and order timeline" note="Decision 32B for the state label and 33A and 33B for the timeline. The state is always written in words, and the timeline tells screen readers which step is current.">
        <OrdersDemo />
      </Block>
      <Block id="states" title="Empty and error states" note="Decision 36C. Empty screens are an invitation and get the panda. Errors say what happened and what to do, in a calm voice, and never use the panda.">
        <StatesDemo />
      </Block>
      <Block id="banners" title="Banner" note="A message that sits in the page. Status colour on its tint, with an icon and words, so colour never works alone.">
        <BannersDemo />
      </Block>
      <Block id="navigation" title="Breadcrumb and pagination" note="Both are navigation landmarks with names. The current page is marked for screen readers as well as shown.">
        <NavigationDemo />
      </Block>
      <Block id="header" title="Header" note="The customer website header.">
        <HeaderDemo />
      </Block>
      <Block id="footer" title="Footer" note="The page footer.">
        <FooterDemo />
      </Block>
      <Block id="portal" title="Side menu, tab bar and page frame" note="The vendor and admin frame, decision 40C: one set of items, two layouts.">
        <PortalDemo />
      </Block>
      <Block id="data-table" title="Data table" note="Decision 38A: 52 px rows, a header band and the sticker frame. Headings sort with the keyboard as well as the mouse and screen readers hear the direction. Selecting rows brings up a bar of actions and keeps the count in words.">
        <DataTableDemo />
      </Block>
      <Block id="admin-parts" title="Admin parts" note="Added for the admin portal: a dialog that asks for a note, a document viewer, and tables that become cards on a phone.">
        <AdminPartsDemo />
      </Block>
      <Block id="stat-cards" title="Stat card" note="Decisions 39B and 41A: the number first, then how it moved, written out so colour never works alone.">
        <StatsDemo />
      </Block>
      <Block id="charts" title="Bar and line chart" note="Decision 39B. Every chart has a title, a legend when it has two or more series, a hover reading and a table view for anyone who prefers numbers.">
        <ChartsDemo />
      </Block>
      <Block id="maps" title="Address picker and map markers" note="The design system draws the frame, the pin and the markers. The map itself comes from the app, so a map vendor can change without touching the design.">
        <MapsDemo />
      </Block>
      <Block id="toasts" title="Toast" note="Short messages in the same words as the button that caused them. Screen readers hear them without moving focus.">
        <ToastDemo />
      </Block>
      <Block id="layout" title="Stack, grid and container" note="Layout pieces. Every gap is a step on the spacing scale and TypeScript refuses any other number. Columns can shrink but never push the page wider.">
        <Layout />
      </Block>
      <Block id="validation" title="Form with validation" note="Press Place order on the empty form. Errors appear under each field when you submit, then clear as you correct them.">
        <ValidationForm />
      </Block>
    </>
  );
}

const root = document.getElementById("demo-root");
if (root)
  createRoot(root).render(
    <ToastProvider>
      <Demo />
    </ToastProvider>,
  );
