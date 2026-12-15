import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "how-to-save-and-share-beautify-presets",
  metaTitle: "How to Save and Share Beautify Presets With Your Team",
  metaDescription: "Save your screenshot style as a preset and share it as a .gofullypreset file so everyone's screenshots look the same. Import and export in GoFully. Free.",
  title: "How to Save and Share Beautify Presets So Every Screenshot Matches",
  eyebrow: "Beautify",
  lede: "Consistent screenshots make docs, posts and decks look professional. A shared preset gives your whole team the same look in one click.",
  crumb: "Save and share Beautify presets",
  readTime: "3 min read",
  published: "2026-12-15",
  answer: "In GoFully's Beautify, set up the look you want and click Save to store it as a preset. Use Export presets to write a .gofullypreset file, and send it to a teammate, who clicks Import to get the same presets. A custom background image stays on your device and does not travel in the file.",
  image: { src: "/landing/beautify-1.webp", alt: "A screenshot of a customer page placed on a plain background in the GoFully Beautify editor" },
  steps: [
    { title: "Set up the look", body: "In Beautify, choose the background, padding, corner radius, shadow, frame, border and watermark." },
    { title: "Save it", body: "Click Save and name the preset." },
    { title: "Apply it later", body: "Pick the preset on any new screenshot to give it the same look in one click." },
    { title: "Export presets", body: "Click Export presets. GoFully writes a .gofullypreset file." },
    { title: "Share the file", body: "Send it to your team by email or chat." },
    { title: "Import on the other side", body: "A teammate clicks Import and gets the same presets." },
  ],
  sections: [
    {
      title: "Good to know",
      cards: [
        { title: "Custom backgrounds stay local", body: "If a preset uses your own background image, the image stays on your device and does not travel inside the file. Teammates need the same image, or can choose a built-in background." },
        { title: "Name them clearly", body: "Use names like Docs, Blog post or Release notes so people choose the right one." },
        { title: "Everything runs on your device", body: "Presets are saved locally, and the file you share is one you send yourself." },
      ],
    },
  ],
  faq: [
    ["How do I share Beautify presets with my team?", "Click Export presets to write a .gofullypreset file and send it to your teammates. They click Import to add them."],
    ["Does the preset include my custom background image?", "No. A custom background image stays on your device and does not travel inside a preset."],
    ["What is a .gofullypreset file?", "A file GoFully writes when you export presets, which another GoFully can import."],
    ["Can I save several presets?", "Yes. Save as many looks as you need."],
    ["Is it free?", "Yes, with no account."],
  ],
  next: [
    { label: "Beautify screenshots", href: "/guides/how-to-beautify-screenshots" },
    { label: "Make a 3D mockup", href: "/guides/how-to-make-a-3d-mockup-from-a-screenshot" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
