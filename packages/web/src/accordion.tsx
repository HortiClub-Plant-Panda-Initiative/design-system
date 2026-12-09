import { ChevronDown } from "lucide-react";
import { Accordion as RadixAccordion } from "radix-ui";
import type { ComponentPropsWithRef, ReactNode } from "react";
import { cx } from "./cx.js";

/** A stack of questions that open to show the answer. Use type="single" collapsible for one open at a time. */
export function Accordion({ className, ...rest }: ComponentPropsWithRef<typeof RadixAccordion.Root>) {
  return <RadixAccordion.Root {...rest} className={cx("np-accordion", className)} />;
}

export interface AccordionItemProps extends Omit<ComponentPropsWithRef<typeof RadixAccordion.Item>, "title" | "children"> {
  title: ReactNode;
  /** Heading level of the title, so the page outline stays in order. */
  level?: 2 | 3 | 4 | 5;
  children: ReactNode;
}

export function AccordionItem({ title, level = 3, children, className, ...rest }: AccordionItemProps) {
  const Heading = `h${level}` as "h3";
  return (
    <RadixAccordion.Item {...rest} className={cx("np-accordion__item", className)}>
      <RadixAccordion.Header asChild>
        <Heading className="np-accordion__heading">
          <RadixAccordion.Trigger className="np-accordion__trigger">
            <span>{title}</span>
            <ChevronDown aria-hidden="true" />
          </RadixAccordion.Trigger>
        </Heading>
      </RadixAccordion.Header>
      <RadixAccordion.Content className="np-accordion__content">
        <div className="np-accordion__body">{children}</div>
      </RadixAccordion.Content>
    </RadixAccordion.Item>
  );
}
