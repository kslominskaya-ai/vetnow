import Sos from "@/components/sos";
import { type Query } from "@/components/kit";

export default async function SosPage({ searchParams }: { searchParams: Query }) {
  const { state, pet, clinic } = await searchParams;
  return <Sos key={`${state || ""}-${clinic || ""}`} state={state} pet={pet} clinic={clinic} />;
}
