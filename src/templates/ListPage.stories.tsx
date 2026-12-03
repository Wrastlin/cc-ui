import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import Row from "../Row";
import ListPage, { ListGroup } from "./ListPage";

const crews = [
  { id: "1", name: "Golden Dorado, LLC", sub: "Roofing" },
  { id: "2", name: "Miguel Garcia", sub: "Roofing" },
  { id: "3", name: "Northwoods Seamless Gutters", sub: "Gutters" },
];

const meta: Meta<typeof ListPage> = { title: "Templates/ListPage", component: ListPage, parameters: { layout: "fullscreen" } };
export default meta;

export const Crews: StoryObj<typeof ListPage> = {
  render: () => (
    <ListPage title="Crews" create={{ label: "Add a crew", href: "#" }}>
      <ListGroup title="Active" count={3}>
        {crews.map((c) => (
          <Row key={c.id} href="#" title={c.name} sub={c.sub} />
        ))}
      </ListGroup>
      <ListGroup title="Retired" count={1}>
        <Row href="#" title="Hernandez Roofing" sub="Roofing" />
      </ListGroup>
    </ListPage>
  ),
};
