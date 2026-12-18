const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const mongoose = require("mongoose");
const Business = require("./models/Business");

const cities = [
  "Pune",
  "Mumbai",
  "Nagpur",
  "Nashik",
  "Pimpri-Chinchwad",
  "New Delhi",
  "Gurugram",
  "Noida",
  "Ghaziabad",
  "Faridabad",
  "Bengaluru",
  "Mysuru",
  "Mangaluru",
  "Hyderabad",
  "Warangal",
  "Chennai",
  "Coimbatore",
  "Madurai",
  "Ahmedabad",
  "Surat",
  "Vadodara",
  "Lucknow",
  "Kanpur",
  "Varanasi",
  "Agra",
  "Prayagraj",
  "Kolkata",
  "Howrah",
  "Jaipur",
  "Jodhpur",
  "Udaipur",
  "Indore",
  "Bhopal",
  "Kochi",
  "Thiruvananthapuram",
  "Kozhikode",
  "Ludhiana",
  "Amritsar",
  "Chandigarh",
  "Patna",
  "Bhubaneswar",
  "Guwahati",
  "Visakhapatnam",
  "Vijayawada",
  "Ranchi",
  "Raipur",
  "Dehradun",
  "Shimla",
];

const categories = [
  "Plumbing",
  "Electrical",
  "AC Repair",
  "Appliance Repair",
  "Cleaning",
  "Carpentry",
  "Painting",
  "Pest Control",
  "Home Renovation",
  "Computer Repair",
  "Water Purifier Repair",
  "Washing Machine Repair",
];

const fictionalBrands = [
  "Evergreen",
  "Northstar",
  "CityCare",
  "BrightHome",
  "UrbanFix",
];

const sampleBusinesses = cities.flatMap((city, cityIndex) =>
  fictionalBrands.map((brand, listingIndex) => {
    const category =
      categories[(cityIndex * fictionalBrands.length + listingIndex) % categories.length];
    const sequence = cityIndex * fictionalBrands.length + listingIndex + 1;
    const rating = 3.2 + ((cityIndex + listingIndex * 2) % 15) / 10;

    return {
      name: `Fictional Demo ${brand} ${city} ${category} ${listingIndex + 1}`,
      category,
      description: `Fictional demo-only ${category.toLowerCase()} listing created for Frigga application testing. This provider is not a verified or real business.`,
      address: `Demo Plot ${cityIndex + 1}-${listingIndex + 1}, Fictional Sample District, ${city}, India`,
      location: city,
      phone: `+91-00000-${String(sequence).padStart(5, "0")}`,
      rating: Math.min(rating, 5),
    };
  })
);

async function seed() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is not configured");
    }

    await mongoose.connect(process.env.MONGODB_URI);

    const operations = sampleBusinesses.map((business) => ({
      updateOne: {
        filter: { name: business.name },
        update: { $set: business },
        upsert: true,
      },
    }));

    const result = await Business.bulkWrite(operations);
    console.log(
      `Seed complete: ${result.upsertedCount} added, ${result.modifiedCount} updated, existing records preserved.`
    );
  } catch (error) {
    console.error("Seed failed. Check the database configuration and server logs.");
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
