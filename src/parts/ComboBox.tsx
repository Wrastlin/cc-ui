"use client";
// Adapted from Adobe's React Aria Tailwind starter (react-spectrum/starters/tailwind), Apache-2.0: LICENSES/.

import { ChevronDown } from "lucide-react";
import { useLayoutEffect, useRef, useState, type Context, type KeyboardEvent, type ReactNode } from "react";
import {
  Button,
  ComboBox as AriaComboBox,
  InputContext,
  useContextProps,
  type ComboBoxProps as AriaComboBoxProps,
  type ContextValue,
  type ValidationResult,
} from "react-aria-components";
import { withClass } from "./cx";
import { Description, FieldError, FieldGroup, Input, Label, fieldButton } from "./Field";
import { ListBox } from "./ListBox";
import { Popover } from "./Popover";

export interface ComboBoxProps<T extends object> extends Omit<AriaComboBoxProps<T>, "children"> {
  label: string;
  description?: string;
  errorMessage?: string | ((v: ValidationResult) => string);
  placeholder?: string;
  /** What the list says when nothing matches what was typed. */
  emptyText?: string;
  /** An open set (his 11/10: "Why can't we type?"): what is typed is kept as the value, and a no-match list offers
   * "Add <typed>" as one tap. Never a separate "Something else" button beside the field. */
  onCreate?: (text: string) => void;
  /** Options are still coming: the list shows a loading row in place of "No match". */
  loading?: boolean;
  /** The value wraps onto as many lines as it needs instead of ending at the field's edge (Aaron 11/23: "we cant have
   * truncated text"), e.g. "GAF Seal-A-Ridge Ridge Cap Shingles - PEWTER GREY" in a narrow column on a phone. */
  multiline?: boolean;
  /** The label is read to a screen reader but not drawn: for a field already named by its row or column. */
  hideLabel?: boolean;
  children: ReactNode | ((item: T) => ReactNode);
}

/** Type to narrow a long list, pick one. Use SelectField when the list is short enough to read whole. */
export function ComboBox<T extends object>({
  label,
  description,
  errorMessage,
  placeholder,
  emptyText = "No match",
  onCreate,
  loading,
  multiline,
  hideLabel,
  children,
  items,
  ...props
}: ComboBoxProps<T>) {
  const [typed, setTyped] = useState(props.defaultInputValue ?? "");
  const text = (props.inputValue ?? typed).trim();
  return (
    <AriaComboBox
      menuTrigger="focus"
      allowsEmptyCollection
      allowsCustomValue={!!onCreate}
      {...props}
      onInputChange={(v) => {
        setTyped(v);
        props.onInputChange?.(v);
      }}
      // React Aria filters by what is typed only for defaultItems; `items` means the caller filters. Every caller here
      // passed `items` and got no filtering, so the list is handed over as defaultItems unless the caller controls
      // inputValue (then it filters itself).
      {...(props.inputValue === undefined ? { defaultItems: items ?? props.defaultItems } : { items })}
      className={withClass(props.className, "group flex flex-col gap-1")}
    >
      <Label className={hideLabel ? "sr-only" : undefined}>{label}</Label>
      <FieldGroup className={multiline ? "items-stretch" : undefined}>
        {multiline ? <WrapInput placeholder={placeholder} /> : <Input placeholder={placeholder} />}
        <Button className={multiline ? wrapButton : fieldButton}>
          <ChevronDown aria-hidden size={20} />
        </Button>
      </FieldGroup>
      {description && <Description>{description}</Description>}
      <FieldError>{errorMessage}</FieldError>
      <Popover className="max-h-80 w-(--trigger-width)">
        <ListBox
          renderEmptyState={() =>
            loading ? (
              <p role="status" className="flex items-center gap-2 px-3 py-3 text-cc-body text-cc-muted">
                <span aria-hidden className="size-4 animate-spin rounded-full border-2 border-cc-line border-t-cc-accent" />
                Loading
              </p>
            ) : onCreate && text ? (
              <button
                type="button"
                className="w-full px-3 py-3 text-left text-cc-body text-cc-accent hover:bg-cc-selected"
                onClick={() => onCreate(text)}
              >
                Add “{text}”
              </button>
            ) : (
              <p className="px-3 py-3 text-cc-body text-cc-muted">{emptyText}</p>
            )
          }
        >
          {children}
        </ListBox>
      </Popover>
    </AriaComboBox>
  );
}

// The chevron sits beside the first line of a wrapped value, not in the middle of three.
const wrapButton = fieldButton.replace("items-center", "items-start pt-2.5").replace("h-full", "self-stretch");

// React Aria's ComboBox hands its field props through InputContext, which only its <input> reads; an <input> cannot wrap.
// This textarea takes the same props, so typing, the list, arrows and Enter behave as in the one-line field.
const TextAreaContext = InputContext as unknown as Context<ContextValue<Record<string, unknown>, HTMLTextAreaElement>>;

function WrapInput(own: { placeholder?: string }) {
  const local = useRef<HTMLTextAreaElement>(null);
  const [props, ref] = useContextProps(own as Record<string, unknown>, local, TextAreaContext);
  const { type: _type, onKeyDown, ...rest } = props as Record<string, unknown> & {
    onKeyDown?: (e: KeyboardEvent<HTMLTextAreaElement>) => void;
  };
  const value = String(rest.value ?? "");
  // A textarea does not grow with its text: it is sized to every line, and again when its column's width changes.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      el.style.height = "auto";
      el.style.height = `${el.scrollHeight + el.offsetHeight - el.clientHeight}px`;
    };
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(el.parentElement ?? el);
    return () => watch.disconnect();
  }, [value, ref]);
  return (
    <textarea
      {...rest}
      ref={ref}
      rows={1}
      onKeyDown={(e) => {
        // One value, never two lines of it: Enter picks or commits as it does in the one-line field.
        if (e.key === "Enter") e.preventDefault();
        onKeyDown?.(e);
      }}
      className="block min-w-0 flex-1 resize-none overflow-hidden border-0 bg-transparent px-3 py-2 text-cc-input leading-snug text-cc-text outline-none placeholder:text-cc-faint disabled:text-cc-muted"
    />
  );
}
