import { GuidePage, guideMetadata, type GuideData } from "@/components/guides/guide-template";

const g: GuideData = {
  slug: "how-to-screenshot-a-social-media-post-cleanly",
  metaTitle: "How to Screenshot a Social Media Post Cleanly (No Sidebars)",
  metaDescription: "Capture just one post, tweet or comment, cropped exactly to its edges with no sidebars or menus. Use Element capture in Chrome. Free. Tips on privacy and permission.",
  title: "How to Screenshot a Social Media Post Cleanly, Without Sidebars or Menus",
  eyebrow: "Capture tutorial",
  lede: "A normal screenshot grabs the menus, the sidebar and half a feed. Element capture grabs only the post.",
  crumb: "Screenshot a social media post",
  readTime: "3 min read",
  published: "2026-12-15",
  answer: "Open the post in Chrome, then in GoFully choose Element. Hover over the post and it is outlined; click it and GoFully crops the capture exactly to that element, with no sidebars or menus. Copy the image or save it. Cover names or details first if you will share it.",
  image: { src: "/landing/element-1.webp", alt: "The GoFully popup in Chrome with Element described as click any part, next to Full page, Visible area, Selected area, Scrolling area, Draw on page and Capture text" },
  steps: [
    { title: "Scroll to the post", body: "Open the post or the comment you want in Chrome." },
    { title: "Choose Element", body: "Click the GoFully icon and pick Element." },
    { title: "Hover and click the post", body: "GoFully outlines whatever is under your pointer. Move until the outline fits the post, then click." },
    { title: "Check the result", body: "The capture is cropped exactly to the element." },
    { title: "Hide what should not be shared", body: "In the editor, blur or black out names, handles or profile pictures that are not yours to share." },
    { title: "Copy or save", body: "Copy to paste into a message, or save a PNG." },
  ],
  sections: [
    {
      title: "Share responsibly",
      cards: [
        { title: "Posts belong to their authors", body: "Check the platform's rules and the author's expectations before you repost a screenshot publicly." },
        { title: "Do not misrepresent", body: "Keep the capture complete enough that it is not misleading, and do not edit what the post says." },
        { title: "Cover private details", body: "Names, locations and personal photos of other people are best hidden when you share outside the post's audience." },
      ],
    },
    {
      title: "If the outline picks the wrong thing",
      cards: [
        { title: "Move the pointer slightly", body: "Nested elements change the outline. Move over the post's edge or its container." },
        { title: "Fall back to Selected area", body: "Drag a box around the post if the page has no clean element." },
      ],
    },
  ],
  faq: [
    ["How do I screenshot just one post?", "Use GoFully's Element capture: hover the post until it is outlined, then click."],
    ["How do I remove the sidebar and menus from a screenshot?", "Capture only the element, so the surrounding page is left out."],
    ["Can I capture a single comment?", "Yes. Element capture works on a comment, a card, a table or a chat message."],
    ["Can I blur usernames before sharing?", "Yes. Open the capture in the editor and use Blur, Pixelate or Blackout."],
    ["Is it free?", "Yes, with no account and nothing uploaded."],
  ],
  next: [
    { label: "Capture a single element", href: "/guides/how-to-capture-a-single-element" },
    { label: "Blur sensitive info in screenshots", href: "/guides/how-to-blur-sensitive-info-in-screenshots" },
  ],
};

export const metadata = guideMetadata(g);
export default function Page() { return <GuidePage g={g} />; }
