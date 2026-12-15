// Built-in "From the farm to your kitchen" steps on the home page.
// The owner can change them in /admin/ → Photos & videos (any number of steps, photos, GIFs or videos).
const pic = (base) => [{ type: "image", src: `/images/${base}-800.webp`, alt: "" }];

export const DEFAULT_FARM_STEPS = [
  { id: "d1", title: "Sourced from farmers", text: "Chillies, turmeric and seeds from trusted growers.", color: "#D92D20", media: pic("products/chilli-powder/hero") },
  { id: "d2", title: "Cleaned and sorted", text: "Stones, dust and stems are removed by hand and machine.", color: "#2F8F3A", media: pic("products/coriander-powder/hero") },
  { id: "d3", title: "Ground in small batches", text: "Slow grinding keeps the colour and aroma natural.", color: "#E89B00", media: pic("products/turmeric-powder/hero") },
  { id: "d4", title: "Tested in a lab", text: "Each batch is tested before it is packed.", color: "#0D4F26", media: pic("products/turmeric-powder") },
  { id: "d5", title: "Sealed and delivered", text: "Packed hygienically and sent to your door.", color: "#8A3B12", media: pic("products/chilli-powder") },
];
