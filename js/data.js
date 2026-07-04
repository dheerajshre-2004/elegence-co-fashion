const products = [
    {
        id: 1,
        name: "The Monaco Midnight",
        category: "men",
        price: 99600, // Changed to number for sorting
        image: "images/suit.png",
        images: ["images/suit.png", "https://images.unsplash.com/photo-1598808503746-f34c53b9323e?w=800&q=80", "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=800&q=80"],
        description: "Classic midnight blue tuxedo with peak lapels."
    },
    {
        id: 2,
        name: "Savile Row Charcoal",
        category: "men",
        price: 78850,
        image: "images/suit.png",
        images: ["images/suit.png", "https://images.unsplash.com/photo-1594938298596-c30062135a50?w=800&q=80", "https://images.unsplash.com/photo-1585046291871-9c1722e17638?w=800&q=80"],
        description: "Premium charcoal wool blend, slim fit two-piece suit."
    },
    {
        id: 3,
        name: "Italian Silk Tie - Gold",
        category: "men",
        price: 7055,
        image: "images/accessory.png",
        images: ["images/accessory.png", "https://images.unsplash.com/photo-1578681994506-b8f463449011?w=800&q=80", "https://images.unsplash.com/photo-1617300305615-18451167520e?w=800&q=80"],
        description: "Hand-rolled Italian silk tie with subtle geometric pattern."
    },
    {
        id: 4,
        name: "Oxford Crisp White",
        category: "men",
        price: 9960,
        image: "images/suit.png",
        images: ["images/suit.png", "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800&q=80", "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=800&q=80"],
        description: "Egyptian cotton dress shirt with French cuffs."
    },
    {
        id: 5,
        name: "The Gatsby Velvet",
        category: "men",
        price: 120350,
        image: "images/suit.png",
        images: ["images/suit.png", "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=800&q=80", "https://images.unsplash.com/photo-1550614000-4b95dd26cc9b?w=800&q=80"],
        description: "Burgundy velvet dinner jacket with contrasting black lapels."
    },
    {
        id: 6,
        name: "Navy Check Three-Piece",
        category: "men",
        price: 91300,
        image: "images/suit.png",
        images: ["images/suit.png", "https://images.unsplash.com/photo-1594938298596-c30062135a50?w=800&q=80", "https://images.unsplash.com/photo-1616781442188-751bd739cdd9?w=800&q=80"],
        description: "Modern navy suit with subtle windowpane check and waistcoat."
    },
    {
        id: 7,
        name: "Onyx Cufflinks",
        category: "men",
        price: 12450,
        image: "images/accessory.png",
        images: ["images/accessory.png", "https://images.unsplash.com/photo-1590736969955-71cc94801759?w=800&q=80", "https://images.unsplash.com/photo-1585046291871-9c1722e17638?w=800&q=80"],
        description: "Sterling silver and black onyx formal cufflinks."
    },
    {
        id: 8,
        name: "Herringbone Tweed",
        category: "men",
        price: 73870,
        image: "images/suit.png",
        images: ["images/suit.png", "https://images.unsplash.com/photo-1584310574704-5858cf0ebf4c?w=800&q=80", "https://images.unsplash.com/photo-1598808503746-f34c53b9323e?w=800&q=80"],
    },
    {
        id: 9,
        name: "Emerald Silk Evening Gown",
        category: "women",
        price: 85500,
        image: "https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=800&q=80",
        images: ["https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=800&q=80", "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&q=80"],
        description: "Elegant emerald green silk gown with a flowing train."
    },
    {
        id: 10,
        name: "Classic Little Black Dress",
        category: "women",
        price: 45200,
        image: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=800&q=80",
        images: ["https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=800&q=80", "https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=800&q=80"],
        description: "Timeless and chic black cocktail dress, perfect for any upscale event."
    },
    {
        id: 11,
        name: "Scarlet Red Ballgown",
        category: "women",
        price: 110000,
        image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&q=80",
        images: ["https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&q=80", "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=800&q=80"],
        description: "Breathtaking scarlet ballgown designed to turn heads."
    },
    {
        id: 12,
        name: "Boys Classic Navy Suit",
        category: "kids",
        price: 35000,
        image: "images/boys_suit.png",
        images: ["images/boys_suit.png"],
        description: "A tailored navy suit for the young gentleman, perfect for weddings and formal events."
    },
    {
        id: 13,
        name: "Girls Floral Party Dress",
        category: "kids",
        price: 28500,
        image: "images/girls_dress.png",
        images: ["images/girls_dress.png"],
        description: "A beautiful floral party dress with tulle skirt for special occasions."
    }
];

// Helper to format currency
const formatPrice = (num) => '₹' + num.toLocaleString('en-IN');
