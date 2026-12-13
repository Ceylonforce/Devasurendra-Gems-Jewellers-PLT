import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductById, type Product } from "@/lib/products";
import initialProductsData from "@/data/products.json";
import { ProductDetailClient } from "@/components/products/product-detail-client";

export const dynamic = "force-dynamic";

const fallbackProducts = initialProductsData as Product[];

async function loadProduct(rawId: string): Promise<Product | null> {
  let decodedId = rawId;
  try {
    decodedId = decodeURIComponent(rawId);
  } catch {
    decodedId = rawId;
  }

  try {
    return await getProductById(decodedId);
  } catch (error) {
    console.error("Failed to fetch product via getProductById, checking fallback catalog:", error);
    return fallbackProducts.find((p) => String(p.id) === decodedId) || null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = await loadProduct(id);

  if (!product) {
    return {
      title: "Product Not Found",
    };
  }

  const description =
    product.description ||
    `Discover ${product.name}${product.gem ? ` featuring ${product.gem}` : ""} crafted by Devasurendra Gems & Jewellers in Galle Fort.`;
  const canonicalPath = `/products/${encodeURIComponent(product.id)}`;

  return {
    title: product.name,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "website",
      title: product.name,
      description,
      url: canonicalPath,
      images: [
        {
          url: product.image,
          alt: product.name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: product.name,
      description,
      images: [product.image],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await loadProduct(id);

  if (!product) {
    notFound();
  }

  return <ProductDetailClient product={product} />;
}
