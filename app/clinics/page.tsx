import Results from "@/components/results";
import { type Query } from "@/components/kit";

export default async function ClinicsPage({searchParams}:{searchParams:Query}) {
  const { state, pet, service } = await searchParams;
  return <Results state={state} pet={pet} service={service} />;
}
