import type { Metadata } from "next";
import Image from "next/image";
import Wordmark from "@/components/Wordmark";
import LoginForm from "./LoginForm";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh grid-rows-[auto_1fr] bg-white lg:grid-cols-[1.1fr_1fr] lg:grid-rows-1">
      <div className="relative h-44 lg:h-auto">
        <Image
          src="/login.webp"
          alt=""
          fill
          preload
          sizes="(min-width: 1024px) 55vw, 100vw"
          className="object-cover object-[50%_75%]"
        />
      </div>
      <div className="flex items-start justify-center px-6 py-10 lg:items-center">
        <div className="w-full max-w-sm">
          <Wordmark />
          <h1 className="mt-10 text-2xl font-semibold tracking-tight">
            Log in to the admin panel
          </h1>
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
