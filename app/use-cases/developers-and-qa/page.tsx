import { UseCasePage, useCaseMetadata } from "@/components/use-cases/use-case-page";
import { useCaseBySlug } from "@/components/use-cases/data";

const useCase = useCaseBySlug("developers-and-qa")!;
export const metadata = useCaseMetadata(useCase);

export default function Page() {
  return <UseCasePage useCase={useCase} />;
}
