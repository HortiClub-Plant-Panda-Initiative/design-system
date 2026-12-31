// The phone components drawn in a browser through react-native-web, for the design site (native.html).
// What this proves: layout, tokens, roles, labels and states. What it cannot prove: touch feel, haptics, native
// pull to refresh, real safe areas. Those are checked on a phone in the Phase 6 app.
import { Bell, Heart, House, Package, Search, Settings, ShoppingBag, ShoppingCart, SlidersHorizontal, Store, Trash, User } from "lucide-react-native";
import { useEffect, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { View } from "react-native";
import {
  Accordion,
  ActionSheet,
  AddressPanel,
  Avatar,
  Badge,
  Banner,
  BottomTabBar,
  Button,
  CartItem,
  Checkbox,
  Chip,
  ChipGroup,
  ChipGroupItem,
  Dialog,
  Divider,
  EmptyState,
  ChatComposer,
  ErrorState,
  MessageBubble,
  VoiceBubble,
  waveformFor,
  Field,
  Heading,
  Icon,
  IconButton,
  Input,
  MapFrame,
  MapMarker,
  Mascot,
  NpThemeProvider,
  NurseryCard,
  OrderCard,
  OrderStatusLabel,
  OrderTimeline,
  PlantCard,
  Price,
  Progress,
  QuantityStepper,
  Radio,
  RadioGroup,
  RadioTile,
  Rating,
  RatingInput,
  Row,
  Screen,
  ScreenHeader,
  SearchBar,
  Sheet,
  Skeleton,
  SkeletonScreen,
  Sparkline,
  Spinner,
  Stack,
  StatCard,
  StatusLabel,
  Switch,
  Tabs,
  Tag,
  Text,
  Textarea,
  ToastProvider,
  expoHaptics,
  HapticsProvider,
  useNpTheme,
  useToast,
  type MascotPose,
  type OrderStatus,
} from "../src/index.js";
import { formatPrice } from "@nurserypanda/tokens/format";

type Mode = "light" | "dark";

function readMode(): Mode {
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

/** Follows the Light and Dark switch at the top of the page. */
function useSiteMode(): Mode {
  const [mode, setMode] = useState<Mode>(readMode);
  useEffect(() => {
    const watch = new MutationObserver(() => setMode(readMode()));
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => watch.disconnect();
  }, []);
  return mode;
}

/** One card on the page: a title, then the examples on a phone-width stage in the page colour. */
function Section({ id, title, note, children, tall }: { id: string; title: string; note?: string; children: ReactNode; tall?: boolean }) {
  const theme = useNpTheme();
  return (
    <View nativeID={id} style={{ width: 390, maxWidth: "100%", gap: 8 }}>
      <Heading level={2}>{title}</Heading>
      {note ? <Text variant="small" tone="muted">{note}</Text> : null}
      <View style={{ backgroundColor: theme.colors.bg, borderWidth: 1, borderColor: theme.colors.line, borderRadius: 8, padding: 16, gap: 16, ...(tall ? { height: 640, padding: 0, overflow: "hidden" as const } : {}) }}>
        {children}
      </View>
    </View>
  );
}

function Label({ children }: { children: string }) {
  return <Text variant="caption" tone="muted">{children}</Text>;
}

const noop = () => {};

/* ---------------------------------------------------------------- sections */

function Buttons() {
  return (
    <Section id="buttons" title="Buttons and icon keys">
      <Row wrap gap="3">
        <Button onPress={noop}>Add to cart</Button>
        <Button variant="secondary" onPress={noop}>View details</Button>
        <Button variant="warm" onPress={noop}>Order again</Button>
        <Button disabled onPress={noop}>Unavailable</Button>
      </Row>
      <Button block onPress={noop}>Place order</Button>
      <Button block size="large" onPress={noop}>Start delivery</Button>
      <Row gap="3">
        <IconButton label="Search" onPress={noop}><Icon icon={Search} /></IconButton>
        <IconButton label="Add to wishlist" variant="primary" onPress={noop}><Icon icon={Heart} tone="inverse" /></IconButton>
        <IconButton label="Settings" variant="ghost" onPress={noop}><Icon icon={Settings} /></IconButton>
      </Row>
    </Section>
  );
}

function TypeScale() {
  return (
    <Section id="type" title="Type" note="Bricolage Grotesque for headings, Inter for everything else. Every step is a token.">
      <Text variant="display">Display</Text>
      <Text variant="h1">Heading 1</Text>
      <Text variant="h2">Heading 2</Text>
      <Text variant="h3">Heading 3</Text>
      <Text>Body: the nursery packs each plant in its own pot.</Text>
      <Text variant="small">Small: delivery in 45 to 60 minutes.</Text>
      <Text variant="caption" tone="muted">Caption: updated 2:10 pm</Text>
      <Text variant="label">Label</Text>
      <Text variant="riderBody">Rider body, 18 pt</Text>
      <Row wrap gap="3">
        <Text tone="muted">Muted</Text>
        <Text tone="danger">Danger</Text>
        <Text tone="success">Success</Text>
        <Text tone="action">Action</Text>
      </Row>
    </Section>
  );
}

function Forms() {
  const [q, setQ] = useState("");
  const [name, setName] = useState("");
  return (
    <Section id="forms" title="Text fields">
      <Field label="Full name" help="As it appears on your CNIC." required>
        <Input value={name} onChangeText={setName} placeholder="Ayesha Khan" />
      </Field>
      <Field label="Phone number" error="Enter 11 digits, for example 0300 1234567." required>
        <Input invalid defaultValue="0300 12" keyboardType="phone-pad" />
      </Field>
      <Field label="Note for the rider">
        <Textarea placeholder="Gate colour, landmark" numberOfLines={3} />
      </Field>
      <SearchBar value={q} onValueChange={setQ} placeholder="Search plants and nurseries" accessibilityLabel="Search" />
    </Section>
  );
}

function Choices() {
  const [a, setA] = useState(true);
  const [b, setB] = useState(false);
  const [slot, setSlot] = useState<string | undefined>("evening");
  const [pay, setPay] = useState<string | undefined>("cod");
  const [on, setOn] = useState(true);
  const [qty, setQty] = useState(2);
  return (
    <Section id="choices" title="Checkbox, radio, switch, stepper">
      <Checkbox checked={a} onCheckedChange={setA} label="Pet friendly only" />
      <Checkbox checked={b} onCheckedChange={setB} label="In stock only" />
      <Checkbox checked={false} indeterminate onCheckedChange={noop} label="Select all orders" />
      <Checkbox checked disabled onCheckedChange={noop} label="Disabled, chosen" />
      <Divider />
      <RadioGroup label="Delivery slot" value={slot} onValueChange={setSlot}>
        <Stack gap="2">
          <RadioTile value="morning" title="Morning" description="9 am to 12 pm" trailing={<Price amount={150} />} />
          <RadioTile value="evening" title="Evening" description="4 pm to 8 pm" trailing={<Price amount={150} />} />
        </Stack>
      </RadioGroup>
      <RadioGroup label="Payment" value={pay} onValueChange={setPay}>
        <Stack gap="2">
          <Radio value="cod" label="Cash on delivery" />
          <Radio value="card" label="Card" />
          <Radio value="wallet" label="Wallet" disabled />
        </Stack>
      </RadioGroup>
      <Divider />
      <Switch value={on} onValueChange={setOn} label="Accepting orders" />
      <QuantityStepper value={qty} onValueChange={setQty} min={1} max={9} label="Plant quantity" />
    </Section>
  );
}

function Chips() {
  const [cat, setCat] = useState<string | undefined>("indoor");
  const [care, setCare] = useState<string[]>(["pet"]);
  return (
    <Section id="chips" title="Chips, tags and status">
      <Label>Category row (scrolls sideways)</Label>
      <ChipGroup label="Category" scroll value={cat} onValueChange={setCat} clearable>
        <ChipGroupItem value="indoor">Indoor</ChipGroupItem>
        <ChipGroupItem value="outdoor">Outdoor</ChipGroupItem>
        <ChipGroupItem value="succulents">Succulents</ChipGroupItem>
        <ChipGroupItem value="herbs">Herbs</ChipGroupItem>
        <ChipGroupItem value="pots">Pots</ChipGroupItem>
      </ChipGroup>
      <Label>Several allowed</Label>
      <ChipGroup type="multiple" label="Care" value={care} onValueChange={setCare}>
        <ChipGroupItem value="pet">Pet friendly</ChipGroupItem>
        <ChipGroupItem value="low">Low light</ChipGroupItem>
        <ChipGroupItem value="easy">Easy care</ChipGroupItem>
      </ChipGroup>
      <Row wrap gap="2">
        <Tag>Low light</Tag>
        <Tag tone="accent">20% off</Tag>
        <Tag tone="warm">New</Tag>
        <Tag onRemove={noop} removeLabel="Remove Indoor">Indoor</Tag>
      </Row>
      <Row wrap gap="2">
        <StatusLabel tone="neutral">Draft</StatusLabel>
        <StatusLabel tone="success">Delivered</StatusLabel>
        <StatusLabel tone="info">Preparing</StatusLabel>
        <StatusLabel tone="warning">Delayed</StatusLabel>
        <StatusLabel tone="danger">Cancelled</StatusLabel>
      </Row>
      <Row gap="4">
        <Badge count={3} label="items in cart"><Icon icon={ShoppingCart} size="lg" /></Badge>
        <Badge count={120} label="new orders"><Icon icon={Bell} size="lg" /></Badge>
        <Avatar name="Green Thumb Nursery" size="sm" />
        <Avatar name="Ayesha Khan" />
        <Avatar name="Bilal" size="lg" />
      </Row>
      <Row gap="4" wrap>
        <Rating value={4.6} count={128} />
        <RatingInputDemo />
      </Row>
    </Section>
  );
}

function RatingInputDemo() {
  const [r, setR] = useState(3);
  return <RatingInput value={r} onValueChange={setR} label="Your rating" />;
}

function Loading() {
  return (
    <Section id="loading" title="Loading">
      <Skeleton lines={3} />
      <Row gap="3"><Skeleton shape="circle" /><View style={{ flex: 1 }}><Skeleton shape="text" lines={2} /></View></Row>
      <Skeleton shape="block" />
      <SkeletonScreen variant="list" count={3} />
      <Row gap="4"><Spinner size="sm" /><Spinner /><Spinner size="lg" label="Loading orders" /></Row>
      <Progress label="Upload photo" value={64} showValue />
      <Progress label="Finding a rider" />
    </Section>
  );
}

function Overlays() {
  const [sheet, setSheet] = useState(false);
  const [dialog, setDialog] = useState(false);
  const [actions, setActions] = useState(false);
  const { toast } = useToast();
  return (
    <Section id="overlays" title="Sheet, dialog, action sheet, toast" note="Press each button. They rise from the bottom of the window here; on a phone they cover the screen.">
      <Row wrap gap="3">
        <Button variant="secondary" onPress={() => setSheet(true)}>Open sheet</Button>
        <Button variant="secondary" onPress={() => setDialog(true)}>Open dialog</Button>
        <Button variant="secondary" onPress={() => setActions(true)}>Open actions</Button>
      </Row>
      <Row wrap gap="3">
        <Button onPress={() => toast({ title: "Added to cart", tone: "success", action: { label: "Undo", onPress: noop } })}>Success toast</Button>
        <Button variant="secondary" onPress={() => toast({ title: "Could not place order", description: "Check your connection and try again.", tone: "danger" })}>Danger toast</Button>
      </Row>
      <Sheet open={sheet} onClose={() => setSheet(false)} title="Filter plants">
        <Stack gap="4">
          <ChipGroup type="multiple" label="Light" value={["low"]} onValueChange={noop}>
            <ChipGroupItem value="low">Low light</ChipGroupItem>
            <ChipGroupItem value="bright">Bright</ChipGroupItem>
          </ChipGroup>
          <Button block onPress={() => setSheet(false)}>Show 24 plants</Button>
        </Stack>
      </Sheet>
      <Dialog open={dialog} onClose={() => setDialog(false)} title="Remove this plant?" description="It will leave your cart. You can add it again from the nursery page." actions={<><Button onPress={() => setDialog(false)}>Remove</Button><Button variant="secondary" onPress={() => setDialog(false)}>Keep it</Button></>} />
      <ActionSheet open={actions} onClose={() => setActions(false)} title="Order #1042" actions={[{ label: "Track order", icon: Package, onPress: noop }, { label: "Cancel order", icon: Trash, destructive: true, onPress: noop }]} />
    </Section>
  );
}

function Navigation() {
  const [tab, setTab] = useState("all");
  return (
    <Section id="navigation" title="Tabs and accordion">
      <Tabs label="Orders" value={tab} onValueChange={setTab} items={[{ value: "all", label: "All" }, { value: "open", label: "Open", count: 3 }, { value: "past", label: "Past" }]} />
      <Accordion defaultOpen={["a"]} items={[
        { value: "a", title: "How does delivery work?", content: <Text variant="small">A rider from the nursery collects the order and brings it to your door.</Text> },
        { value: "b", title: "Can I change the address?", content: <Text variant="small">Yes, until the nursery starts preparing the order.</Text> },
      ]} />
    </Section>
  );
}

function PhoneFrame() {
  const [tab, setTab] = useState("home");
  const [refreshing, setRefreshing] = useState(false);
  return (
    <Section id="screen" title="Screen, header and tab bar" note="A whole screen: header at the top, scrolling content, tab bar fixed at the bottom. Pull to refresh needs a real touch screen." tall>
      <Screen
        header={<ScreenHeader title="Home" actions={<IconButton label="Filters" variant="ghost" onPress={noop}><Icon icon={SlidersHorizontal} /></IconButton>} />}
        footer={<BottomTabBar label="Main" current={tab} onSelect={setTab} items={[{ id: "home", label: "Home", icon: House }, { id: "shop", label: "Nurseries", icon: Store }, { id: "cart", label: "Cart", icon: ShoppingBag, count: 2, countLabel: "items" }, { id: "me", label: "Account", icon: User }]} />}
        onRefresh={() => { setRefreshing(true); setTimeout(() => setRefreshing(false), 800); }}
        refreshing={refreshing}
      >
        <NurseryCard name="Green Thumb Nursery" area="Gulberg" distanceKm={2.4} etaMinutes={45} rating={4.7} reviewCount={212} />
        <PlantCard name="Money plant" tags={["Low light", "Easy care"]} variants={[{ value: "4in", label: "4 in", price: 450 }, { value: "6in", label: "6 in", price: 800 }]} onAdd={noop} />
      </Screen>
    </Section>
  );
}

function Commerce() {
  const [qty, setQty] = useState(2);
  return (
    <Section id="commerce" title="Price, plant and nursery cards, cart line">
      <Row gap="4" wrap>
        <Price amount={1200} />
        <Price amount={900} original={1200} />
        <Price amount={2450} size="large" />
      </Row>
      <PlantCard
        name="Snake plant"
        tags={["Pet friendly", "20% off"]}
        variants={[{ value: "4in", label: "4 in", price: 600, originalPrice: 750 }, { value: "6in", label: "6 in", price: 1100 }, { value: "8in", label: "8 in", price: 1800, outOfStock: true }]}
        defaultVariant="4in"
        onAdd={noop}
      />
      <PlantCard name="Terracotta pot" variants={[{ value: "one", label: "One size", price: 350 }]} onAdd={noop} />
      <NurseryCard name="Green Thumb Nursery" area="Gulberg" distanceKm={2.4} etaMinutes={45} rating={4.7} reviewCount={212} />
      <NurseryCard name="Lahore Plant House" area="DHA Phase 5" distanceKm={6.1} etaMinutes={70} closed />
      <CartItem name="Snake plant" variant="6 in" unitPrice={1100} quantity={qty} onQuantityChange={setQty} onRemove={noop} max={9} />
    </Section>
  );
}

function Orders() {
  const steps: OrderStatus[] = ["placed", "packing", "on-the-way", "delivered", "cancelled"];
  return (
    <Section id="orders" title="Orders" note={`Total shown as ${formatPrice(3250)}.`}>
      <OrderCard orderNumber="#1042" nurseryName="Green Thumb Nursery" placedAt="9 Dec, 2:10 pm" status="on-the-way" itemsSummary="2 plants and 1 pot" total={3250} actions={<Button size="default" variant="secondary" onPress={noop}>Track order</Button>} />
      <Row wrap gap="2">
        {steps.map((s) => <OrderStatusLabel key={s} status={s} />)}
      </Row>
      <OrderTimeline status="on-the-way" times={{ placed: "2:10 pm", packing: "2:20 pm", "on-the-way": "2:48 pm" }} details={{ "on-the-way": "Arriving by 3:15 pm" }} />
      <OrderTimeline status="packing" layout="bar" />
    </Section>
  );
}

function Stats() {
  return (
    <Section id="stats" title="Stat cards and sparkline">
      <StatCard label="Orders today" value="48" delta={{ value: "12%", direction: "up", comparedTo: "yesterday" }} icon={Package} chart={<Sparkline label="Orders over the last 12 days" values={[18, 22, 20, 28, 31, 27, 35, 38, 33, 41, 44, 48]} />} />
      <StatCard label="Cancelled" value="3" delta={{ value: "2", direction: "down", comparedTo: "yesterday", goodDirection: "down" }} />
    </Section>
  );
}

function Feedback() {
  const poses: MascotPose[] = ["happy", "empty-cart", "error", "loading", "order-done", "delivering"];
  return (
    <Section id="feedback" title="Banners, empty and error states, mascot">
      <Banner tone="info" title="Delivery starts at 9 am">Orders placed overnight leave with the first rider.</Banner>
      <Banner tone="success" title="Order delivered">Thank you for choosing Nursery Panda.</Banner>
      <Banner tone="warning" title="Delivery is slower today" action={<Button size="default" variant="secondary" onPress={noop}>See details</Button>}>Expect about 20 extra minutes.</Banner>
      <Banner tone="danger" title="Payment failed" onDismiss={noop}>Your card was not charged. Try another card.</Banner>
      <Divider />
      <EmptyState title="Your cart is empty" description="Plants you add show up here." action={<Button onPress={noop}>Browse plants</Button>} />
      <ErrorState kind="offline" action={<Button variant="secondary" onPress={noop}>Try again</Button>} />
      <ErrorState kind="failed" />
      <ErrorState kind="not-found" />
      <Divider />
      <Row wrap gap="4" justify="center">
        {poses.map((p) => <Mascot key={p} pose={p} height={96} label={p} />)}
      </Row>
    </Section>
  );
}

function MapSection() {
  const theme = useNpTheme();
  const [moving, setMoving] = useState(false);
  return (
    <Section id="map" title="Map frame, markers, address panel" note="The map itself comes from the app. A flat block stands in for it here.">
      <MapFrame centerPin lifted={moving} label="Delivery location" height={200}>
        <View style={{ flex: 1, backgroundColor: theme.colors.surface2 }} />
      </MapFrame>
      <Row gap="4">
        <MapMarker kind="pin" label="Pin" />
        <MapMarker kind="rider" label="Rider" />
        <MapMarker kind="home" label="Home" />
        <MapMarker kind="nursery" label="Nursery" />
      </Row>
      <AddressPanel moving={moving} address={{ line: "House 14, Street 7, Gulberg III", area: "Lahore" }} onUseLocation={noop} onConfirm={() => setMoving((m) => !m)} />
    </Section>
  );
}

function ChatDemo() {
  const [text, setText] = useState("");
  const [speed, setSpeed] = useState<1 | 1.5 | 2>(1);
  const [progress, setProgress] = useState(0.35);
  const bars = waveformFor("demo-note");
  return (
    <Section id="chat" title="Chat" note="Message bar with hold-to-record (needs a touch screen), a voice note you can drag, and ticks on your own messages.">
      <MessageBubble mine={false} sender="Ayesha" time="2:10 pm" text="I am at the gate."><VoiceBubble mine={false} playing={false} progress={progress} positionSeconds={progress * 12} durationSeconds={12} speed={speed} bars={bars} onToggle={noop} onSeek={setProgress} onSpeed={() => setSpeed(speed === 1 ? 1.5 : speed === 1.5 ? 2 : 1)} /></MessageBubble>
      <MessageBubble mine time="2:11 pm" text="On my way." status="read" />
      <MessageBubble mine time="2:12 pm" text="Here now." status="sent" />
      <MessageBubble mine time="2:12 pm" text="Sending" status="sending" />
      <MessageBubble mine time="2:13 pm" text="Did not go" status="failed" onRetry={noop} />
      <ChatComposer value={text} onChangeText={setText} onSend={() => setText("")} onAttach={noop} recordingSeconds={0} onRecordStart={noop} onRecordSend={noop} onRecordCancel={noop} />
    </Section>
  );
}

function Demo({ mode }: { mode: Mode }) {
  return (
    <NpThemeProvider mode={mode}>
      <HapticsProvider adapter={expoHaptics({ impactAsync: async () => {}, notificationAsync: async () => {}, ImpactFeedbackStyle: { Light: 0 }, NotificationFeedbackType: { Success: 0, Warning: 1 } })}>
        <ToastProvider>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 32, alignItems: "flex-start" }}>
            <Buttons />
            <TypeScale />
            <Forms />
            <Choices />
            <Chips />
            <Loading />
            <Overlays />
            <Navigation />
            <PhoneFrame />
            <Commerce />
            <Orders />
            <Stats />
            <Feedback />
            <MapSection />
            <ChatDemo />
          </View>
        </ToastProvider>
      </HapticsProvider>
    </NpThemeProvider>
  );
}

function Root() {
  return <Demo mode={useSiteMode()} />;
}

const el = document.getElementById("native-root");
if (el) createRoot(el).render(<Root />);
