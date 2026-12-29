-- Applied automatically the first time the server uses the database.
-- Change it only by adding a new numbered block in db.ts.

create table users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(email)),
  name text not null,
  phone text,
  password_hash text,
  google_id text unique,
  email_verified boolean not null default false,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

create table sessions (
  id_hash text primary key,
  user_id uuid not null references users on delete cascade,
  expires_at timestamptz not null
);
create index sessions_user on sessions (user_id);

create table reset_tokens (
  id_hash text primary key,
  user_id uuid not null references users on delete cascade,
  expires_at timestamptz not null
);

create table rate_limits (
  key text primary key,
  count int not null,
  reset_at timestamptz not null
);

create table settings (
  id int primary key check (id = 1),
  value jsonb not null
);

create table products (
  id text primary key,
  slug text not null unique,
  name text not null,
  species text not null check (species in ('dog', 'cat', 'hamster')),
  category text not null,
  brand text,
  art text not null,
  short text not null default '',
  variant_label text not null default 'Loại',
  specs jsonb not null default '[]',
  usage text not null default '',
  caution text not null default '',
  facets jsonb not null default '{}',
  featured boolean not null default false,
  consumable boolean not null default false,
  published boolean not null default false,
  added_at date,
  position serial,
  updated_at timestamptz not null default now()
);

create table variants (
  sku text primary key,
  product_id text not null references products on delete cascade,
  label text not null,
  price int not null check (price >= 0),
  compare_at int check (compare_at > 0),
  stock int not null default 0 check (stock >= 0),
  position int not null default 0
);
create index variants_product on variants (product_id);

create table product_images (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references products on delete cascade,
  type text not null,
  data bytea not null,
  position serial
);
create index product_images_product on product_images (product_id);

create table vouchers (
  code text primary key check (code = upper(code)),
  kind text not null check (kind in ('percent', 'fixed')),
  value int not null check (value > 0),
  max_discount int,
  min_order int not null default 0,
  usage_limit int,
  used int not null default 0,
  ends_at timestamptz,
  active boolean not null default true
);

create table orders (
  id serial primary key,
  code text not null unique,
  access_key text not null,
  request_id uuid not null unique,
  user_id uuid references users on delete set null,
  status text not null default 'pending' check (status in
    ('pending', 'confirmed', 'packing', 'shipping', 'delivered', 'cancelled', 'returning', 'returned')),
  payment_method text not null check (payment_method in ('bank', 'cod')),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'paid', 'refunded')),
  name text not null,
  phone text not null,
  email text,
  province text not null,
  address text not null,
  note text not null default '',
  subtotal int not null,
  discount int not null default 0,
  shipping_fee int not null,
  total int not null check (total >= 0),
  paid_amount int not null default 0,
  voucher_code text,
  carrier text,
  tracking_code text,
  tracking_url text,
  admin_note text not null default '',
  is_test boolean not null default false,
  created_at timestamptz not null default now()
);
create index orders_user on orders (user_id);
create index orders_status on orders (status, created_at desc);

create table order_items (
  order_id int not null references orders on delete cascade,
  sku text not null,
  product_id text not null,
  name text not null,
  variant text not null,
  price int not null,
  qty int not null check (qty > 0),
  primary key (order_id, sku)
);

create table order_events (
  id serial primary key,
  order_id int not null references orders on delete cascade,
  message text not null,
  actor text not null,
  public boolean not null default true,
  created_at timestamptz not null default now()
);
create index order_events_order on order_events (order_id);

-- Every movement of money. Amount is negative for refunds.
create table payments (
  id serial primary key,
  provider text not null check (provider in ('sepay', 'manual')),
  provider_id text not null,
  order_id int references orders on delete set null,
  amount int not null,
  content text not null default '',
  reference text not null default '',
  actor text not null,
  created_at timestamptz not null default now(),
  unique (provider, provider_id)
);
create index payments_order on payments (order_id);

create table reviews (
  id serial primary key,
  product_id text not null references products on delete cascade,
  user_id uuid not null references users on delete cascade,
  rating int not null check (rating between 1 and 5),
  body text not null default '',
  visible boolean not null default true,
  created_at timestamptz not null default now(),
  unique (product_id, user_id)
);

create table wishlist (
  user_id uuid not null references users on delete cascade,
  product_id text not null references products on delete cascade,
  primary key (user_id, product_id)
);

create table addresses (
  id serial primary key,
  user_id uuid not null references users on delete cascade,
  name text not null,
  phone text not null,
  province text not null,
  address text not null
);
create index addresses_user on addresses (user_id);

create table messages (
  id serial primary key,
  name text not null,
  reply text not null,
  topic text not null,
  body text not null,
  handled boolean not null default false,
  created_at timestamptz not null default now()
);

create table subscribers (
  email text primary key,
  created_at timestamptz not null default now()
);
