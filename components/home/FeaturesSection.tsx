import Highlighter from "@/components/home/Highlighter";
import LinkedStudents from "@/components/home/features/LinkedStudents";
import LiveTogether from "@/components/home/features/LiveTogether";
import MaterialDemo from "@/components/home/features/MaterialDemo";
import PencilDemo from "@/components/home/features/PencilDemo";
import ToolsDemo from "@/components/home/features/ToolsDemo";
import { HIGHLIGHT_COLOURS } from "@/lib/colours";

const MINT =
    HIGHLIGHT_COLOURS.find(({ colour }) => colour === "Mint")?.code ??
    HIGHLIGHT_COLOURS[0].code;

const FeaturesSection = () => {
    return (
        <section className="w-full px-4 lg:px-[6dvw] flex justify-center">
            <div className="w-full max-w-332 flex flex-col gap-16">
                <div className="flex flex-col gap-6">
                    <p className="text-small font-poppins-bold text-foreground">
                        <Highlighter colour={MINT} className="px-2">
                            Made for tutoring
                        </Highlighter>
                    </p>
                    <h2 className="text-display leading-[1.05] max-w-[16ch]">
                        Built around how you teach.
                    </h2>
                    <p className="max-w-[40ch] text-body text-foreground-second">
                        Every part of the board is designed for a tutor and
                        their student.
                    </p>
                </div>
                <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                    <LiveTogether className="md:col-span-2 lg:col-span-3 lg:row-span-2" />
                    <ToolsDemo className="lg:col-span-2" />
                    <MaterialDemo className="lg:col-span-2" />
                    <PencilDemo className="lg:col-span-2" />
                    <LinkedStudents className="lg:col-span-3" />
                </ul>
            </div>
        </section>
    );
};

export default FeaturesSection;
