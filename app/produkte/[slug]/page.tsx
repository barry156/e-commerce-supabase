"use client";

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import { getProductBySlug } from '@/lib/data-service';
import { Button } from '@/components/ui/button';
import { useCart } from '@/hooks/use-cart';
import { useAuth } from '@/contexts/auth-context';
import { toast } from 'sonner';
import { Minus, Plus, ShoppingCart, Star, ArrowLeft } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  stock: number;
  image_url: string;
  description: string;
  category_id: string;
}

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      setIsLoading(true);
      setNotFound(false);

      const { data } = await getProductBySlug(params.slug as string);

      if (data) {
        setProduct(data);
      } else {
        setNotFound(true);
      }

      setIsLoading(false);
    };

    if (params.slug) {
      fetchProduct();
    }
  }, [params.slug]);

  const handleAddToCart = async () => {
    if (!user) {
      toast.error('Bitte melden Sie sich an');
      router.push('/anmelden');
      return;
    }

    if (!product) return;

    setLoading(true);
    try {
      await addToCart(product.id, quantity);
      toast.success(`${quantity}x ${product.name} zum Warenkorb hinzugefügt`);
    } catch (error) {
      toast.error('Fehler beim Hinzufügen zum Warenkorb');
    } finally {
      setLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          <p className="text-center text-muted-foreground">Produkt wird geladen...</p>
        </div>
      </div>
    );
  }

  if (notFound || !product) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
          <p className="text-center text-xl font-semibold">Produkt nicht gefunden</p>
          <Button asChild>
            <Link href="/produkte">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Zurück zu den Produkten
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <Button variant="ghost" className="mb-6" asChild>
        <Link href="/produkte">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Zurück zu den Produkten
        </Link>
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="relative aspect-square overflow-hidden rounded-lg">
          {product.image_url ? (
            <Image
              src={product.image_url}
              alt={product.name}
              fill
              className="object-cover"
              priority
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-slate-200 to-slate-300 dark:from-slate-700 dark:to-slate-800 flex items-center justify-center">
              <span className="text-muted-foreground text-xl">Kein Bild verfügbar</span>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div>
            <h1 className="text-4xl font-bold mb-2">{product.name}</h1>
            <div className="flex items-center gap-2 mb-4">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <span className="text-muted-foreground">(128 Bewertungen)</span>
            </div>
            <div className="text-4xl font-bold text-primary mb-4">
              {product.price.toFixed(2)} €
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold">Beschreibung</h3>
            <p className="text-muted-foreground leading-relaxed">
              {product.description || 'Keine Beschreibung verfügbar.'}
            </p>
          </div>

          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-medium">Verfügbarkeit:</span>
                {product.stock > 0 ? (
                  <Badge variant="default">
                    {product.stock} auf Lager
                  </Badge>
                ) : (
                  <Badge variant="destructive">Nicht verfügbar</Badge>
                )}
              </div>

              <div className="flex items-center justify-between">
                <span className="font-medium">Menge:</span>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="w-12 text-center font-medium">{quantity}</span>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    disabled={quantity >= product.stock}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <Button
                className="w-full"
                size="lg"
                onClick={handleAddToCart}
                disabled={loading || product.stock === 0}
              >
                <ShoppingCart className="mr-2 h-5 w-5" />
                In den Warenkorb
              </Button>
            </CardContent>
          </Card>

          <div className="space-y-2 text-sm text-muted-foreground">
            <p>✓ Kostenloser Versand ab 50€</p>
            <p>✓ 30 Tage Rückgaberecht</p>
            <p>✓ Sichere Zahlung</p>
            <p>✓ Schnelle Lieferung</p>
          </div>
        </div>
      </div>
    </div>
  );
}
