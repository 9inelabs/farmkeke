// W-60 Sell on Farmkeke. There is no farmer website: farmers apply in the app.
import {
  Banknote,
  Camera,
  Check,
  CircleHelp,
  ClipboardCheck,
  Clock,
  MapPin,
  MessageCircle,
  Package,
  ShieldCheck,
  Smartphone,
  Sprout,
  Tag,
  TrendingUp,
  Truck,
  User,
  Users,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { StoreButtons } from "@/components/brand/StoreButtons";
import { Eyebrow, OkDot, S, Tile, cap, h3b, lead, leadSize, num, para, surface } from "@/components/site/ui";
import { FadeUp } from "@/lib/motion";
import { routes } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Sell on Farmkeke",
  description:
    "Sell your harvest straight to homes. Set your own prices, get orders from households near you, and apply in the Farmkeke app.",
};

const WHY: Array<[LucideIcon, string, string]> = [
  [Users, "More buyers", "Reach households across your city, not just the people who visit your market stall."],
  [Tag, "Your prices", "You decide what to charge for every item and pack size. Change prices any time."],
  [ShieldCheck, "Paid for every confirmed order", "Buyers pay once you accept. Farmkeke holds your share and pays it to your bank once the buyer confirms they got it."],
  [Truck, "Delivery handled", "Our riders collect from your farm and deliver to the customer. Pickup buyers collect from you with a code."],
];

const FLOW: Array<[string, string]> = [
  ["Receive an order", "You get an alert in the app, by push notification and by email."],
  ["Accept within 24 hours", "Accepting is your only step. The buyer then gets the bill. If you don't accept in time, the order is cancelled."],
  ["Get paid", "Once the buyer confirms the order arrived well, Farmkeke pays your share to your bank, minus Farmkeke's commission."],
  ["We handle the rest", "A Farmkeke rider collects it from your farm and delivers it, or a pickup buyer collects it from you with a code."],
];

const NEEDS: Array<[LucideIcon, string, string]> = [
  [Smartphone, "Your mobile number", "We text it a code to confirm it's yours. You sign in with it and a 4-digit PIN"],
  [User, "Your name and NIN", "Your full name, your farm's name and your 11-digit National Identification Number"],
  [MapPin, "Where your farm is", "State, LGA and the address or nearest landmark"],
  [Camera, "Farm photos", "At least three clear photos of your crops, land or animals"],
  [Banknote, "Your bank account", "In your name. Your money is paid into it"],
];

const APPLY: Array<[string, string]> = [
  ["Download the app", "Open Sell on Farmkeke from the Account tab."],
  ["Confirm your number", "We text a code to your mobile number, then you choose a 4-digit PIN."],
  ["Tell us about your farm", "Your name, NIN, where your farm is, at least three farm photos and your bank account."],
  ["Start selling", "Once approved, farmer mode unlocks and you can list produce."],
];

const QUESTIONS: Array<[string, string]> = [
  [
    "How long does approval take?",
    "Most applications are reviewed within 2 working days. We may call you or visit your farm before approving.",
  ],
  [
    "Can I sell if I farm on a small plot?",
    "Yes. Farmkeke is for farmers of all sizes, as long as you grow what you sell and pass our checks.",
  ],
  [
    "When do I get paid?",
    "Buyers pay after you accept, and Farmkeke holds your share. Once the buyer confirms the order arrived in good condition (or scans their code at your farm), our team pays your confirmed orders to your registered bank account in one transfer. Paystack's small transfer fee comes off it. Your app shows what you're expecting.",
  ],
  [
    "What if a buyer reports a problem?",
    "You'll get an alert and have 12 hours to reply with your side. Farmkeke then decides the outcome, usually within a day. If the buyer is refunded, Farmkeke pays it and your part comes off your next orders.",
  ],
  ["Can I manage my farm on the website?", "Not yet. Farmers apply, list produce and manage orders in the Farmkeke app."],
];

export default function SellPage() {
  return (
    <>
      <section className="wrap-site pt-7 m:pt-4">
        <FadeUp>
          <div
            className={`${S.panel} on-dark grid grid-cols-[minmax(0,7fr)_minmax(0,5fr)] items-center gap-12 bg-forest m:grid-cols-1`}
          >
            <div className="flex flex-col gap-5 m:gap-3.5">
              <Eyebrow icon={Sprout} dark className="self-start">
                For farmers
              </Eyebrow>
              <h1 className={`${S.h1} text-white`}>Sell your harvest straight to homes</h1>
              <p className={`${leadSize} text-on-forest`}>
                Set your own prices, get orders from households near you, and get paid to your bank once the buyer
                confirms their order.
              </p>
              <ul className="m-0 flex list-none flex-col gap-3 p-0 m:gap-2.5">
                {[
                  "No listing fees. You only pay when you sell",
                  "Buyer's money is secured before you deliver",
                  "Farmkeke riders collect from your farm",
                ].map((t) => (
                  <li key={t} className="flex items-center gap-3 text-[15px] text-white m:gap-2.5 m:text-sm m:leading-5">
                    <OkDot size={20} />
                    {t}
                  </li>
                ))}
              </ul>
              <div className="mt-2 flex flex-wrap gap-3 m:mt-1 m:flex-col m:gap-2.5">
                <Link href={routes.getTheApp} className="btn lime h-12 px-[22px] text-[15px] m:h-11 m:text-sm">
                  <Smartphone aria-hidden size={18} strokeWidth={2} />
                  Download the app to apply
                </Link>
                <Link
                  href="#requirements"
                  className="btn h-12 bg-white/10 px-[22px] text-[15px] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.2)] hover:bg-white/15 hover:text-white m:h-11 m:text-sm"
                >
                  <ClipboardCheck aria-hidden size={18} strokeWidth={2} />
                  See what you need
                </Link>
              </div>
            </div>
            <figure className="m-0 rounded-[22px] bg-surface p-6 shadow-[inset_0_0_0_1px_var(--color-line)] m:hidden">
              <div className="flex items-center justify-between">
                <div>
                  <div className={cap}>New order</div>
                  <div className="mt-0.5 font-display text-lg font-bold">FK-10234</div>
                </div>
                <span className="badge b-pend">
                  <Clock aria-hidden size={13} strokeWidth={2} />
                  Accept within 24h
                </span>
              </div>
              <div className="mt-4 rounded-[14px] bg-[#F7F8F4] px-3.5 py-1.5">
                {[
                  ["Fresh tomatoes × 2", "₦9,000"],
                  ["Scotch bonnet pepper × 1", "₦2,500"],
                ].map(([k, v], i) => (
                  <div
                    key={k}
                    className={`flex justify-between gap-3 py-3 text-sm ${i ? "shadow-[inset_0_1px_0_var(--color-line-soft)]" : ""}`}
                  >
                    <span>{k}</span>
                    <span className="font-semibold">{v}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3.5 flex items-center gap-2.5 rounded-xl bg-held-bg px-3.5 py-3 text-[13px] font-medium text-forest">
                <ShieldCheck aria-hidden size={16} strokeWidth={2} />
                ₦11,500 paid. Your share is held until the buyer confirms
              </div>
              <div aria-hidden className="mt-4 grid grid-cols-2 gap-2.5">
                <span className="btn sm ghost">
                  <X size={16} strokeWidth={2} />
                  Decline
                </span>
                <span className="btn sm lime">
                  <Check size={16} strokeWidth={2} />
                  Accept order
                </span>
              </div>
              <figcaption className={`${cap} mt-3 text-center`}>What a new order looks like in farmer mode</figcaption>
            </figure>
          </div>
        </FadeUp>
      </section>

      <section className={S.sec}>
        <FadeUp className="wrap-site">
          <div className={S.sechead}>
            <Eyebrow icon={TrendingUp}>Why sell on Farmkeke</Eyebrow>
            <h2 className={S.h2}>Grow your sales without the middlemen</h2>
            <p className={lead}>Farmkeke handles payments, delivery and customer support, so you can focus on growing.</p>
          </div>
          <div className="grid grid-cols-4 gap-5 min-[761px]:max-[1000px]:grid-cols-2 m:grid-cols-1 m:gap-2.5">
            {WHY.map(([Icon, title, body]) => (
              <div
                key={title}
                className={`${S.card} flex flex-col gap-3.5 p-7 m:grid m:grid-cols-[auto_minmax(0,1fr)] m:gap-x-3.5 m:gap-y-1 m:p-4`}
              >
                <Tile icon={Icon} className="m:row-span-2" />
                <h3 className={S.h3}>{title}</h3>
                <p className={para}>{body}</p>
              </div>
            ))}
          </div>
        </FadeUp>
      </section>

      <section className={S.sec}>
        <FadeUp className="wrap-site grid grid-cols-2 items-start gap-8 m:grid-cols-1 m:gap-3">
          <div className={`${S.card} p-10 m:p-4`}>
            <Eyebrow icon={Package}>How selling works</Eyebrow>
            <h2 className="mt-4 font-display text-[28px] leading-9 font-bold tracking-[-0.02em] m:mt-3 m:text-xl m:leading-[27px]">
              From new order to money in your bank
            </h2>
            <ol className="m-0 mt-7 list-none p-0 m:mt-4">
              {FLOW.map(([title, body], i) => (
                <li key={title} className="relative flex gap-[18px] pb-[26px] m:gap-3 m:pb-4 m:last:pb-0">
                  {i < FLOW.length - 1 ? (
                    <span aria-hidden className="absolute top-11 -bottom-1.5 left-[19px] w-0.5 bg-[#DDE3D5] m:top-9 m:-bottom-0.5 m:left-[15px]" />
                  ) : null}
                  <span className={`${num} ${i === FLOW.length - 1 ? "!bg-lime !text-ink" : ""}`}>{i + 1}</span>
                  <div className="pt-1.5 m:pt-1">
                    <div className="text-base font-semibold m:text-[15px] m:leading-5">{title}</div>
                    <p className="m-0 mt-1 text-sm leading-6 text-muted m:mt-0.5 m:text-[13px] m:leading-5">{body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="flex flex-col gap-6 m:gap-3">
            <div id="requirements" className={`${S.card} scroll-mt-6 p-8 m:p-4`}>
              <h3 className={S.h3}>What you&apos;ll need to apply</h3>
              <p className="m-0 mt-1.5 text-sm leading-6 text-muted m:mt-1 m:text-[13px] m:leading-5">
                Take clear photos with your phone. Our team checks every application.
              </p>
              <ul className="m-0 mt-2 list-none p-0">
                {NEEDS.map(([Icon, title, body], i) => (
                  <li
                    key={title}
                    className={`flex items-start gap-3.5 py-4 m:gap-3 m:py-3 ${i ? "shadow-[inset_0_1px_0_var(--color-line-soft)]" : ""}`}
                  >
                    <Tile icon={Icon} size={40} iconSize={20} />
                    <div>
                      <div className="text-[15px] font-semibold m:text-sm m:leading-5">{title}</div>
                      <div className="mt-0.5 text-sm leading-6 text-muted m:text-[13px] m:leading-[19px]">{body}</div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <div className={`${S.card} flex items-start gap-4 p-7 m:gap-3 m:p-4`}>
              <Tile icon={Wallet} />
              <div>
                <h3 className={`${h3b} text-[17px] leading-[25px] m:text-[15px] m:leading-[21px]`}>Simple, fair pricing</h3>
                <p className="m-0 mt-1.5 text-sm leading-6 text-muted m:mt-1 m:text-[13px] m:leading-5">
                  Joining and listing are free. Farmkeke takes a small commission only on completed sales. You&apos;ll see
                  the exact rate before you submit your application.
                </p>
              </div>
            </div>
          </div>
        </FadeUp>
      </section>

      <section id="apply" className={`${S.sec} scroll-mt-0`}>
        <FadeUp className="wrap-site">
          <div className={`${surface} ${S.panel}`}>
            <div className={`${S.sechead} !mb-9 m:!mb-5`}>
              <Eyebrow icon={Smartphone}>How to apply</Eyebrow>
              <h2 className={S.h2}>Apply in the Farmkeke app</h2>
              <p className={lead}>
                It takes about 10 minutes. We&apos;ll review your application and let you know in the app and by email.
              </p>
            </div>
            <ol className="m-0 grid list-none grid-cols-4 gap-5 p-0 text-center min-[761px]:max-[1000px]:grid-cols-2 m:grid-cols-1 m:gap-3.5 m:text-left">
              {APPLY.map(([title, body], i) => (
                <li
                  key={title}
                  className="flex flex-col items-center gap-3 m:grid m:grid-cols-[auto_minmax(0,1fr)] m:items-start m:gap-x-3 m:gap-y-0.5"
                >
                  <span className={`${num} m:row-span-2 ${i === 3 ? "!bg-lime !text-ink" : ""}`}>{i + 1}</span>
                  <div className="text-base font-semibold m:mt-1 m:text-[15px] m:leading-5">{title}</div>
                  <p className="m-0 text-sm leading-6 text-muted m:text-[13px] m:leading-5">{body}</p>
                </li>
              ))}
            </ol>
            <StoreButtons className="mt-10 justify-center m:mt-5" />
          </div>
        </FadeUp>
      </section>

      <section className={S.sec}>
        <FadeUp className="wrap-site grid grid-cols-[minmax(0,4fr)_minmax(0,8fr)] gap-14 m:grid-cols-1 m:gap-5">
          <div className="flex flex-col items-start gap-3.5 m:gap-2.5">
            <Eyebrow icon={CircleHelp}>Farmer questions</Eyebrow>
            <h2 className={S.h2}>Before you apply</h2>
            <p className={para}>Still unsure? Talk to our farmer support team.</p>
            <Link href={routes.contact} className="btn ghost mt-1.5 h-12 px-[22px] text-[15px] m:mt-0.5 m:h-11 m:text-sm">
              <MessageCircle aria-hidden size={18} strokeWidth={2} />
              Contact farmer support
            </Link>
          </div>
          <div className={`${S.card} px-8 py-1 m:px-4`}>
            {QUESTIONS.map(([q, a], i) => (
              <div key={q} className={`py-[22px] m:py-3.5 ${i < QUESTIONS.length - 1 ? "shadow-[inset_0_-1px_0_var(--color-line-soft)]" : ""}`}>
                <h3 className={`${h3b} text-base leading-[25px] m:text-[15px] m:leading-[21px]`}>{q}</h3>
                <p className={`${para} mt-1.5 m:mt-1 m:text-[13px] m:leading-5`}>{a}</p>
              </div>
            ))}
          </div>
        </FadeUp>
      </section>
    </>
  );
}
