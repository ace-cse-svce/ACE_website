import ratanTata from "@/assets/venturex/leaders/ratan-tata.jpg";
import apjAbdulKalam from "@/assets/venturex/leaders/apj-abdul-kalam.jpg";
import steveJobs from "@/assets/venturex/leaders/steve-jobs.jpg";
import reidHoffman from "@/assets/venturex/leaders/reid-hoffman.jpg";
import paulGraham from "@/assets/venturex/leaders/paul-graham.jpg";
import peterDrucker from "@/assets/venturex/leaders/peter-drucker.jpg";

// =============================================================
// VentureX – all event content lives here.
// Edit this file to change text, dates, leaders or contacts.
// =============================================================

export const EVENT = {
  name: "VentureX",
  // EDIT: set the real start time once fixed (IST). Drives the countdown.
  startsAt: new Date("2026-12-03T09:00:00+05:30"),
  endsAt: new Date("2026-12-03T12:00:00+05:30"), // used for "Add to calendar"
  dateLabel: "3 December 2026",
  timeLabel: "9 AM – 12 PM",
  venue: "AT-Hall & CSLAB 01",
  teamSize: 2,
  maxTeams: 25,
  organiser: "Association of Computer Engineers · Department of CSE",
  college: "Sri Venkateswara College of Engineering",
};

export const STATS = [
  {
    n: "2",
    title: "Members / Team",
    text: "Work as a pair to analyse, plan and pitch.",
  },
  {
    n: "25",
    title: "Teams Max",
    text: "Limited slots. Register early to get in.",
  },
  {
    n: "3",
    title: "Hours",
    text: "From surprise problem to final pitch in one morning.",
  },
  {
    n: "1",
    title: "Surprise Problem",
    text: "Revealed only when the event begins.",
  },
];

export const FLOW = [
  { title: "Check-in", text: "Teams report with their own laptops." },
  {
    title: "Problem Reveal",
    text: "A surprise business problem is announced.",
  },
  {
    title: "Build",
    text: "Analyse, strategise and create your pitch deck offline.",
  },
  { title: "Pitch", text: "Present to the judges within your time slot." },
  {
    title: "Q&A + Results",
    text: "Defend your idea and wait for the winners to be announced.",
  },
];

export const PITCH_POINTS = [
  {
    title: "Problem Identification",
    text: "What is the problem, and why does it matter?",
  },
  { title: "Target Audience", text: "Who experiences this problem?" },
  { title: "Proposed Solution", text: "What innovation are you introducing?" },
  {
    title: "Business Model",
    text: "How will it earn revenue or sustain itself?",
  },
  { title: "Market Potential", text: "Is there real demand for it?" },
  {
    title: "Scalability",
    text: "Can it grow into new markets, regions or industries?",
  },
  {
    title: "Competitive Advantage",
    text: "Why is it better than what already exists?",
  },
  { title: "Implementation", text: "How would you bring it to life?" },
  {
    title: "Financial Strategy",
    text: "What money, resources or partners would you need?",
  },
];

export const RULES: { text: string; ban?: boolean }[] = [
  { text: "Each team must have exactly 2 members." },
  {
    text: "Bring your own laptop with offline presentation software (PowerPoint, LibreOffice, Keynote).",
  },
  {
    text: "Using ChatGPT or any other AI tool means instant disqualification.",
    ban: true,
  },
  { text: "No internet access during the preparation phase.", ban: true },
  { text: "The problem statement is revealed only when the event starts." },
  {
    text: "Each team gets a fixed pitching time, followed by Q&A with the judges.",
  },
  { text: "The judges' decision is final." },
];

export const CRITERIA = [
  { label: "Problem Understanding", weight: 15 },
  { label: "Innovation & Creativity", weight: 20 },
  { label: "Feasibility", weight: 20 },
  { label: "Business / Product Strategy", weight: 15 },
  { label: "Scalability & Impact", weight: 15 },
  { label: "Pitching & Communication", weight: 15 },
];

export type Leader = {
  name: string;
  role: string;
  quote: string;
  /** Photo URL (R2 public URL or an imported asset). Leave empty to show initials. */
  photo?: string;
  /** CSS object-position for the photo, to keep the face in view (default "50% 0%" = centred, top-aligned). */
  focus?: string;
};

// Photos supplied by the club (src/assets/venturex/leaders). Remove `photo` to fall back to initials.
export const LEADERS: Leader[] = [
  {
    name: "Ratan Tata",
    role: "Former Chairman, Tata Group",
    quote:
      "I don't believe in taking right decisions. I take decisions and then make them right.",
    photo: ratanTata,
  },
  {
    name: "Dr. A.P.J. Abdul Kalam",
    role: "Former President of India",
    quote:
      "Dream, dream, dream. Dreams transform into thoughts and thoughts result in action.",
    photo: apjAbdulKalam,
  },
  {
    name: "Steve Jobs",
    role: "Co-founder, Apple",
    quote: "Stay hungry. Stay foolish.",
    photo: steveJobs,
  },
  {
    name: "Reid Hoffman",
    role: "Co-founder, LinkedIn",
    quote:
      "If you are not embarrassed by the first version of your product, you've launched too late.",
    photo: reidHoffman,
  },
  {
    name: "Paul Graham",
    role: "Co-founder, Y Combinator",
    quote: "Make something people want.",
    photo: paulGraham,
    focus: "78% 0%",
  },
  {
    name: "Peter Drucker",
    role: "Father of Modern Management",
    quote: "The best way to predict the future is to create it.",
    photo: peterDrucker,
  },
];

// Event coordinators shown in the closing section
export const POCS = [
  {
    name: "Sanjay Joshua",
    role: "Event Coordinator",
    phone: "+91 73057 64336",
  },
  { name: "Priyanka A", role: "Event Coordinator", phone: "+91 73057 03250" },
];

// Scrolling text strips under the hero
export const MARQUEE_TOP = [
  "Think",
  "Strategize",
  "Innovate",
  "Pitch",
  "No AI",
  "No Internet",
  "Just Your Ideas",
];
export const MARQUEE_BOTTOM = [
  "FinTech",
  "AgriTech",
  "HealthTech",
  "EdTech",
  "Logistics",
  "Sustainability",
  "Retail",
  "Mobility",
];

// EDIT: update once the prep and pitch durations are fixed
export const FAQS = [
  {
    q: "Who can participate?",
    a: "First-year students, in teams of exactly 2. Register your team using the form on this page.",
  },
  {
    q: "When do we get the problem statement?",
    a: "At the start of the event. Nobody sees it beforehand. It may be a common problem for everyone or a different one per team.",
  },
  {
    q: "Can we use the internet or AI tools?",
    a: "No. Using ChatGPT or any other AI tool, or going online during the preparation phase, means instant disqualification.",
  },
  {
    q: "What should we bring?",
    a: "Your own laptop with offline presentation software (PowerPoint, LibreOffice or Keynote) and a charger. Google Slides and Canva won't work without internet.",
  },
  {
    q: "How much time do we get?",
    a: "Preparation and pitching times will be announced before the event.",
  },
  {
    q: "How are teams judged?",
    a: "Problem understanding, innovation, feasibility, business strategy, scalability and pitching. The full weightage is listed in the Judging section.",
  },
];
