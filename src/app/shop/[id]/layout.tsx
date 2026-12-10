import type { Metadata } from "next";
import { Suspense } from "react";
import { initialProducts } from "@/data/initialData";
import { BRAND_CONFIG } from "@/config/brand";

type Props = {
  params: Promise<{ id: string }>;
  children: React.ReactNode;
};

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const product = initialProducts.find((p) => p.id === id);

  if (!product) {
    return {
      title: "Product Not Found",
      description: "The requested homemade laddu recipe could not be found.",
      robots: { index: false, follow: true },
    };
  }

  const rawDescription = `${product.tagline}. ${product.description}`;
  const description =
    rawDescription.length > 158 ? `${rawDescription.slice(0, 155).trimEnd()}...` : rawDescription;
  const imageUrl = product.image || `/products/${product.id}.jpg`;

  return {
    title: product.name,
    description,
    alternates: {
      canonical: `/shop/${product.id}`,
    },
    openGraph: {
      title: `${product.name} | ${BRAND_CONFIG.name}`,
      description,
      url: `/shop/${product.id}`,
      type: "website",
      images: [
        {
          url: imageUrl,
          alt: product.name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.name} | ${BRAND_CONFIG.name}`,
      description,
      images: [imageUrl],
    },
  };
}

async function ProductJsonLd({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = initialProducts.find((p) => p.id === id);

  if (!product) return null;

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    sku: product.id,
    image: `${BRAND_CONFIG.siteUrl}${product.image || `/products/${product.id}.jpg`}`,
    brand: {
      "@type": "Brand",
      name: BRAND_CONFIG.name,
    },
    offers: {
      "@type": "Offer",
      url: `${BRAND_CONFIG.siteUrl}/shop/${product.id}`,
      priceCurrency: "INR",
      price: product.price,
      availability: product.inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
    />
  );
}

export default function ProductDetailLayout({ params, children }: Props) {
  return (
    <>
      <Suspense fallback={null}>
        <ProductJsonLd params={params} />
      </Suspense>
      {children}
    </>
  );
}
