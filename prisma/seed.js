import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding KOOKY + KIND database...");

  await prisma.storeSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      storeName: "KOOKY + KIND",
      supportEmail: "hello@kookykind.com",
      supportPhone: "(212) 555-KOOK",
      address: "482 Broome St, SoHo, NY 10013",
      currency: "INR",
      taxRatePercent: 5.0,
      deliveryFeeCents: 6000,
      freeDeliveryThresholdCents: 99900,
      giftWrapFeeCents: 4900,
      pointsPerHundredUnits: 10,
    },
  });

  const adminHash = await bcrypt.hash("Admin@Kooky123!", 12);
  const customerHash = await bcrypt.hash("Cookie@123!", 12);

  await prisma.user.upsert({
    where: { email: "admin@kookykind.com" },
    update: {},
    create: {
      email: "admin@kookykind.com",
      name: "Head Baker Admin",
      phone: "9876543210",
      passwordHash: adminHash,
      role: "ADMIN",
      loyaltyAccount: {
        create: { pointsBalance: 500, lifetimePoints: 500 },
      },
    },
  });

  const demoCustomer = await prisma.user.upsert({
    where: { email: "cookie@kookykind.com" },
    update: {},
    create: {
      email: "cookie@kookykind.com",
      name: "Sarah Jenkins",
      phone: "9876501234",
      passwordHash: customerHash,
      role: "CUSTOMER",
      loyaltyAccount: {
        create: {
          pointsBalance: 250,
          lifetimePoints: 250,
          transactions: {
            create: {
              type: "EARNED",
              points: 250,
              note: "Founding Cookie Club member bonus",
            },
          },
        },
      },
    },
  });

  const categoriesData = [
    { name: "Molten Centers", slug: "molten-centers", description: "Volcanic liquid-core hearth cookies", imageUrl: "/images/hero-molten.jpg", sortOrder: 1 },
    { name: "Stuffed & Jammy", slug: "stuffed-jammy", description: "Plush marshmallow & fruit-compote cores", imageUrl: "/images/matcha-melt.jpg", sortOrder: 2 },
    { name: "Nutty Pretzels", slug: "nutty-pretzels", description: "Sweet-salty crunch with caramelized pretzels", imageUrl: "/images/caramel-pretzel.jpg", sortOrder: 3 },
    { name: "Plant & Vegan", slug: "plant-vegan", description: "100% plant-powered cultured coconut butter bakes", imageUrl: "/images/vegan-tahini.jpg", sortOrder: 4 },
    { name: "Cold Sips & Dips", slug: "cold-sips-dips", description: "Nitro cold brew, farm milk & molten fudge dips", imageUrl: "/images/bakehouse-batch.jpg", sortOrder: 5 },
  ];

  const categories = {};
  for (const cat of categoriesData) {
    const record = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
    categories[cat.slug] = record;
  }

  const productsData = [
    {
      name: "Molten Choc Cookie",
      slug: "molten-choc-cookie",
      tagline: "Signature volcanic Valrhona dark chocolate core",
      description: "We hand-chop giant 70% Valrhona chocolate blocks, slow-brown cultured French butter, and bake with volcanic molten cores. Crisp craggy rims and zero boring rules.",
      priceCents: 24900,
      compareAtCents: 29900,
      ingredients: "Unbleached heritage wheat flour, French cultured brown butter, 70% Valrhona dark chocolate, organic pasture-raised eggs, dark muscovado sugar, Maldon flaky sea salt, Madagascar vanilla bean.",
      allergens: "Wheat, Milk, Eggs. Prepared in a kitchen that handles tree nuts and peanuts.",
      weightGrams: 135,
      dietaryLabels: ["Vegetarian", "No Artificial Flavors"],
      isFeatured: true,
      isBestSeller: true,
      isNewArrival: false,
      isSeasonal: false,
      isLimitedOffer: true,
      isBoxEligible: true,
      popularityScore: 98,
      categorySlug: "molten-centers",
      stock: 48,
      images: ["/images/hero-molten.jpg", "/images/bakehouse-batch.jpg", "/images/triple-fudge.jpg"],
    },
    {
      name: "Matcha Marshmallow Meltdown",
      slug: "matcha-marshmallow-meltdown",
      tagline: "Ceremonial Uji matcha with torched marshmallow core",
      description: "First-harvest Kyoto Uji matcha folded into white chocolate dough and stuffed with house-whipped vanilla bean marshmallow that pulls apart warm.",
      priceCents: 26900,
      compareAtCents: 31900,
      ingredients: "Heritage flour, cultured butter, ceremonial Uji matcha, cocoa butter white chocolate, house-made vanilla marshmallow, sea salt.",
      allergens: "Wheat, Milk, Eggs.",
      weightGrams: 130,
      dietaryLabels: ["Vegetarian", "Stone-Ground Matcha"],
      isFeatured: true,
      isBestSeller: true,
      isNewArrival: true,
      isSeasonal: false,
      isLimitedOffer: false,
      isBoxEligible: true,
      popularityScore: 95,
      categorySlug: "stuffed-jammy",
      stock: 36,
      images: ["/images/matcha-melt.jpg", "/images/bakehouse-batch.jpg"],
    },
    {
      name: "Salted Caramel Pretzel Crisp",
      slug: "salted-caramel-pretzel-crisp",
      tagline: "Copper-kettle dulce de leche & crushed pretzels",
      description: "Slow-simmered salted butterscotch caramel tucked inside brown-butter dough studded with toasted sourdough pretzel shards.",
      priceCents: 24900,
      compareAtCents: null,
      ingredients: "Heritage flour, browned butter, copper-kettle caramel, sourdough pretzels, milk chocolate chunks, Maldon sea salt.",
      allergens: "Wheat, Milk, Eggs, Soy.",
      weightGrams: 125,
      dietaryLabels: ["Vegetarian"],
      isFeatured: true,
      isBestSeller: true,
      isNewArrival: false,
      isSeasonal: false,
      isLimitedOffer: false,
      isBoxEligible: true,
      popularityScore: 90,
      categorySlug: "nutty-pretzels",
      stock: 42,
      images: ["/images/caramel-pretzel.jpg", "/images/hero-molten.jpg"],
    },
    {
      name: "Midnight Triple Fudge",
      slug: "midnight-triple-fudge",
      tagline: "Black Dutch cocoa with molten ganache core",
      description: "Intensely dark obsidian cocoa dough baked soft in the center with a double hit of espresso-infused dark chocolate ganache.",
      priceCents: 25900,
      compareAtCents: 28900,
      ingredients: "Black Dutch-process cocoa, dark couverture chocolate, cultured butter, espresso powder, brown sugar, pasture eggs.",
      allergens: "Wheat, Milk, Eggs.",
      weightGrams: 135,
      dietaryLabels: ["Vegetarian"],
      isFeatured: false,
      isBestSeller: true,
      isNewArrival: false,
      isSeasonal: false,
      isLimitedOffer: true,
      isBoxEligible: true,
      popularityScore: 93,
      categorySlug: "molten-centers",
      stock: 30,
      images: ["/images/triple-fudge.jpg", "/images/hero-molten.jpg"],
    },
    {
      name: "Campfire Smoked S'mores",
      slug: "campfire-smoked-smores",
      tagline: "Graham crumble, milk choc & toasted fluff",
      description: "Nostalgic campfire char without the smoke in your eyes. Honey graham cracker crust base crowned with torch-blistered marshmallow.",
      priceCents: 26900,
      compareAtCents: null,
      ingredients: "Whole wheat graham crumble, milk chocolate puddles, toasted marshmallow fluff, brown butter, cinnamon.",
      allergens: "Wheat, Milk, Eggs.",
      weightGrams: 140,
      dietaryLabels: ["Vegetarian"],
      isFeatured: false,
      isBestSeller: false,
      isNewArrival: true,
      isSeasonal: true,
      isLimitedOffer: false,
      isBoxEligible: true,
      popularityScore: 86,
      categorySlug: "stuffed-jammy",
      stock: 25,
      images: ["/images/matcha-melt.jpg", "/images/caramel-pretzel.jpg"],
    },
    {
      name: "Peanut Butter Lava Volcano",
      slug: "peanut-butter-lava-volcano",
      tagline: "Roasted Valencia peanut butter & dark cacao core",
      description: "Stone-ground roasted peanut butter cookie dough wrapped around a warm salted dark chocolate praline center.",
      priceCents: 25900,
      compareAtCents: null,
      ingredients: "Roasted Valencia peanuts, heritage flour, dark chocolate, muscovado sugar, cultured butter, sea salt.",
      allergens: "Peanuts, Wheat, Milk, Eggs.",
      weightGrams: 130,
      dietaryLabels: ["High Protein"],
      isFeatured: true,
      isBestSeller: false,
      isNewArrival: false,
      isSeasonal: false,
      isLimitedOffer: false,
      isBoxEligible: true,
      popularityScore: 84,
      categorySlug: "nutty-pretzels",
      stock: 28,
      images: ["/images/caramel-pretzel.jpg", "/images/bakehouse-batch.jpg"],
    },
    {
      name: "Plant-Powered Tahini Choc",
      slug: "plant-powered-tahini-choc",
      tagline: "100% Vegan roasted sesame tahini & 72% cacao",
      description: "Silky Middle Eastern sesame tahini replaces dairy butter for an ultra-fudgy vegan cookie finished with toasted sesame brittle.",
      priceCents: 25900,
      compareAtCents: null,
      ingredients: "Roasted sesame tahini, cold-pressed coconut oil, 72% single-origin dark chocolate, oat milk, heritage flour, maple sugar.",
      allergens: "Wheat, Sesame.",
      weightGrams: 120,
      dietaryLabels: ["Vegan", "Dairy Free", "Plant-Based"],
      isFeatured: false,
      isBestSeller: false,
      isNewArrival: true,
      isSeasonal: false,
      isLimitedOffer: false,
      isBoxEligible: true,
      popularityScore: 82,
      categorySlug: "plant-vegan",
      stock: 32,
      images: ["/images/vegan-tahini.jpg", "/images/bakehouse-batch.jpg"],
    },
    {
      name: "Raspberry Red Velvet Bomb",
      slug: "raspberry-red-velvet-bomb",
      tagline: "Crimson cocoa, tangy cream cheese & tart jam",
      description: "Beetroot-tinted crimson cocoa dough filled with whipped Madagascar vanilla cream cheese and wild raspberry compote.",
      priceCents: 27900,
      compareAtCents: 31900,
      ingredients: "Heritage flour, crimson cocoa, cream cheese, wild raspberries, organic beetroot powder, cultured butter.",
      allergens: "Wheat, Milk, Eggs.",
      weightGrams: 140,
      dietaryLabels: ["Vegetarian", "Natural Colors"],
      isFeatured: false,
      isBestSeller: false,
      isNewArrival: true,
      isSeasonal: true,
      isLimitedOffer: true,
      isBoxEligible: true,
      popularityScore: 88,
      categorySlug: "stuffed-jammy",
      stock: 22,
      images: ["/images/triple-fudge.jpg", "/images/matcha-melt.jpg"],
    },
    {
      name: "Oat M*lk Nitro Cold Brew",
      slug: "oat-milk-nitro-cold-brew",
      tagline: "18-hour single-origin steep with velvety oat foam",
      description: "Designed to cut through rich molten chocolate. Cascading nitrogen-infused cold brew topped with lightly sweetened oat cream.",
      priceCents: 19900,
      compareAtCents: null,
      ingredients: "Filtered water, single-origin Ethiopian Arabica coffee, barista oat milk, organic agave.",
      allergens: "Oats.",
      weightGrams: 300,
      dietaryLabels: ["Vegan", "Dairy Free"],
      isFeatured: false,
      isBestSeller: false,
      isNewArrival: false,
      isSeasonal: false,
      isLimitedOffer: false,
      isBoxEligible: false,
      popularityScore: 76,
      categorySlug: "cold-sips-dips",
      stock: 50,
      images: ["/images/bakehouse-batch.jpg"],
    },
  ];

  for (const p of productsData) {
    const category = categories[p.categorySlug];
    const existing = await prisma.product.findUnique({ where: { slug: p.slug } });
    if (existing) continue;

    const batchExpiry = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);
    const createdProduct = await prisma.product.create({
      data: {
        name: p.name,
        slug: p.slug,
        tagline: p.tagline,
        description: p.description,
        priceCents: p.priceCents,
        compareAtCents: p.compareAtCents,
        ingredients: p.ingredients,
        allergens: p.allergens,
        weightGrams: p.weightGrams,
        dietaryLabels: p.dietaryLabels,
        isFeatured: p.isFeatured,
        isBestSeller: p.isBestSeller,
        isNewArrival: p.isNewArrival,
        isSeasonal: p.isSeasonal,
        isLimitedOffer: p.isLimitedOffer,
        isBoxEligible: p.isBoxEligible,
        popularityScore: p.popularityScore,
        categoryId: category.id,
        images: {
          create: p.images.map((url, idx) => ({
            url,
            altText: p.name,
            sortOrder: idx,
            isPrimary: idx === 0,
          })),
        },
        variants: {
          create: [
            {
              name: "Single Hearth Bake",
              sku: `KK-${p.slug.toUpperCase().slice(0, 8)}-1X`,
              priceCents: p.priceCents,
              compareAtCents: p.compareAtCents,
              weightGrams: p.weightGrams,
              isDefault: true,
            },
            {
              name: "Duo Pack (2x)",
              sku: `KK-${p.slug.toUpperCase().slice(0, 8)}-2X`,
              priceCents: Math.round(p.priceCents * 1.9),
              compareAtCents: p.priceCents * 2,
              weightGrams: p.weightGrams * 2,
              isDefault: false,
            },
          ],
        },
        inventory: {
          create: {
            stockQuantity: p.stock,
            lowStockThreshold: 10,
            transactions: {
              create: {
                type: "BATCH_PRODUCTION",
                delta: p.stock,
                balanceAfter: p.stock,
                note: "Initial morning hearth batch",
              },
            },
          },
        },
        batches: {
          create: {
            batchNumber: `BATCH-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${p.slug.slice(0, 4).toUpperCase()}`,
            expiresAt: batchExpiry,
            initialQuantity: p.stock,
            remainingQuantity: p.stock,
            notes: "Morning small-batch hearth bake",
          },
        },
        reviews: {
          create: {
            userId: demoCustomer.id,
            authorName: demoCustomer.name,
            rating: 5,
            title: "Warm molten perfection!",
            comment: `${p.name} arrived still slightly warm with crisp craggy edges and an unbelievable center.`,
            isApproved: true,
          },
        },
      },
    });
    console.log(`Seeded product: ${createdProduct.name}`);
  }

  const coupons = [
    {
      code: "KOOKY10",
      description: "10% off your entire bakehouse order (up to ₹200)",
      discountType: "PERCENTAGE",
      discountValue: 10,
      minOrderCents: 39900,
      maxDiscountCents: 20000,
      usageLimit: 1000,
      perCustomerLimit: 3,
      isActive: true,
    },
    {
      code: "MOLTEN150",
      description: "Flat ₹150 off orders above ₹799",
      discountType: "FIXED",
      discountValue: 15000,
      minOrderCents: 79900,
      maxDiscountCents: 15000,
      usageLimit: 500,
      perCustomerLimit: 2,
      isActive: true,
    },
  ];

  for (const c of coupons) {
    await prisma.coupon.upsert({
      where: { code: c.code },
      update: c,
      create: c,
    });
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
