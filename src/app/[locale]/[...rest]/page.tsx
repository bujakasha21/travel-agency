import { notFound } from "next/navigation";

// Svaka nepoznata adresa unutar jezika ide na lokalizovanu 404 stranicu.
export default function CatchAll() {
  notFound();
}
