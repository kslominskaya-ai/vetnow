import Sos from "@/components/sos";
import { type Query } from "@/components/kit";

export default async function SosPage({ searchParams }: {searchParams:Query}) {
  const {state,pet} = await searchParams;
  return <Sos key={state} state={state} pet={pet} />;
}
