import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import Button from "./Button";
import Field, { Select, TextInput } from "./Field";
import FieldRow from "./FieldRow";

const meta = { title: "Fields/FieldRow", component: FieldRow } satisfies Meta<typeof FieldRow>;
export default meta;
type Story = StoryObj<typeof meta>;

const fields = (
  <>
    <Field label="Supplier"><TextInput defaultValue="Manion's" /></Field>
    <Field label="PO number"><TextInput defaultValue="PO-00058" /></Field>
  </>
);
export const Default: Story = { args: { children: fields } };
export const WithAction: Story = { args: { children: fields, action: <Button variant="primary">Find</Button> } };
export const Pair: Story = {
  args: {
    pair: true,
    children: (
      <>
        <Field label="Supplier"><Select defaultValue="all"><option value="all">All</option><option>QXO</option></Select></Field>
        <Field label="Period"><Select defaultValue="all"><option value="all">All</option><option>Past 30 days</option></Select></Field>
      </>
    ),
  },
};
