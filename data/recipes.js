// Recipes shown on the home page and /recipes. Each uses OCLAY products (by slug).
const recipes = [
  {
    slug: "andhra-chicken-curry",
    title: "Andhra Chicken Curry",
    te: "ఆంధ్రా చికెన్ కూర",
    time: "45 min",
    serves: "4",
    level: "Easy",
    color: "#D92D20",
    image: "products/chicken-masala/hero",
    uses: ["chicken-masala", "chilli-powder", "turmeric-powder", "ginger-garlic-paste"],
    intro: "A spicy, home-style curry with deep red colour. Best with hot rice or chapati.",
    ingredients: [
      "500 g chicken, curry cut",
      "2 onions, finely chopped",
      "2 tomatoes, chopped",
      "1 tbsp OCLAY Ginger Garlic Paste",
      "1½ tsp OCLAY Chilli Powder",
      "¼ tsp OCLAY Turmeric Powder",
      "2 tsp OCLAY Chicken Masala",
      "3 tbsp oil, salt to taste, coriander leaves"
    ],
    steps: [
      "Marinate chicken with turmeric, half the chilli powder, salt and ginger garlic paste for 20 minutes.",
      "Heat oil and fry onions until golden brown.",
      "Add tomatoes and cook until soft and the oil separates.",
      "Add the chicken and remaining chilli powder. Cook on high for 5 minutes, stirring.",
      "Add 1 cup water, cover and cook on medium for 15 to 20 minutes until tender.",
      "Stir in chicken masala, simmer 2 minutes and finish with coriander leaves."
    ]
  },
  {
    slug: "pulihora",
    title: "Temple-style Pulihora",
    te: "పులిహోర",
    time: "30 min",
    serves: "4",
    level: "Easy",
    color: "#E89B00",
    image: "products/turmeric-powder/hero",
    uses: ["turmeric-powder", "chilli-powder"],
    intro: "Tangy tamarind rice with a bright golden colour, made for festivals and lunch boxes.",
    ingredients: [
      "2 cups cooked rice, cooled",
      "Lemon-sized tamarind, soaked in ½ cup warm water",
      "½ tsp OCLAY Turmeric Powder",
      "½ tsp OCLAY Chilli Powder",
      "2 tbsp peanuts, 1 tbsp chana dal, 1 tsp mustard seeds",
      "4 dry red chillies, curry leaves, pinch of hing",
      "3 tbsp oil, salt to taste"
    ],
    steps: [
      "Spread the rice on a plate, add salt and a little turmeric, and mix gently.",
      "Squeeze the tamarind and strain the pulp.",
      "Heat oil, fry peanuts, chana dal, mustard, red chillies, curry leaves and hing.",
      "Add tamarind pulp, turmeric and chilli powder. Cook until thick, about 6 minutes.",
      "Pour over the rice and mix well. Rest 15 minutes before serving."
    ]
  },
  {
    slug: "vegetable-kurma",
    title: "Vegetable Kurma",
    te: "వెజిటబుల్ కుర్మా",
    time: "40 min",
    serves: "4",
    level: "Medium",
    color: "#8A3B12",
    image: "products/garam-masala/hero",
    uses: ["garam-masala", "coriander-powder", "ginger-garlic-paste"],
    intro: "A mild, creamy curry with mixed vegetables. Perfect with poori, chapati or biryani.",
    ingredients: [
      "3 cups mixed vegetables (carrot, beans, peas, potato)",
      "1 onion, sliced, 1 tomato, chopped",
      "1 tbsp OCLAY Ginger Garlic Paste",
      "1 tsp OCLAY Coriander Powder",
      "1 tsp OCLAY Garam Masala",
      "¼ cup grated coconut, 8 cashews (ground to a paste)",
      "2 tbsp oil, salt to taste"
    ],
    steps: [
      "Heat oil and fry onions until soft. Add ginger garlic paste and fry 1 minute.",
      "Add tomato and coriander powder and cook until soft.",
      "Add vegetables, salt and 1½ cups water. Cover and cook until tender.",
      "Stir in the coconut and cashew paste and simmer 5 minutes.",
      "Finish with garam masala and switch off the heat."
    ]
  },
  {
    slug: "tomato-rasam",
    title: "Tomato Rasam",
    te: "టమాటా రసం",
    time: "25 min",
    serves: "4",
    level: "Easy",
    color: "#3E8E2F",
    image: "products/coriander-powder/hero",
    uses: ["coriander-powder", "turmeric-powder", "chilli-powder"],
    intro: "A light, peppery soup-like rasam that comforts on any day.",
    ingredients: [
      "3 ripe tomatoes, chopped",
      "Small piece of tamarind, soaked",
      "1 tsp OCLAY Coriander Powder",
      "¼ tsp OCLAY Turmeric Powder",
      "½ tsp OCLAY Chilli Powder",
      "½ tsp crushed pepper and cumin, 4 garlic cloves",
      "1 tsp ghee, mustard seeds, curry leaves, coriander leaves, salt"
    ],
    steps: [
      "Boil tomatoes with tamarind water, turmeric, chilli powder and salt for 8 minutes.",
      "Add coriander powder, pepper, cumin and crushed garlic. Add 2 cups water.",
      "Simmer until it froths on top. Do not boil hard.",
      "Temper mustard seeds and curry leaves in ghee and pour over.",
      "Finish with coriander leaves and serve hot with rice."
    ]
  }
];

export default recipes;
export const getRecipe = (slug) => recipes.find((r) => r.slug === slug);
