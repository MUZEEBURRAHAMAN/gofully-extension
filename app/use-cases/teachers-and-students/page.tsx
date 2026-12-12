import { UseCasePage, useCaseMetadata } from "@/components/use-cases/use-case-page";
import { useCaseBySlug } from "@/components/use-cases/data";

const useCase = useCaseBySlug("teachers-and-students")!;
export const metadata = useCaseMetadata(useCase);

export default function Page() {
  return <UseCasePage useCase={useCase} />;
}
