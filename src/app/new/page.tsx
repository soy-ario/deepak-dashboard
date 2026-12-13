import { Band } from "@/components/Band";
import { NewVideoForm } from "@/components/NewVideoForm";

export default function NewVideo() {
  return (
    <>
      <Band back>
        <h1 className="mt-5 text-[26px] font-semibold tracking-[-0.02em]">New video</h1>
      </Band>
      <main className="mx-auto max-w-3xl px-5 pt-6 pb-16 sm:px-8">
        <NewVideoForm />
      </main>
    </>
  );
}
