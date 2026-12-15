import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "how-to-change-the-language-in-gofully",
  metaTitle: "How to Change the Language in GoFully (Interface and OCR)",
  metaDescription: "Change GoFully's interface language and choose the language it reads text in. English, German, Spanish, French and Brazilian Portuguese; OCR in six languages.",
  title: "How to Change the Language in GoFully (Interface Language and OCR Language)",
  eyebrow: "Settings",
  lede: "GoFully has two language settings: what the buttons say, and what language it expects when it reads text from an image.",
  crumb: "Change the language",
  readTime: "3 min read",
  published: "2026-12-15",
  answer: "Open GoFully's Settings. Interface language changes the popup and the settings page, and OCR language sets the language used to read text in images. The interface comes in English, German, Spanish, French and Brazilian Portuguese. OCR works in English, Spanish, French, German, Portuguese and Simplified Chinese.",
  image: { src: "/landing/redact-page-1.webp", alt: "The GoFully popup in a browser window, with a Settings icon in its header" },
  steps: [
    { title: "Open Settings", body: "Click the GoFully icon, then the settings (gear) icon." },
    { title: "Find Interface language", body: "In the language section, choose a language. It changes the popup and the settings page." },
    { title: "Set the OCR language", body: "In the capture section, choose OCR language. This is the language used to recognize text in images." },
    { title: "Try it", body: "Run Capture text on an image in that language and check the result." },
  ],
  sections: [
    {
      title: "Which language does what",
      cards: [
        { title: "Interface language", body: "Changes the words on the buttons and menus, for example in the popup and the settings page." },
        { title: "OCR language", body: "Tells the text reader what to expect. Choose the language of the text in the image, not the language of your interface." },
        { title: "Works offline", body: "OCR language files are bundled with the extension, so reading text does not need a connection." },
      ],
    },
    {
      title: "Tips",
      cards: [
        { title: "Mixed languages", body: "Choose the main language of the image. A mix can lower accuracy." },
        { title: "Clear, large text reads best", body: "Zoom in on small text before you capture it." },
      ],
    },
  ],
  faq: [
    ["How do I change GoFully's language?", "Open Settings and change Interface language."],
    ["Which languages does the interface support?", "English, German, Spanish, French and Brazilian Portuguese."],
    ["Which languages can GoFully read text in?", "English, Spanish, French, German, Portuguese and Simplified Chinese."],
    ["Why is the text I extracted wrong?", "Check that OCR language matches the text in the image, and capture it at a readable size."],
    ["Does OCR need the internet?", "No. The language files are bundled and run on your device."],
  ],
  next: [
    { label: "OCR in multiple languages", href: "/guides/how-to-extract-text-in-multiple-languages-ocr" },
    { label: "Extract unselectable text", href: "/guides/how-to-extract-unselectable-text" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
