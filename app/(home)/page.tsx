import type { Metadata } from "next";
import Hero from "@/components/home/Hero";

export const metadata: Metadata = {
    alternates: { canonical: "/" },
};

const page = () => {
    return (
        <div className="relative isolate h-full flex flex-col items-center gap-[16svh]">
            <Hero />
        </div>
    );
};

export default page;
