// STiX owner journey map (v1, founder only), as text.
// Source of truth: the FigJam board "STiX x Toast — Restaurant Owner POS & Payments
// Journey Map", section "v1 Founder only (Nov 20, 2026)". Rendered with blueprint.njk.
const journey = {
  lanes: ["Owner goal", "What I did", "Touchpoints", "Feeling", "Pain points", "What worked", "Opportunities", "Evidence"],
  stages: [
    { name: "1. Pick a POS (spring 2022)", cells: [
      "Find a system my staff can learn fast and that holds up on a busy night.",
      "Compared options against Aloha, which I used at Blake Street Tavern before it switched to Toast. Booked a Toast demo: about an hour on Zoom, then a written proposal. Accepted it.",
      "Toast sales team. Zoom demo. Proposal.",
      "Confident (4/5)",
      "Product: In Aloha, items were hard to find. New hires got slowed down and frustrated during rushes.",
      "I already knew and liked Toast's UI from Blake Street. Demo to proposal was simple.",
      "Let owners try the POS with their own menu and their own staff before they sign.",
      "Stated by Aaron. Contract terms: no longer available.",
    ] },
    { name: "2. Set up (before opening, September 2022)", cells: [
      "Open with every station, printer and delivery app working.",
      "Toast shipped 6 handhelds, 3 terminals, 2 cash drawers, 2 bar printers and 1 kitchen printer. We set it up ourselves and turned down the paid pro install. Toast helped build our first inventory. Connected DoorDash, Uber Eats, Grubhub. Set up gift cards and payroll.",
      "Toast hardware and onboarding help. DoorDash, Uber Eats, Grubhub. Card processing bundled in.",
      "Busy (3/5)",
      "Process: Self-setup wasn't hard, but it took a long time.",
      "Not overly complicated. Toast helped with the first inventory. One system for orders, payments, payroll and gift cards.",
      "Self-install owners skip what a pro would set up. Build outage readiness (hardwired hub, backup internet) into the self-setup checklist.",
      "Stated by Aaron. Offline setup never came up during the demo or setup.",
    ] },
    { name: "3. Train staff (ongoing)", cells: [
      "New hires can take orders without asking for help.",
      "Trained servers and bartenders on the handhelds and terminals.",
      "Toast POS screens and search.",
      "Relieved (4/5)",
      "None stated.",
      "The UI is easy to learn. Search makes uncommon items easy to find, which was a big problem in Aloha.",
      "Keep search front and center. Show managers which items staff search for most so the menu layout can be fixed.",
      "Stated by Aaron.",
    ] },
    { name: "4. Run service (every shift, game nights)", cells: [
      "Fast, accurate orders and payments at the tables and the bar.",
      "Open tabs on handhelds and terminals. Orders print at the bar and kitchen. Guest gets a bill: subtotal, then tax and tip, then pays by card. House rule: stay open up to two hours after any Avalanche game.",
      "Handhelds, terminals, bar and kitchen printers, card readers, guests.",
      "In control (4/5)",
      "Process: On game nights, 100+ tabs were open at once, and they all needed to close at about the same time when the game ended.",
      "The management dashboard was easy to use.",
      "A game-night mode: see every open tab at a glance, nudge guests to close out before the final whistle, let them pay from their phone.",
      "Stated by Aaron.",
    ] },
    { name: "5. Bring guests back (ongoing)", cells: [
      "Get guests to come back for the next game.",
      "Ran two text campaigns. Toast: guests joined our rewards program at checkout. Website: guests entered their info and opted in to marketing texts through EZ Texting.",
      "Toast checkout and rewards. Our website. EZ Texting.",
      "Neutral (3/5)",
      "None stated. Two lists, two jobs: website texts for marketing, Toast for rewards points.",
      "Each list had one job, so it was easy to tell which one brought people in.",
      "Keep each list's job clear, but let both feed one guest record so a promo can be tied to what guests spend.",
      "Stated by Aaron. EZ Texting ran the website signup.",
    ] },
    { name: "6. Close out (end of every day)", cells: [
      "Drawers balance, tips are right, staff get paid out.",
      "Close time moved with the Avalanche schedule. Close checks, count 2 cash drawers, run tip-outs, finish shift review. Tabs left open with a card on file: charge the tab plus an automatic 20% gratuity.",
      "Toast terminals, cards on file, end-of-day reports.",
      "Neutral (3/5)",
      "Financial: A few tabs a week (out of about 1,000) were left open with no card on file. The house ate the cost.",
      "A card on file meant an abandoned tab still got paid.",
      "Hold a card to open any tab so walkouts don't cost the house.",
      "Stated by Aaron.",
    ] },
    { name: "7. Get paid (daily deposits)", cells: [
      "Know how much money is landing in the bank, and when.",
      "Toast took card fees out before sending revenue. Monthly Toast fees came out of payouts too.",
      "Toast deposits and statements. Business bank account.",
      "Stressed (2/5)",
      "Financial: Fees and other deductions came out of the same money needed for payroll and bills. That left us short when we needed the cash most.",
      "None stated.",
      "Show a payout breakdown before each deposit: card sales, fees, loan holdback, other deductions, net. Warn before any deduction that is not routine.",
      "Stated by Aaron. Statements no longer available.",
    ] },
    { name: "8. Payroll and taxes (each pay period, month, year)", cells: [
      "Pay staff right and stay square with the state and the IRS.",
      "Ran payroll in Toast and printed paper checks. Reported tips. Filed sales tax. Handled 1099-K.",
      "Toast Payroll. Colorado Dept. of Revenue. IRS.",
      "Neutral (3/5)",
      "Financial: Payroll fees were our first eye-opening cost.",
      "When payroll went in on time, paychecks went out on time every time (outside bank holidays), and we could print checks right away.",
      "Show the full cost of payroll and every add-on up front, before the owner signs.",
      "Stated by Aaron.",
    ] },
    { name: "9. St. Patrick's Day outage (March 17, 2023)", cells: [
      "Get through the busiest day of the year.",
      "Comcast did line maintenance and the internet went down. Toast devices went offline. Staff could not pull up a table's tab at the bar. Some tickets got lost.",
      "Comcast. Toast offline mode. Every device in the building.",
      "Panicked (1/5), the lowest point on the map",
      "Product: Offline devices could not see each other's orders. About $5,000 in lost revenue (Aaron's estimate).",
      "Each device kept taking orders and cards while offline.",
      "Set up local sync and backup internet at install. Show which device holds each check. Give a lost-ticket report after reconnecting. Warn about planned ISP maintenance.",
      "Stated by Aaron. Toast docs: offline devices cannot share orders unless offline mode with local sync is set up. Available to STiX in 2023? Needs checking.",
    ] },
    { name: "10. Borrow money (June 2023)", cells: [
      "Get cash for the business without a bank loan process.",
      "Applied for a Toast Capital loan right in the Toast dashboard. Money landed within a few days. Toast repays it by holding back a fixed % of daily card sales, including tax and tips.",
      "Toast Capital offer in the dashboard. Daily holdback on deposits.",
      "Relieved (4/5)",
      "Financial: The holdback shrinks every deposit, on top of card and monthly fees. On longer loans, Toast can also pull a missed minimum straight from the bank account.",
      "Very easy. Apply in the dashboard, money in a few days.",
      "Before accepting, show what daily deposits look like on a slow week with the holdback in place.",
      "Stated by Aaron. Repayment rules checked in Toast support docs.",
    ] },
    { name: "11. Look at SpotOn (October 2023 onward)", cells: [
      "Stop eating card fees out of our margin.",
      "Started looking at SpotOn in Oct 2023. It let us add the card fee to the guest's bill and came with a signing bonus. Their official offer came as we were getting close to closing, so we never switched.",
      "SpotOn sales. Signing bonus offer.",
      "Tempted (3/5)",
      "Financial: Every card payment cost us the fee. The better deal came too late to help.",
      "SpotOn's pitch was clear: pass card fees to guests, plus a bonus to switch.",
      "Built-in surcharge setup that follows Colorado rules: up to 2% or the actual fee, credit cards only, signs posted, line item on the receipt.",
      "Stated by Aaron. Colorado surcharge rules checked (allowed since 2022). Whether Toast offered surcharging then: needs checking.",
    ] },
    { name: "12. Close the business (March 2024)", cells: [
      "Wind down cleanly.",
      "Closed the business without going through any wind-down with Toast.",
      "Toast billing and support.",
      "Drained (2/5)",
      "Financial and support: No clear path to wind down, and I lost direct access to my own statements and records.",
      "None stated.",
      "A wind-down path for closing businesses: show what's owed, offer a payoff or return plan, and export all records before the account closes.",
      "Stated by Aaron.",
    ] },
  ],
};

// Feeling scores for the curve, read from the "Feeling" lane, e.g. "Confident (4/5)".
const short = ["Pick a POS", "Set up", "Train staff", "Run service", "Bring guests back", "Close out",
  "Get paid", "Payroll and taxes", "St. Patrick's Day outage", "Borrow money", "Look at SpotOn", "Close the business"];
journey.curve = journey.stages.map((s, i) => {
  const m = s.cells[3].match(/^(.*?)\s*\((\d)\/5\)/);
  return { stage: short[i], feeling: m[1], score: Number(m[2]) };
});

const lowest = Math.min(...journey.curve.map((c) => c.score));
journey.curve.forEach((c) => { c.low = c.score === lowest; });

export default journey;
