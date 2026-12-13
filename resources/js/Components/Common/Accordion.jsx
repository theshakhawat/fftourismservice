import { Disclosure, DisclosureButton, DisclosurePanel } from '@headlessui/react';
import { Plus } from 'lucide-react';
import { cn } from '@/Utils/format';

/**
 * items: [{ question, answer }]
 */
export default function Accordion({ items = [], defaultOpenIndex = 0, className }) {
    return (
        <div className={cn('space-y-3', className)}>
            {items.map((item, index) => (
                <Disclosure
                    key={item.question}
                    as="div"
                    defaultOpen={index === defaultOpenIndex}
                    className="rounded-2xl bg-white ring-1 ring-gray-200 transition-shadow data-open:shadow-card data-open:ring-brand-200"
                >
                    <DisclosureButton className="group flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6">
                        <span className="font-display text-[15px] font-semibold text-ink group-data-open:text-brand-700 sm:text-base">
                            {item.question}
                        </span>
                        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-gray-100 text-gray-500 transition group-data-open:rotate-45 group-data-open:bg-brand-600 group-data-open:text-white">
                            <Plus className="size-4" />
                        </span>
                    </DisclosureButton>
                    <DisclosurePanel
                        transition
                        className="origin-top px-5 pb-5 text-sm leading-relaxed text-gray-600 transition duration-200 ease-out data-closed:-translate-y-1 data-closed:opacity-0 sm:px-6"
                    >
                        {item.answer}
                    </DisclosurePanel>
                </Disclosure>
            ))}
        </div>
    );
}
