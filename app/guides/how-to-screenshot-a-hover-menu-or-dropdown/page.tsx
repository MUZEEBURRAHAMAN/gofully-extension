import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "how-to-screenshot-a-hover-menu-or-dropdown",
  metaTitle: "How to Screenshot a Hover Menu, Tooltip or Dropdown",
  metaDescription: "Capture a dropdown, hover menu or tooltip that disappears when you click away. Set a 3, 5 or 10 second delay in GoFully, open the menu, and it takes the shot for you.",
  title: "How to Screenshot a Hover Menu, Tooltip or Dropdown That Disappears",
  eyebrow: "Capture tutorial",
  lede: "Click the capture button and the menu closes. A delay gives you time to open it first, and the countdown stays out of the picture.",
  crumb: "Screenshot a hover menu or dropdown",
  readTime: "3 min read",
  published: "2026-12-15",
  answer: "In GoFully, set Delay to 3, 5 or 10 seconds, then choose Full page or Visible area. The popup closes and a countdown starts on the page. Open your menu or hover the tooltip before it ends. GoFully takes the picture when the countdown finishes, and the countdown is not in the image.",
  image: { src: "/landing/delay-3.webp", alt: "A countdown on the page while an Export menu is open" },
  steps: [
    { title: "Set a delay", body: "Open the GoFully popup and choose Delay: 3, 5 or 10 seconds." },
    { title: "Start the capture", body: "Choose Full page or Visible area. The popup closes so it does not get in the way." },
    { title: "Open the menu", body: "A countdown shows on the page. Open the dropdown, hover the tooltip or hold the state you want to capture." },
    { title: "Wait for the shot", body: "When the countdown ends GoFully captures the page with the menu open. Press Esc to cancel if you change your mind." },
    { title: "Copy, save or mark up", body: "Copy the image, save it, or open the editor to add an arrow or a note pointing at the menu." },
  ],
  sections: [
    {
      title: "Good to know",
      cards: [
        { title: "The countdown is left out", body: "The on-page countdown does not appear in the image." },
        { title: "Delay works with Full page and Visible area", body: "For one menu in a long page, the visible area is usually the better choice." },
        { title: "Right-click menus", body: "A browser's own context menu is drawn by the system, not the page, so a page capture cannot include it." },
        { title: "Still too fast?", body: "Choose 10 seconds to give yourself more time to set the page up." },
      ],
    },
  ],
  faq: [
    ["How do I screenshot a dropdown menu that closes when I click?", "Use a delayed capture in GoFully. Start it, open the menu while the countdown runs, and the picture is taken when it ends."],
    ["How do I capture a tooltip?", "Start a delayed capture, then hover the element until the countdown finishes."],
    ["How long can the delay be?", "3, 5 or 10 seconds."],
    ["Will the countdown appear in my screenshot?", "No. It is on the page for you but is left out of the image."],
    ["How do I cancel a delayed capture?", "Press Esc."],
    ["Can I capture a browser right-click menu?", "No. That menu belongs to the browser, not the page, so a page capture does not include it. Use your system's screenshot tool for that."],
  ],
  next: [
    { label: "Full page screenshot in Chrome", href: "/guides/how-to-take-full-page-screenshot-chrome" },
    { label: "Capture a single element", href: "/guides/how-to-capture-a-single-element" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
