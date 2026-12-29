import Image from "next/image";

export default function Wordmark() {
  return (
    <div className="flex items-center gap-3">
      <Image src="/logo.png" alt="" width={36} height={36} className="rounded-lg" />
      <span className="font-serif text-lg font-bold tracking-wide whitespace-nowrap">
        <span className="text-crimson">K</span>AWAII MART
      </span>
    </div>
  );
}
