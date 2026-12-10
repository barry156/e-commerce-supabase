"use client";

import { useEffect, useState } from 'react';
import { getSupabase } from '@/lib/supabase/client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

// The admin page only renders these components when Supabase is configured.
const supabase = getSupabase()!;

interface Order {
  id: string;
  status: string;
  total: number;
  created_at: string;
  user_id: string;
  order_items: Array<{
    quantity: number;
    price: number;
    product: {
      name: string;
    };
  }>;
}

export default function OrderManagement() {
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    const { data } = await supabase
      .from('orders')
      .select(`
        id,
        status,
        total,
        created_at,
        user_id,
        order_items (
          quantity,
          price,
          product:products (name)
        )
      `)
      .order('created_at', { ascending: false });

    if (data) setOrders(data as unknown as Order[]);
  };

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: newStatus })
        .eq('id', orderId);

      if (error) throw error;
      toast.success('Bestellstatus aktualisiert');
      fetchOrders();
    } catch {
      toast.error('Fehler beim Aktualisieren');
    }
  };

  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' }> = {
      pending: { label: 'Ausstehend', variant: 'secondary' },
      processing: { label: 'In Bearbeitung', variant: 'default' },
      shipped: { label: 'Versandt', variant: 'default' },
      delivered: { label: 'Zugestellt', variant: 'default' },
      cancelled: { label: 'Storniert', variant: 'destructive' },
    };

    const statusInfo = statusMap[status] || { label: status, variant: 'secondary' as const };
    return <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Bestellverwaltung</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Bestellnummer</TableHead>
              <TableHead>Datum</TableHead>
              <TableHead>Artikel</TableHead>
              <TableHead>Gesamt</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Aktionen</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((order) => (
              <TableRow key={order.id}>
                <TableCell className="font-mono text-sm">
                  #{order.id.slice(0, 8)}
                </TableCell>
                <TableCell>
                  {format(new Date(order.created_at), 'PP', { locale: de })}
                </TableCell>
                <TableCell>
                  <div className="text-sm">
                    {order.order_items.map((item, idx) => (
                      <div key={idx}>
                        {item.product.name} x{item.quantity}
                      </div>
                    ))}
                  </div>
                </TableCell>
                <TableCell className="font-medium">
                  {order.total.toFixed(2)} €
                </TableCell>
                <TableCell>
                  {getStatusBadge(order.status)}
                </TableCell>
                <TableCell>
                  <Select
                    value={order.status}
                    onValueChange={(value) => updateOrderStatus(order.id, value)}
                  >
                    <SelectTrigger className="w-[180px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Ausstehend</SelectItem>
                      <SelectItem value="processing">In Bearbeitung</SelectItem>
                      <SelectItem value="shipped">Versandt</SelectItem>
                      <SelectItem value="delivered">Zugestellt</SelectItem>
                      <SelectItem value="cancelled">Storniert</SelectItem>
                    </SelectContent>
                  </Select>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
