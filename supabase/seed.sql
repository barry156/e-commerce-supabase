-- Demo catalogue (same data as lib/demo-data.json). Run after the migrations.

insert into categories (name, slug, description, image_url) values
  ('Elektronik', 'elektronik', 'Hochwertige Elektronikprodukte', 'https://images.pexels.com/photos/356056/pexels-photo-356056.jpeg?auto=compress&cs=tinysrgb&w=800'),
  ('Mode', 'mode', 'Stilvolle Modeartikel', 'https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg?auto=compress&cs=tinysrgb&w=800'),
  ('Sport & Fitness', 'sport-fitness', 'Sportausrüstung und Fitness', 'https://images.pexels.com/photos/2294361/pexels-photo-2294361.jpeg?auto=compress&cs=tinysrgb&w=800'),
  ('Haushalt', 'haushalt', 'Haushaltsgeräte und Zubehör', 'https://images.pexels.com/photos/1350789/pexels-photo-1350789.jpeg?auto=compress&cs=tinysrgb&w=800')
on conflict (slug) do nothing;

insert into products (category_id, name, slug, description, price, stock, image_url) values
  ((select id from categories where slug = 'elektronik'), 'Wireless Kopfhörer Pro', 'wireless-kopfhoerer-pro', 'Premium Bluetooth Kopfhörer mit aktiver Geräuschunterdrückung und 30 Stunden Akkulaufzeit', 149.99, 50, 'https://images.pexels.com/photos/3394650/pexels-photo-3394650.jpeg?auto=compress&cs=tinysrgb&w=800'),
  ((select id from categories where slug = 'elektronik'), 'Smart Watch 5', 'smart-watch-5', 'Smartwatch mit Fitness-Tracking, Herzfrequenzmessung und GPS', 299.99, 30, 'https://images.pexels.com/photos/393047/pexels-photo-393047.jpeg?auto=compress&cs=tinysrgb&w=800'),
  ((select id from categories where slug = 'elektronik'), '4K Webcam Ultra', '4k-webcam-ultra', 'Professionelle 4K Webcam mit Autofokus und Mikrofon für Streaming und Videokonferenzen', 129.99, 25, 'https://images.pexels.com/photos/6937660/pexels-photo-6937660.jpeg?auto=compress&cs=tinysrgb&w=800'),
  ((select id from categories where slug = 'elektronik'), 'USB-C Hub Premium', 'usb-c-hub-premium', 'Multifunktionaler USB-C Hub mit HDMI, USB 3.0 und SD-Kartenleser', 79.99, 40, 'https://images.pexels.com/photos/4195404/pexels-photo-4195404.jpeg?auto=compress&cs=tinysrgb&w=800'),
  ((select id from categories where slug = 'mode'), 'Designer T-Shirt', 'designer-t-shirt', 'Hochwertiges Designer T-Shirt aus Bio-Baumwolle', 39.99, 100, 'https://images.pexels.com/photos/18257675/pexels-photo-18257675.jpeg?auto=compress&cs=tinysrgb&w=800'),
  ((select id from categories where slug = 'mode'), 'Lederjacke Premium', 'lederjacke-premium', 'Elegante Lederjacke aus echtem Leder', 249.99, 20, 'https://images.pexels.com/photos/1124468/pexels-photo-1124468.jpeg?auto=compress&cs=tinysrgb&w=800'),
  ((select id from categories where slug = 'mode'), 'Sneaker Sport', 'sneaker-sport', 'Bequeme Sneaker für Sport und Freizeit', 89.99, 60, 'https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg?auto=compress&cs=tinysrgb&w=800'),
  ((select id from categories where slug = 'mode'), 'Sonnenbrille Aviator', 'sonnenbrille-aviator', 'Klassische Aviator Sonnenbrille mit UV-Schutz', 119.99, 35, 'https://images.pexels.com/photos/701877/pexels-photo-701877.jpeg?auto=compress&cs=tinysrgb&w=800'),
  ((select id from categories where slug = 'sport-fitness'), 'Yoga Matte Premium', 'yoga-matte-premium', 'Rutschfeste Yoga Matte aus umweltfreundlichem Material', 49.99, 45, 'https://images.pexels.com/photos/3822906/pexels-photo-3822906.jpeg?auto=compress&cs=tinysrgb&w=800'),
  ((select id from categories where slug = 'sport-fitness'), 'Hantelset 20kg', 'hantelset-20kg', 'Verstellbares Hantelset mit 20kg Gesamtgewicht', 159.99, 15, 'https://images.pexels.com/photos/416717/pexels-photo-416717.jpeg?auto=compress&cs=tinysrgb&w=800'),
  ((select id from categories where slug = 'sport-fitness'), 'Fitness Tracker Band', 'fitness-tracker-band', 'Fitness-Armband mit Herzfrequenzmessung und Schlaf-Tracking', 69.99, 55, 'https://images.pexels.com/photos/374619/pexels-photo-374619.jpeg?auto=compress&cs=tinysrgb&w=800'),
  ((select id from categories where slug = 'sport-fitness'), 'Laufschuhe Pro', 'laufschuhe-pro', 'Professionelle Laufschuhe mit Dämpfungssystem', 129.99, 40, 'https://images.pexels.com/photos/2385477/pexels-photo-2385477.jpeg?auto=compress&cs=tinysrgb&w=800'),
  ((select id from categories where slug = 'haushalt'), 'Küchenmaschine Deluxe', 'kuechenmaschine-deluxe', 'Multifunktionale Küchenmaschine mit 10 Programmen', 349.99, 12, 'https://images.pexels.com/photos/6996340/pexels-photo-6996340.jpeg?auto=compress&cs=tinysrgb&w=800'),
  ((select id from categories where slug = 'haushalt'), 'Staubsauger Roboter', 'staubsauger-roboter', 'Intelligenter Saugroboter mit App-Steuerung', 299.99, 18, 'https://images.pexels.com/photos/7641488/pexels-photo-7641488.jpeg?auto=compress&cs=tinysrgb&w=800'),
  ((select id from categories where slug = 'haushalt'), 'Kaffeemaschine Barista', 'kaffeemaschine-barista', 'Premium Kaffeemaschine mit Milchaufschäumer', 449.99, 10, 'https://images.pexels.com/photos/324028/pexels-photo-324028.jpeg?auto=compress&cs=tinysrgb&w=800'),
  ((select id from categories where slug = 'haushalt'), 'Luftreiniger Smart', 'luftreiniger-smart', 'Intelligenter Luftreiniger mit HEPA-Filter', 199.99, 22, 'https://images.pexels.com/photos/7417513/pexels-photo-7417513.jpeg?auto=compress&cs=tinysrgb&w=800')
on conflict (slug) do nothing;
