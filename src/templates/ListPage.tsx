"use client";

import { useId, type ReactNode } from "react";
import Menu, { type MenuEntry } from "../ActionMenu";
import { BackButton } from "../BackButton";
import Button from "../Button";

// A plain list of records (crews, vendors, people): the list's name, its one create, then the rows. Same anatomy and
// prop names as cc-app's ListPage (app/(core)/_templates), in plain CSS so an app without Tailwind can use it. A row
// opens the record's own page (Aaron 11/02 "detail is a page"); nothing is edited in the list.

/** A page's one visible command, data not markup, so a page cannot line up buttons beside its title. */
export type PageAction =
  | { label: string; href: string; onPress?: undefined }
  | { label: string; onPress: () => void; href?: undefined };

export default function ListPage({
  back,
  title,
  create,
  more,
  children,
}: {
  back?: { label: string; href: string };
  /** The list's name ("Crews"). The page's only h1. */
  title: string;
  /** The list's one create (Add a crew), beside the title at every width. */
  create?: PageAction;
  /** Every other command, in one More menu beside the create. */
  more?: readonly MenuEntry[];
  /** The rows: ListGroup and Row, or RowList. */
  children: ReactNode;
}) {
  const hasActions = !!(create || (more && more.length));
  return (
    <main className="ui-tpl ui-tpl-list" data-screen-type="list">
      {back && <BackButton label={back.label} href={back.href} />}
      <header className="ui-tpl-identity">
        <h1 className="ui-tpl-title">{title}</h1>
        {hasActions && (
          <div className="ui-tpl-actions">
            {create && (
              <Button variant="primary" {...(create.href ? { href: create.href } : { onClick: create.onPress })}>
                {create.label}
              </Button>
            )}
            {more && more.length > 0 && <Menu label="More" items={more} />}
          </div>
        )}
      </header>
      <div className="ui-tpl-body">{children}</div>
    </main>
  );
}

/** A named part of a list (Active, Retired): its name, how many, then its rows. No box; the page is the surface. */
export function ListGroup({ title, count, children }: { title: string; count?: number; children: ReactNode }) {
  const id = useId();
  return (
    <section className="ui-tpl-group" aria-labelledby={id}>
      <h2 id={id} className="ui-tpl-group-title">
        {title}
        {count != null && <span className="ui-tpl-group-count">{count.toLocaleString("en-US")}</span>}
      </h2>
      <div className="ui-rows">{children}</div>
    </section>
  );
}
