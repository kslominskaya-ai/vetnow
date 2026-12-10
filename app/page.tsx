import Home from "@/components/home";
import { Loading, Message, type Query } from "@/components/kit";

export default async function Index({ searchParams }: {searchParams:Query}) {
  const {state,pet} = await searchParams;
  if (state === "loading") return <main className="mx-auto max-w-wide"><Loading home /></main>;
  if (state === "error") return <main className="flex min-h-dvh"><Message title="Не удалось загрузить главную" text="Проверьте подключение к интернету и попробуйте снова." href="/" action="Попробовать снова" /></main>;
  return <Home empty={state === "empty"} barsik={pet === "barsik"} />;
}
