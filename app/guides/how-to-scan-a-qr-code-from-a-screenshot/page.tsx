import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "how-to-scan-a-qr-code-from-a-screenshot",
  metaTitle: "How to Scan a QR Code From a Screenshot or Image",
  metaDescription: "Read a QR code or barcode from a screenshot or any image on your computer, with no phone. GoFully finds codes in a capture on your device and lists the links. Free.",
  title: "How to Scan a QR Code From a Screenshot or Image (No Phone Needed)",
  eyebrow: "Text and codes",
  lede: "A QR code on your computer screen is awkward to scan with a phone. Capture it instead and let the browser read it.",
  crumb: "Scan a QR code from a screenshot",
  readTime: "3 min read",
  published: "2026-12-15",
  answer: "Capture the page or area that holds the code with GoFully. QR codes and barcodes in a capture are read on your device and listed on its card. In the editor, click Find codes to list every code in the image. Only http and https links get an Open button.",
  image: { src: "/landing/text-3.webp", alt: "Text being read from part of a page, on the device" },
  steps: [
    { title: "Capture the code", body: "Use Selected area, Visible area or Full page in GoFully to capture the part of the page with the QR code." },
    { title: "Read the card", body: "After the capture, the codes GoFully found are listed on its card, with the text or link each one holds." },
    { title: "Or use Find codes in the editor", body: "Open the capture in the editor and click Find codes in the top bar. It lists every code in the image, including in long full-page captures and images you opened from your device." },
    { title: "Copy or open it", body: "Copy the text. For a link, check the address first, then use Open. Only http and https links get an Open button." },
  ],
  sections: [
    {
      title: "Stay safe with codes you did not make",
      cards: [
        { title: "Read the address before you open it", body: "A QR code can hide any link. Look at the full address in the list and open it only if you recognise and trust it." },
        { title: "Never enter a password or payment details from a code you did not expect", body: "If a code asks you to sign in or pay and you were not expecting it, go to the company's own site instead." },
        { title: "Reading happens on your device", body: "The image is not sent anywhere to be decoded." },
      ],
    },
  ],
  faq: [
    ["How do I scan a QR code on my computer screen?", "Capture it with GoFully and read it from the capture card, or open the capture in the editor and click Find codes."],
    ["Can I read a barcode too?", "Yes. GoFully reads QR codes and barcodes."],
    ["Can I scan a QR code from a saved image?", "Open the image in the GoFully editor and click Find codes to list the codes in it."],
    ["Does it work on very long pages?", "Yes. Find codes handles long full-page captures."],
    ["Is the image uploaded to decode it?", "No. Codes are read on your device."],
    ["Why is there no Open button on a code?", "GoFully only offers Open for http and https links. Other kinds of code can be copied, but are not opened for you."],
  ],
  next: [
    { label: "Extract text from images", href: "/guides/how-to-extract-unselectable-text" },
    { label: "Capture just one area or element", href: "/guides/how-to-capture-a-single-element" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
