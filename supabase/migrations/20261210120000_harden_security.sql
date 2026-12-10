/*
  Security hardening

  1. Admin role
     The first migration allowed *every* signed-in user to create, update and
     delete products and categories. Write access is now limited to users whose
     JWT carries app_metadata.role = 'admin'. app_metadata can only be set with
     the service key (Dashboard or server), never by the user themselves:

       update auth.users
       set raw_app_meta_data = raw_app_meta_data || '{"role":"admin"}'
       where email = 'admin@example.com';

  2. Server-side checkout
     Previously the browser sent the order total and decremented the stock
     itself, so a user could choose their own price or change any stock value.
     place_order() now reads the cart, takes prices from the products table,
     checks stock with row locks and writes the order in one transaction.
*/

create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin';
$$;

-- Categories: admins only
drop policy if exists "Nur authentifizierte Benutzer können Kategorien erstellen" on categories;
drop policy if exists "Nur authentifizierte Benutzer können Kategorien aktualisieren" on categories;
drop policy if exists "Nur authentifizierte Benutzer können Kategorien löschen" on categories;

create policy "Admins verwalten Kategorien"
  on categories for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Products: admins only (and admins can also see inactive products)
drop policy if exists "Nur authentifizierte Benutzer können Produkte erstellen" on products;
drop policy if exists "Nur authentifizierte Benutzer können Produkte aktualisieren" on products;
drop policy if exists "Nur authentifizierte Benutzer können Produkte löschen" on products;

create policy "Admins verwalten Produkte"
  on products for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Orders: users may no longer change their own orders (status, total ...)
drop policy if exists "Benutzer können eigene Bestellungen aktualisieren" on orders;
drop policy if exists "Benutzer können eigene Bestellungen erstellen" on orders;
drop policy if exists "Benutzer können eigene Bestellpositionen erstellen" on order_items;

create policy "Admins sehen alle Bestellungen"
  on orders for select
  to authenticated
  using (public.is_admin());

create policy "Admins aktualisieren Bestellungen"
  on orders for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins sehen alle Bestellpositionen"
  on order_items for select
  to authenticated
  using (public.is_admin());

-- Quantities must be positive and stock never negative
alter table cart_items drop constraint if exists cart_items_quantity_positive;
alter table cart_items add constraint cart_items_quantity_positive check (quantity > 0);
alter table products drop constraint if exists products_stock_non_negative;
alter table products add constraint products_stock_non_negative check (stock >= 0);
alter table products drop constraint if exists products_price_non_negative;
alter table products add constraint products_price_non_negative check (price >= 0);

create or replace function public.place_order(shipping jsonb)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  new_order_id uuid;
  subtotal numeric(10,2);
  line record;
begin
  if uid is null then
    raise exception 'not_authenticated';
  end if;

  if not exists (select 1 from cart_items where user_id = uid) then
    raise exception 'cart_empty';
  end if;

  -- Lock the product rows so two orders cannot oversell the same stock
  for line in
    select c.product_id, c.quantity, p.stock, p.name
    from cart_items c
    join products p on p.id = c.product_id
    where c.user_id = uid and p.is_active
    order by c.product_id
    for update of p
  loop
    if line.quantity > line.stock then
      raise exception 'insufficient_stock: %', line.name;
    end if;
  end loop;

  select sum(c.quantity * p.price) into subtotal
  from cart_items c join products p on p.id = c.product_id
  where c.user_id = uid and p.is_active;

  insert into orders (user_id, status, total, shipping_address, billing_address)
  values (
    uid,
    'pending',
    subtotal + case when subtotal >= 50 then 0 else 4.99 end,
    shipping,
    shipping
  )
  returning id into new_order_id;

  insert into order_items (order_id, product_id, quantity, price)
  select new_order_id, c.product_id, c.quantity, p.price
  from cart_items c join products p on p.id = c.product_id
  where c.user_id = uid and p.is_active;

  update products p
  set stock = p.stock - c.quantity, updated_at = now()
  from cart_items c
  where c.user_id = uid and c.product_id = p.id;

  delete from cart_items where user_id = uid;

  return new_order_id;
end;
$$;

revoke all on function public.place_order(jsonb) from public, anon;
grant execute on function public.place_order(jsonb) to authenticated;

-- Order status must be one of the values the UI knows
alter table orders drop constraint if exists orders_status_valid;
alter table orders add constraint orders_status_valid
  check (status in ('pending', 'processing', 'shipped', 'delivered', 'cancelled'));

/*
  3. Chat history
     Anyone (even anonymous) could insert rows with any user_id, and every
     user could read all anonymous conversations. The chat no longer stores
     conversations, so the table is closed to clients entirely.
*/
drop policy if exists "Benutzer können eigenen Chat-Verlauf sehen" on chat_history;
drop policy if exists "Benutzer können Chat-Nachrichten erstellen" on chat_history;
