export type FaqCategory = "Ordering & checkout" | "Shipping & delivery" | "Products & compatibility" | "Account & demo";

export interface FaqItem {
  question: string;
  answer: string;
  category: FaqCategory;
}

export const FAQ_CATEGORIES: FaqCategory[] = [
  "Ordering & checkout",
  "Shipping & delivery",
  "Products & compatibility",
  "Account & demo",
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    category: "Ordering & checkout",
    question: "Is VoltEdge a real store?",
    answer:
      "No. VoltEdge is a fictional electrical supply brand built as an interactive portfolio demo. Products, prices, reviews, stock levels and policies are illustrative. No real orders are fulfilled, no payments are collected, and nothing is shipped.",
  },
  {
    category: "Ordering & checkout",
    question: "Do I need an account to place a demo order?",
    answer:
      "No. Guest checkout is available and only asks for contact and shipping details. Signing in pre-fills your saved profile and addresses, and keeps your orders together under My account. In this demo, orders placed with the same email as an account also appear in that account's history.",
  },
  {
    category: "Ordering & checkout",
    question: "Which promo codes exist and how do they combine?",
    answer:
      "Three demo codes are available and only one can be applied at a time. VOLT10 takes 10% off merchandise. POWER25 takes $25 off when merchandise totals $200 or more. FREESHIP makes standard shipping free. Discounts apply to merchandise before tax, and the $250 free-standard-shipping threshold is calculated after the discount is applied.",
  },
  {
    category: "Ordering & checkout",
    question: "What payment methods do you accept?",
    answer:
      "None — by design. Checkout is a demo and never asks for card numbers or bank details. Placing an order only saves the order to this browser's local storage and shows a simulated confirmation. No payment is taken.",
  },
  {
    category: "Ordering & checkout",
    question: "What happens if an item goes out of stock before I check out?",
    answer:
      "Checkout revalidates every line against current demo stock. If something changed, the order is not created and you are told exactly which item needs adjusting. You can update the quantity in the cart and try again.",
  },
  {
    category: "Shipping & delivery",
    question: "How much does shipping cost?",
    answer:
      "Standard Ground is $24.99 and arrives in an estimated 3–5 business days. It is free when your discounted merchandise total is $250 or more, or when the FREESHIP code is applied. Express is $49.99 with an estimated 1–2 business-day delivery. These are flat demo estimates, not real carrier rates.",
  },
  {
    category: "Shipping & delivery",
    question: "How is tax calculated?",
    answer:
      "A flat 8.25% demo tax estimate is applied to discounted merchandise only. Shipping is not taxed. Real tax rates depend on jurisdiction and are not calculated here.",
  },
  {
    category: "Shipping & delivery",
    question: "Do you ship internationally?",
    answer:
      "The demo checkout accepts addresses in six countries (United States, Canada, United Kingdom, Australia, Germany and United Arab Emirates), but shipping charges and delivery estimates are flat demo values and do not reflect real international rates. No physical shipment is ever sent.",
  },
  {
    category: "Shipping & delivery",
    question: "How do returns work?",
    answer:
      "The demo policy allows returns of unused, unopened items within 30 days of delivery by contacting support@voltedge.example. Because this is a fictional store, there is no real return address, refund process or warranty. See Shipping & returns for the full illustrative policy.",
  },
  {
    category: "Products & compatibility",
    question: "Are the product photos real VoltEdge products?",
    answer:
      "No. VoltEdge does not exist. Every photo is representative stock photography from Pexels, credited on the Image credits page. Specifications, dimensions and package contents are realistic demo copy and should not be used for real procurement.",
  },
  {
    category: "Products & compatibility",
    question: "Will a product work in my country?",
    answer:
      "Check the standards and region notes on each product page. The demo catalog intentionally mixes international formats — for example BS 1363 sockets, E26 bulbs and IEC-rated industrial gear — so always confirm voltage, plug type, frequency and local code requirements before ordering real equipment from any supplier.",
  },
  {
    category: "Products & compatibility",
    question: "Are the ratings and reviews real?",
    answer:
      "No. Ratings and reviews are seeded demo content written for the portfolio project and are labelled as demo reviews wherever they appear. Product structured data intentionally omits review and rating markup so search engines do not treat them as real customer feedback.",
  },
  {
    category: "Account & demo",
    question: "Where is my account and order data stored?",
    answer:
      "Only in this browser's localStorage under the key voltedge-demo-v1. Nothing is sent to a server. Clearing browser storage, using another browser or resetting the demo removes your changes. Demo authentication is local-only and is not real security.",
  },
  {
    category: "Account & demo",
    question: "How do I reset the demo?",
    answer:
      "Use the Reset demo data link in the footer (or on the admin overview). After you confirm, the original catalog, the 12 sample orders, the demo customer account and both demo sign-ins are restored, and any products, orders or addresses you added are removed.",
  },
  {
    category: "Account & demo",
    question: "I signed in as admin and edited a product. Why haven't the public pages changed for everyone?",
    answer:
      "Admin edits are saved only in your browser. Page metadata, structured data, sitemap.xml and robots.txt are rendered on the server from the original seed catalog, so they stay stable and indexable. Open the demo in another browser and you will see the untouched seed data.",
  },
  {
    category: "Account & demo",
    question: "How do I contact support?",
    answer:
      "Email support@voltedge.example. It is a fictional address created for the demo and is not monitored. You can also use the About page to learn more about how the project is put together.",
  },
];

export const FAQ_HOME_QUESTIONS = [
  "Is VoltEdge a real store?",
  "How much does shipping cost?",
  "Which promo codes exist and how do they combine?",
  "How do I reset the demo?",
];

export interface DemoPrinciple {
  title: string;
  description: string;
}

export const DEMO_PRINCIPLES: DemoPrinciple[] = [
  {
    title: "A complete storefront, not a mockup",
    description:
      "Browse, filter, compare specs, manage a cart, apply real promo logic, check out and track orders — all working end to end in the browser.",
  },
  {
    title: "Local-only data, clearly labelled",
    description:
      "Accounts, admin edits and orders live in this browser's localStorage. Every page says what is real (the code) and what isn't (the brand).",
  },
  {
    title: "Spec-first product content",
    description:
      "Each listing leads with the ratings, materials, dimensions and use cases a working electrician or buyer would actually look for.",
  },
  {
    title: "Stable, indexable, server-rendered pages",
    description:
      "Public catalog pages are server-rendered from the seed data with clean canonicals, structured data, sitemap and robots rules.",
  },
];
