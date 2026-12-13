// Product catalogue (names, packs, default prices). Live price/stock edits from /admin/ are stored separately and merged on top.
export default {
  "_note": "PRICES ARE SAMPLES - edit price (in rupees) here. This one file drives the website AND the payment server.",
  "currency": "INR",
  "shipping": {
    "states": [
      "Andhra Pradesh",
      "Telangana"
    ],
    "freeAbove": 499,
    "charge": 49
  },
  "products": [
    {
      "slug": "chilli-powder",
      "name": "Chilli Powder",
      "te": "మిరప కారం",
      "category": "powders",
      "accent": "#D92D20",
      "tint": "#FFE4E0",
      "labReport": "/lab-reports/chilli_powder_lab_test.pdf",
      "tagline": "Real heat. Real colour.",
      "teLine": "అసలైన కారం",
      "lede": "Ground from selected red chillies for deep colour and steady heat. Made for everyday curries, pickles and fry dishes.",
      "points": [
        "Selected red chillies",
        "Rich natural colour",
        "No artificial colour",
        "Hygienically processed"
      ],
      "ingredients": "100% red chillies",
      "uses": [
        "Curries",
        "Pickles",
        "Chicken and mutton",
        "Fry and roast",
        "Chutneys"
      ],
      "farm": "Every batch of chillies is cleaned, dried and ground so the colour comes from the chilli itself, not from added dye.",
      "images": {
        "pack": "products/chilli-powder",
        "hero": "products/chilli-powder/hero",
        "farm": "products/chilli-powder/farm"
      },
      "variants": [
        {
          "id": "chilli-100",
          "label": "100 g",
          "price": 45
        },
        {
          "id": "chilli-200",
          "label": "200 g",
          "price": 85
        }
      ]
    },
    {
      "slug": "turmeric-powder",
      "name": "Turmeric Powder",
      "te": "పసుపు",
      "category": "powders",
      "accent": "#E89B00",
      "tint": "#FFF3C4",
      "labReport": "/lab-reports/turmeric_powder_lab_test.pdf",
      "tagline": "Golden goodness, tested pure.",
      "teLine": "స్వచ్ఛమైన పసుపు",
      "lede": "Bright, earthy turmeric from selected roots. The everyday base for dal, sambar, curries and pulihora.",
      "points": [
        "Selected turmeric roots",
        "Rich natural colour",
        "No artificial colour",
        "Hygienically processed"
      ],
      "ingredients": "100% turmeric",
      "uses": [
        "Dal and sambar",
        "Curries",
        "Pulihora",
        "Marinades",
        "Haldi milk"
      ],
      "farm": "Turmeric roots from trusted farmers are cleaned, boiled, dried and milled to keep the colour and aroma intact.",
      "images": {
        "pack": "products/turmeric-powder",
        "hero": "products/turmeric-powder/hero",
        "farm": "products/turmeric-powder/farm"
      },
      "variants": [
        {
          "id": "turmeric-100",
          "label": "100 g",
          "price": 40
        },
        {
          "id": "turmeric-200",
          "label": "200 g",
          "price": 75
        }
      ]
    },
    {
      "slug": "coriander-powder",
      "name": "Coriander Powder",
      "te": "ధనియాల పొడి",
      "category": "powders",
      "accent": "#3E8E2F",
      "tint": "#E3F4DA",
      "labReport": "/lab-reports/coriander_powder_lab_test.pdf",
      "tagline": "Fresh aroma in every pinch.",
      "teLine": "తాజా సువాసన",
      "lede": "Fragrant ground dhaniya that rounds out gravies and gives curries their body.",
      "points": [
        "Selected coriander seeds",
        "Fresh aroma",
        "No artificial colour",
        "Hygienically processed"
      ],
      "ingredients": "100% coriander seeds",
      "uses": [
        "Gravies",
        "Curries",
        "Rasam",
        "Vegetable fry",
        "Spice blends"
      ],
      "farm": "Coriander seeds are cleaned and ground in small batches so the powder keeps its fresh, citrusy aroma.",
      "images": {
        "pack": "products/coriander-powder",
        "hero": "products/coriander-powder/hero",
        "farm": "products/coriander-powder/farm"
      },
      "variants": [
        {
          "id": "coriander-100",
          "label": "100 g",
          "price": 35
        },
        {
          "id": "coriander-200",
          "label": "200 g",
          "price": 65
        }
      ]
    },
    {
      "slug": "garam-masala",
      "name": "Garam Masala",
      "te": "గరం మసాలా",
      "category": "masalas",
      "accent": "#8A3B12",
      "tint": "#F7E3D3",
      "labReport": null,
      "tagline": "The secret of Sunday biryani.",
      "teLine": "ఇంటి రుచి",
      "lede": "A warm blend of whole spices, ground together for biryani, kurma and rich gravies.",
      "points": [
        "Blend of whole spices",
        "Warm, full aroma",
        "No artificial colour",
        "Hygienically processed"
      ],
      "ingredients": "Blend of premium spices",
      "uses": [
        "Biryani",
        "Kurma",
        "Paneer dishes",
        "Gravies",
        "Pulao"
      ],
      "farm": "The whole spices in this blend are cleaned, roasted and ground together for a balanced, warm finish.",
      "images": {
        "pack": "products/garam-masala",
        "hero": "products/garam-masala/hero",
        "farm": "products/garam-masala/farm"
      },
      "variants": [
        {
          "id": "garam-100",
          "label": "100 g",
          "price": 60
        },
        {
          "id": "garam-200",
          "label": "200 g",
          "price": 110
        }
      ]
    },
    {
      "slug": "chicken-masala",
      "name": "Chicken Masala",
      "te": "చికెన్ మసాలా",
      "category": "masalas",
      "accent": "#C2410C",
      "tint": "#FFE6D5",
      "labReport": null,
      "tagline": "Home-style chicken, every time.",
      "teLine": "అమ్మ చేతి రుచి",
      "lede": "A ready spice blend for chicken curry, fry and biryani. One spoon gives a full, home-style flavour.",
      "points": [
        "Balanced spice blend",
        "Home-style taste",
        "No artificial colour",
        "Hygienically processed"
      ],
      "ingredients": "Blend of premium spices",
      "uses": [
        "Chicken curry",
        "Chicken fry",
        "Biryani",
        "Mutton",
        "Egg curry"
      ],
      "farm": "Spices for this blend are cleaned, roasted and ground in measured proportions for the same taste every time.",
      "images": {
        "pack": "products/chicken-masala",
        "hero": "products/chicken-masala/hero",
        "farm": "products/chicken-masala/farm"
      },
      "variants": [
        {
          "id": "chicken-100",
          "label": "100 g",
          "price": 55
        },
        {
          "id": "chicken-200",
          "label": "200 g",
          "price": 100
        }
      ]
    },
    {
      "slug": "ginger-garlic-paste",
      "name": "Ginger Garlic Paste",
      "te": "అల్లం వెల్లుల్లి పేస్ట్",
      "category": "pastes",
      "accent": "#1F7A4D",
      "tint": "#DDF3E7",
      "labReport": null,
      "tagline": "Fresh-ground, ready in a spoon.",
      "teLine": "తాజా అల్లం వెల్లుల్లి",
      "lede": "Fresh ginger and garlic, ground smooth with natural pink salt. Saves time in every curry and marinade.",
      "points": [
        "Fresh ginger and garlic",
        "Natural pink salt",
        "Smooth, ready to use",
        "Hygienically processed"
      ],
      "ingredients": "Ginger, garlic, natural pink salt",
      "uses": [
        "Curries",
        "Biryani",
        "Marinades",
        "Fry dishes",
        "Gravies"
      ],
      "farm": "Ginger and garlic are peeled, washed and ground fresh, then packed in a sealed tub.",
      "images": {
        "pack": "products/ginger-garlic-paste",
        "hero": "products/ginger-garlic-paste/hero",
        "farm": "products/ginger-garlic-paste/farm"
      },
      "variants": [
        {
          "id": "ggp-200",
          "label": "200 g",
          "price": 60
        }
      ]
    }
  ]
};
