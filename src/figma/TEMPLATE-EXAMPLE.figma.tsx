// Code Connect Template Example (figma.connect() API)
// =====================================================
// This is a REFERENCE template showing how to create .figma.tsx files
// for components in this design system.
//
// SDS Pattern: All Code Connect files live in src/figma/ (not colocated).
//   src/figma/primitives/  → maps Figma primitives to React components
//   src/figma/compositions/ → maps Figma compositions to React components
//
// Figma URLs use documentUrlSubstitutions from figma.config.json:
//   "<FIGMA_BUTTONS_BUTTON>" → resolved to actual URL at publish time.
//   Convention: <FIGMA_[PAGE_NAME]_[COMPONENT_NAME]>
//
// File extension: .figma.tsx (JSX needed for example functions)
//
// DO NOT import from "@figma/code-connect" in components — only in .figma.tsx files.
// =====================================================

// @ts-nocheck — This is a reference-only template file, not compiled into the application.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import figma from "@figma/code-connect";

// Import your actual components using the path aliases from figma.config.json
// import { Button } from "primitives";
// import { ProductCard } from "composites";

// =====================================================
// PATTERN 1: Simple primitive with variants
// =====================================================

// figma.connect(Button, "<FIGMA_BUTTONS_BUTTON>", {
//   props: {
//     // String properties → figma.string()
//     label: figma.string("Label"),
//
//     // Enum/variant properties → figma.enum()
//     // Keys = EXACT Figma variant option names (case-sensitive)
//     // Values = your CVA variant values
//     variant: figma.enum("Variant", {
//       Primary: "default",
//       Secondary: "secondary",
//       Outline: "outline",
//       Ghost: "ghost",
//     }),
//
//     size: figma.enum("Size", {
//       Small: "sm",
//       Medium: "md",
//       Large: "lg",
//     }),
//
//     // Boolean properties → figma.boolean()
//     // Can conditionally render children/props
//     iconStart: figma.boolean("Has Icon Start", {
//       true: figma.instance("Icon Start"),
//       false: undefined,
//     }),
//
//     // State → map to disabled/loading props
//     isDisabled: figma.enum("State", {
//       Disabled: true,
//     }),
//   },
//   example: ({ label, iconStart, ...props }) => (
//     <Button onPress={() => {}} {...props}>
//       {iconStart}
//       {label}
//     </Button>
//   ),
// });

// =====================================================
// PATTERN 2: Composition with nestedProps
// =====================================================

// figma.connect(ProductCard, "<FIGMA_COMPOSITES_PRODUCT_CARD>", {
//   props: {
//     // nestedProps: access properties of a nested Figma layer
//     textProps: figma.nestedProps("Text", {
//       text: figma.string("Text"),
//     }),
//     priceProps: figma.nestedProps("Text Strong", {
//       price: figma.string("Text"),
//     }),
//
//     // Direct string from a named layer
//     name: figma.string("Product Name"),
//
//     // children: slot for nested Figma instances
//     actions: figma.children("Button Group"),
//
//     // children with multiple allowed types
//     cards: figma.children(["Card", "Product Card"]),
//   },
//   example: ({ name, textProps, priceProps, actions }) => (
//     <ProductCard
//       name={name}
//       description={textProps.text}
//       price={priceProps.price}
//     >
//       {actions}
//     </ProductCard>
//   ),
// });

// =====================================================
// PATTERN 3: Component group (shared props)
// =====================================================

// const sharedProps = {
//   label: figma.string("Label"),
//   size: figma.enum("Size", { Small: "small" }),
//   isDisabled: figma.enum("State", { Disabled: true }),
// };
//
// figma.connect(Button, "<FIGMA_BUTTONS_BUTTON>", {
//   props: {
//     ...sharedProps,
//     variant: figma.enum("Variant", {
//       Primary: "primary",
//       Neutral: "neutral",
//     }),
//   },
//   example: ({ label, ...props }) => <Button {...props}>{label}</Button>,
// });
//
// figma.connect(ButtonDanger, "<FIGMA_BUTTONS_BUTTON_DANGER>", {
//   props: {
//     ...sharedProps,
//     variant: figma.enum("Variant", { Subtle: "danger-subtle" }),
//   },
//   example: ({ label, ...props }) => <ButtonDanger {...props}>{label}</ButtonDanger>,
// });

// =====================================================
// PATTERN 4: Minimal connection (no props)
// =====================================================
// For compositions with no configurable properties:
//
// figma.connect(Header, "<FIGMA_SECTIONS_HEADER>");
// figma.connect(Footer, "<FIGMA_SECTIONS_FOOTER>");

// =====================================================
// PATTERN 5: Children composition (slots)
// =====================================================

// figma.connect(Pagination, "<FIGMA_PAGINATION_PAGINATION>", {
//   props: {
//     children: figma.children([
//       "Pagination Previous",
//       "Pagination List",
//       "Pagination Next",
//     ]),
//   },
//   example: ({ children }) => <Pagination>{children}</Pagination>,
// });
