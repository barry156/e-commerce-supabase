"use client";

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { getCategoryBySlug, getProductsByCategoryId } from '@/lib/data-service';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Star } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  image_url: string;
  description: string;
}

interface Category {
  id: string;
  name: string;
  description: string;
}

export default function CategoryProductsPage() {
  const params = useParams();
  const [category, setCategory] = useState<Category | null>(null);
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      const { data: categoryData } = await getCategoryBySlug(params.slug as string);

      if (categoryData) {
        setCategory(categoryData);

        const { data: productsData } = await getProductsByCategoryId(categoryData.id);

        if (productsData) setProducts(productsData);
      }
    };

    fetchData();
  }, [params.slug]);

  if (!category) {
    return (
      <div className="container mx-auto px-4 py-12">
        <p className="text-center">Lädt...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-12">
        <h1 className="text-4xl font-bold mb-4">{category.name}</h1>
        {category.description && (
          <p className="text-muted-foreground">{category.description}</p>
        )}
      </div>

      {products.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-xl text-muted-foreground">
            Keine Produkte in dieser Kategorie gefunden
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => (
            <Card key={product.id} className="group hover:shadow-xl transition-all duration-300">
              <div className="relative h-64 overflow-hidden">
                {product.image_url ? (
                  <Image
                    src={product.image_url}
                    alt={product.name}
                    fill
                    className="object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-slate-200 to-slate-300 dark:from-slate-700 dark:to-slate-800" />
                )}
              </div>
              <CardHeader>
                <CardTitle className="line-clamp-2 text-lg">{product.name}</CardTitle>
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {product.description}
                </p>
              </CardContent>
              <CardFooter className="flex justify-between items-center">
                <span className="text-2xl font-bold">{product.price.toFixed(2)} €</span>
                <Button asChild size="sm">
                  <Link href={`/produkte/${product.slug}`}>
                    Ansehen
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
