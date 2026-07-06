import { PrismaClient } from "../src/generated/client";
import { PrismaSqlite } from "prisma-adapter-sqlite";

const adapter = new PrismaSqlite({
  url: process.env.DATABASE_URL || "file:./prisma/dev.db",
});

const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Seeding database...");

  // Clear existing data first (idempotent)
  await prisma.productReview.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  console.log("   Cleared existing data");

  // ── Categories ──
  const categories = await Promise.all([
    prisma.category.create({
      data: {
        name: "Italian",
        image: "https://images.unsplash.com/photo-1498579150354-977475b7ea0b?w=400&h=300&fit=crop",
        active: true,
        sortOrder: 1,
      },
    }),
    prisma.category.create({
      data: {
        name: "Chinese",
        image: "https://images.unsplash.com/photo-1525755662778-989d0524087e?w=400&h=300&fit=crop",
        active: true,
        sortOrder: 2,
      },
    }),
    prisma.category.create({
      data: {
        name: "Mexican",
        image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400&h=300&fit=crop",
        active: true,
        sortOrder: 3,
      },
    }),
    prisma.category.create({
      data: {
        name: "Indian",
        image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&h=300&fit=crop",
        active: true,
        sortOrder: 4,
      },
    }),
    prisma.category.create({
      data: {
        name: "Japanese",
        image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400&h=300&fit=crop",
        active: true,
        sortOrder: 5,
      },
    }),
    prisma.category.create({
      data: {
        name: "American",
        image: "https://images.unsplash.com/photo-1561758033-d89a9ad46330?w=400&h=300&fit=crop",
        active: true,
        sortOrder: 6,
      },
    }),
  ]);

  const [italian, chinese, mexican, indian, japanese, american] = categories;

  // ── Products (20 items) ──
  const products = await Promise.all([
    // Italian
    prisma.product.create({
      data: {
        name: "Margherita Pizza",
        description: "Classic tomato sauce, fresh mozzarella, basil on a thin crispy crust",
        image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400&h=300&fit=crop",
        price: 14.99,
        stock: 50,
        rating: 4.8,
        reviewCount: 124,
        categoryId: italian.id,
      },
    }),
    prisma.product.create({
      data: {
        name: "Spaghetti Carbonara",
        description: "Creamy egg-based sauce with pancetta, pecorino romano, and black pepper",
        image: "https://images.unsplash.com/photo-1612874742237-6526221588e3?w=400&h=300&fit=crop",
        price: 16.99,
        stock: 40,
        rating: 4.6,
        reviewCount: 98,
        categoryId: italian.id,
      },
    }),
    prisma.product.create({
      data: {
        name: "Tiramisu",
        description: "Layers of coffee-soaked ladyfingers with mascarpone cream and cocoa",
        image: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=400&h=300&fit=crop",
        price: 8.99,
        stock: 30,
        rating: 4.9,
        reviewCount: 156,
        categoryId: italian.id,
      },
    }),
    prisma.product.create({
      data: {
        name: "Bruschetta",
        description: "Toasted bread topped with fresh tomatoes, garlic, basil, and olive oil",
        image: "https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?w=400&h=300&fit=crop",
        price: 9.99,
        stock: 45,
        rating: 4.3,
        reviewCount: 67,
        categoryId: italian.id,
      },
    }),

    // Chinese
    prisma.product.create({
      data: {
        name: "Kung Pao Chicken",
        description: "Spicy stir-fried chicken with peanuts, vegetables, and chili peppers",
        image: "https://images.unsplash.com/photo-1525755662778-989d0524087e?w=400&h=300&fit=crop",
        price: 15.99,
        stock: 35,
        rating: 4.5,
        reviewCount: 89,
        categoryId: chinese.id,
      },
    }),
    prisma.product.create({
      data: {
        name: "Dim Sum Platter",
        description: "Assorted steamed dumplings with pork, shrimp, and vegetable fillings",
        image: "https://images.unsplash.com/photo-1496116218417-1a781b1c416c?w=400&h=300&fit=crop",
        price: 18.99,
        stock: 25,
        rating: 4.7,
        reviewCount: 112,
        categoryId: chinese.id,
      },
    }),
    prisma.product.create({
      data: {
        name: "Beef Lo Mein",
        description: "Soft egg noodles stir-fried with tender beef, vegetables, and soy sauce",
        image: "https://images.unsplash.com/photo-1552611052-33e04de1b100?w=400&h=300&fit=crop",
        price: 14.49,
        stock: 40,
        rating: 4.4,
        reviewCount: 78,
        categoryId: chinese.id,
      },
    }),

    // Mexican
    prisma.product.create({
      data: {
        name: "Tacos al Pastor",
        description: "Marinated pork with pineapple, cilantro, onion on corn tortillas",
        image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400&h=300&fit=crop",
        price: 12.99,
        stock: 60,
        rating: 4.6,
        reviewCount: 145,
        categoryId: mexican.id,
      },
    }),
    prisma.product.create({
      data: {
        name: "Guacamole & Chips",
        description: "Fresh avocado dip with lime, cilantro, jalapeño served with crispy chips",
        image: "https://images.unsplash.com/photo-1600335895229-6cb75592b7b1?w=400&h=300&fit=crop",
        price: 8.49,
        stock: 55,
        rating: 4.5,
        reviewCount: 92,
        categoryId: mexican.id,
      },
    }),
    prisma.product.create({
      data: {
        name: "Chicken Quesadilla",
        description: "Grilled flour tortilla filled with seasoned chicken, melted cheese, and peppers",
        image: "https://images.unsplash.com/photo-1618040996337-56904b7850b9?w=400&h=300&fit=crop",
        price: 11.99,
        stock: 45,
        rating: 4.3,
        reviewCount: 73,
        categoryId: mexican.id,
      },
    }),

    // Indian
    prisma.product.create({
      data: {
        name: "Butter Chicken",
        description: "Tender chicken in rich tomato-cream sauce with aromatic spices",
        image: "https://images.unsplash.com/photo-1583896527028-9b727ff52330?w=400&h=300&fit=crop",
        price: 17.99,
        stock: 35,
        rating: 4.8,
        reviewCount: 167,
        categoryId: indian.id,
      },
    }),
    prisma.product.create({
      data: {
        name: "Chicken Biryani",
        description: "Fragrant basmati rice layered with spiced chicken, saffron, and caramelized onions",
        image: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=400&h=300&fit=crop",
        price: 16.49,
        stock: 30,
        rating: 4.7,
        reviewCount: 134,
        categoryId: indian.id,
      },
    }),
    prisma.product.create({
      data: {
        name: "Garlic Naan",
        description: "Soft leavened bread brushed with garlic butter, baked in tandoor",
        image: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400&h=300&fit=crop",
        price: 3.99,
        stock: 80,
        rating: 4.6,
        reviewCount: 108,
        categoryId: indian.id,
      },
    }),
    prisma.product.create({
      data: {
        name: "Samosa (3 pcs)",
        description: "Crispy golden pastry filled with spiced potatoes, peas, and herbs",
        image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400&h=300&fit=crop",
        price: 6.99,
        stock: 50,
        rating: 4.4,
        reviewCount: 86,
        categoryId: indian.id,
      },
    }),

    // Japanese
    prisma.product.create({
      data: {
        name: "Sushi Platter (12 pcs)",
        description: "Assorted nigiri and maki rolls with fresh salmon, tuna, and avocado",
        image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400&h=300&fit=crop",
        price: 24.99,
        stock: 20,
        rating: 4.9,
        reviewCount: 189,
        categoryId: japanese.id,
      },
    }),
    prisma.product.create({
      data: {
        name: "Ramen Bowl",
        description: "Rich tonkotsu broth with chashu pork, soft egg, nori, and bamboo shoots",
        image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400&h=300&fit=crop",
        price: 15.99,
        stock: 30,
        rating: 4.7,
        reviewCount: 143,
        categoryId: japanese.id,
      },
    }),
    prisma.product.create({
      data: {
        name: "Tempura Shrimp",
        description: "Lightly battered and deep-fried shrimp served with tempura dipping sauce",
        image: "https://images.unsplash.com/photo-1615361200141-f45040f367be?w=400&h=300&fit=crop",
        price: 13.99,
        stock: 35,
        rating: 4.5,
        reviewCount: 76,
        categoryId: japanese.id,
      },
    }),

    // American
    prisma.product.create({
      data: {
        name: "Classic Cheeseburger",
        description: "Angus beef patty with cheddar, lettuce, tomato, pickles, and special sauce",
        image: "https://images.unsplash.com/photo-1561758033-d89a9ad46330?w=400&h=300&fit=crop",
        price: 13.99,
        stock: 50,
        rating: 4.4,
        reviewCount: 95,
        categoryId: american.id,
      },
    }),
    prisma.product.create({
      data: {
        name: "BBQ Ribs (Full Rack)",
        description: "Slow-cooked pork ribs glazed with smoky barbecue sauce, served with coleslaw",
        image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400&h=300&fit=crop",
        price: 22.99,
        stock: 15,
        rating: 4.6,
        reviewCount: 88,
        categoryId: american.id,
      },
    }),
    prisma.product.create({
      data: {
        name: "Chocolate Brownie Sundae",
        description: "Warm fudge brownie with vanilla ice cream, chocolate sauce, and whipped cream",
        image: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400&h=300&fit=crop",
        price: 8.99,
        stock: 40,
        rating: 4.8,
        reviewCount: 134,
        categoryId: american.id,
      },
    }),
    prisma.product.create({
      data: {
        name: "Crispy Chicken Wings",
        description: "Double-fried wings tossed in your choice of buffalo, honey garlic, or teriyaki",
        image: "https://images.unsplash.com/photo-1608039829572-655bb4458262?w=400&h=300&fit=crop",
        price: 11.99,
        stock: 45,
        rating: 4.3,
        reviewCount: 71,
        categoryId: american.id,
      },
    }),
  ]);

  // ── Create a demo user for reviews (upsert for idempotency) ──
  const demoUser = await prisma.user.upsert({
    where: { email: "john@example.com" },
    create: { id: "demo-user-1", name: "John Doe", email: "john@example.com", emailVerified: true, role: "customer" },
    update: {},
  });

  const demoUser2 = await prisma.user.upsert({
    where: { email: "jane@example.com" },
    create: { id: "demo-user-2", name: "Jane Smith", email: "jane@example.com", emailVerified: true, role: "customer" },
    update: {},
  });

  // ── Sample reviews for some products ──
  await Promise.all([
    prisma.productReview.create({
      data: { rating: 5, comment: "Absolutely amazing! Best pizza in town.", userId: demoUser.id, productId: products[0].id },
    }),
    prisma.productReview.create({
      data: { rating: 4, comment: "Delicious carbonara, could use more pancetta though.", userId: demoUser2.id, productId: products[1].id },
    }),
    prisma.productReview.create({
      data: { rating: 5, comment: "The tiramisu is to die for! Perfect dessert.", userId: demoUser.id, productId: products[2].id },
    }),
    prisma.productReview.create({
      data: { rating: 5, comment: "Best butter chicken I've ever had! Rich and creamy.", userId: demoUser2.id, productId: products[10].id },
    }),
    prisma.productReview.create({
      data: { rating: 4, comment: "Fresh and beautifully presented sushi platter.", userId: demoUser.id, productId: products[14].id },
    }),
    prisma.productReview.create({
      data: { rating: 5, comment: "The ramen broth is incredible. So much flavor!", userId: demoUser2.id, productId: products[15].id },
    }),
  ]);

  console.log(`✅ Created ${categories.length} categories`);
  console.log(`✅ Created ${products.length} products`);
  console.log(`✅ Created demo users and sample reviews`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
