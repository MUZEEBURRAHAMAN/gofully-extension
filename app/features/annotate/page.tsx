import { FeaturePage, featureMetadata } from "@/components/features/feature-page";
import { featureBySlug } from "@/components/features/data";

const feature = featureBySlug("annotate")!;
export const metadata = featureMetadata(feature);

export default function Page() {
  return <FeaturePage feature={feature} />;
}
