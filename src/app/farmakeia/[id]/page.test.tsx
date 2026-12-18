import { generateMetadata } from "./page";
import { pharmacyApi } from "@/entities/pharmacy";

jest.mock("@/entities/pharmacy", () => ({
  pharmacyApi: { getPharmacyDetails: jest.fn() },
  getPharmacyCanonicalPath: () => "/farmakeia/example",
}));

jest.mock("./product-pharmacy-page", () => ({
  ProductPharmacyPage: () => null,
}));

it("keeps pharmacy details in share metadata while using a static image", async () => {
  jest.mocked(pharmacyApi.getPharmacyDetails).mockResolvedValue({
    name: "Φαρμακείο Παράδειγμα",
    city: "Αθήνα",
    phone: "2100000000",
    address: "Οδός 1",
  } as Awaited<ReturnType<typeof pharmacyApi.getPharmacyDetails>>);

  const metadata = await generateMetadata({ params: Promise.resolve({ id: "example" }) });

  expect(metadata.title).toContain("Φαρμακείο Παράδειγμα");
  expect(metadata.description).toContain("Οδός 1");
  expect(metadata.openGraph?.images).toEqual([
    { url: "/og-image.jpg", alt: "PharmaFinder Greece" },
  ]);
  expect(metadata.twitter?.images).toEqual([
    { url: "/og-image.jpg", alt: "PharmaFinder Greece" },
  ]);
});
