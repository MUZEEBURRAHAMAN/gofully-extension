import { UseCasePage, useCaseMetadata } from "@/components/use-cases/use-case-page";
import { useCaseBySlug } from "@/components/use-cases/data";

const useCase = useCaseBySlug("product-and-marketing")!;
export const metadata = useCaseMetadata(useCase);

export default function Page() {
  return <UseCasePage useCase={useCase} />;
}
