import Highlighter from "@/components/home/Highlighter";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { HIGHLIGHT_COLOURS } from "@/lib/colours";

const PEACH =
    HIGHLIGHT_COLOURS.find(({ colour }) => colour === "Peach")?.code ??
    HIGHLIGHT_COLOURS[0].code;

const QUESTIONS = [
    {
        question: "Do my students need to pay?",
        answer: "No. Students use Chalkie Chalkie for free with their own account. Only the tutor needs a plan.",
    },
    {
        question: "How do I start a lesson with a student?",
        answer: "Link with your student once using a short invite code, then schedule a lesson with them. It appears on both of your dashboards, and when it’s time to start you open the board and your student joins. There’s nothing to send.",
    },
    {
        question: "Can I use my own worksheets and past papers?",
        answer: "Yes. Paste in images or insert a PDF and it lands on the board, ready for you both to write over in real time.",
    },
    {
        question: "What happens to the board after the lesson?",
        answer: "It stays open so you and your student can look back over the work. Depending on your plan, a workspace stays available for 14, 30 or 90 days after the lesson.",
    },
    {
        question: "Who can see my workspace?",
        answer: "Only you and the students you invited to that lesson. Students have to be linked to you before they can be invited, and removing a link takes them out of your upcoming lessons straight away.",
    },
];

const FAQSection = () => {
    return (
        <section className="w-full px-4 lg:px-[6dvw] flex justify-center">
            <div className="w-full max-w-332 grid grid-cols-1 lg:grid-cols-[5fr_7fr] gap-16 lg:gap-32 items-start">
                <div className="flex flex-col gap-6">
                    <p className="text-small font-poppins-bold text-foreground">
                        <Highlighter colour={PEACH} className="px-2">
                            FAQ
                        </Highlighter>
                    </p>
                    <h2 className="text-display leading-[1.05] max-w-[14ch]">
                        Questions, answered.
                    </h2>
                    <p className="max-w-[42ch] text-body text-foreground-second">
                        The things tutors ask us most. If your question isn’t
                        here, send us a message and we’ll get back to you.
                    </p>
                    <div className="flex flex-wrap gap-4 pt-2">
                        <Button size="sm">Contact us</Button>
                        <Button size="sm" variant="secondary">
                            More FAQs
                        </Button>
                    </div>
                </div>
                <Accordion
                    type="single"
                    collapsible
                    defaultValue={QUESTIONS[0].question}
                    className="border-t border-border"
                >
                    {QUESTIONS.map(({ question, answer }, i) => {
                        const colour =
                            HIGHLIGHT_COLOURS[i % HIGHLIGHT_COLOURS.length]
                                .code;
                        return (
                            <AccordionItem
                                key={question}
                                value={question}
                                style={
                                    {
                                        "--faq-colour": colour,
                                    } as React.CSSProperties
                                }
                                className="group/faq relative transition-colors data-open:border-(--faq-colour)/60"
                            >
                                <span
                                    aria-hidden
                                    className="absolute left-0 top-5 bottom-5 w-0.5 radius-tag bg-(--faq-colour) origin-top scale-y-0 transition-transform duration-300 group-data-open/faq:scale-y-100"
                                />
                                <AccordionTrigger className="pl-6 py-6 hover:text-foreground">
                                    <span className="flex items-baseline gap-4">
                                        <span className="text-caption font-poppins-bold text-foreground-third tabular-nums transition-colors group-data-open/faq:text-(--faq-colour)">
                                            {String(i + 1).padStart(2, "0")}
                                        </span>
                                        <span className="text-subheading">
                                            {question}
                                        </span>
                                    </span>
                                </AccordionTrigger>
                                <AccordionContent className="pl-6 pb-6">
                                    <p className="pl-10 max-w-[60ch] text-body text-foreground-second">
                                        {answer}
                                    </p>
                                </AccordionContent>
                            </AccordionItem>
                        );
                    })}
                </Accordion>
            </div>
        </section>
    );
};

export default FAQSection;
