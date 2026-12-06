import { setRequestLocale } from "next-intl/server";

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <div className="container-page py-20">
      <h1 className="text-4xl font-bold">Biss Tours</h1>
    </div>
  );
}
