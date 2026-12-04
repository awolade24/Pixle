import { imageSlots } from "../src/config/images";
import { collections, products } from "../src/data/mock-products";
import { findLocalImage } from "../src/server/image-assets";
const groups = [
  {
    name: "Hero",
    slots: [{ label: "Home hero", src: imageSlots.homeHero }],
  },
  {
    name: "Collections",
    slots: collections.map((collection) => ({
      label: collection.name,
      src: imageSlots.collection(collection.slug),
    })),
  },
  {
    name: "Lookbook",
    slots: [1, 2, 3].map((index) => ({
      label: `Frame ${String(index).padStart(2, "0")}`,
      src: imageSlots.lookbook(index),
    })).concat([{ label: "Atelier photograph", src: imageSlots.atelier.src }]),
  },
  ...products.map((product) => ({
    name: `Product: ${product.name}`,
    slots: product.images.map((image) => ({
      label: image.alt,
      src: image.src!,
    })),
  })),
];

let missing = 0;
for (const group of groups) {
  console.log(`\n${group.name}`);
  for (const slot of group.slots) {
    const present = findLocalImage(slot.src);
    if (!present) missing += 1;
    console.log(`  ${present ? "PRESENT" : "MISSING"}  ${present ?? slot.src}`);
  }
}
console.log(`\n${missing} image slot(s) missing.`);
