-- Role and account status setup
CREATE TYPE public.user_role AS ENUM ('admin', 'salesperson', 'customer');
CREATE TYPE public.account_status AS ENUM ('request', 'approved', 'disabled');
CREATE TYPE public.order_category AS ENUM ('fixed', 'custom');
CREATE TYPE public.order_lifecycle_status AS ENUM ('draft', 'placed', 'processing', 'dispatched', 'delivered', 'cancelled');
CREATE TYPE public.winding_direction AS ENUM ('in', 'out');

-- Profiles (Strictly read-only after creation)
CREATE TABLE public.profiles (
  id              UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  user_type       public.user_role NOT NULL,
  status          public.account_status NOT NULL DEFAULT 'approved',
  name            TEXT NOT NULL,
  mobile_number   TEXT NOT NULL,
  company_name    TEXT,          -- Required for customers
  gst_number      TEXT,          -- Required for customers
  email           TEXT NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- public.profiles helper functions to prevent RLS recursion
CREATE OR REPLACE FUNCTION public.get_user_role(user_id uuid)
RETURNS text AS $$
  SELECT user_type::text FROM public.profiles WHERE id = user_id;
$$ LANGUAGE sql SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION public.get_user_status(user_id uuid)
RETURNS text AS $$
  SELECT status::text FROM public.profiles WHERE id = user_id;
$$ LANGUAGE sql SECURITY DEFINER SET search_path = public;

-- Master Parameter Tables
CREATE TABLE public.paper_types (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL UNIQUE,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.paper_colors (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL UNIQUE,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.core_sizes (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  value       NUMERIC NOT NULL,
  unit        TEXT NOT NULL DEFAULT 'inch',
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (value, unit)
);

CREATE TABLE public.label_sizes (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  width       NUMERIC NOT NULL,
  height      NUMERIC NOT NULL,
  unit        TEXT NOT NULL DEFAULT 'mm',
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (width, height, unit)
);

CREATE TABLE public.ups_masters (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  value       INTEGER NOT NULL UNIQUE CHECK (value > 0),
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Products Catalog (Linked directly to type, color, and ups masters)
CREATE TABLE public.products (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  paper_type_id         UUID NOT NULL REFERENCES public.paper_types(id),
  paper_color_id        UUID NOT NULL REFERENCES public.paper_colors(id),
  label_size_id         UUID NOT NULL REFERENCES public.label_sizes(id),
  ups_id                UUID NOT NULL REFERENCES public.ups_masters(id),
  core_size_id          UUID NOT NULL REFERENCES public.core_sizes(id),
  winding_type          public.winding_direction NOT NULL,
  rolls_per_box         INTEGER NOT NULL CHECK (rolls_per_box > 0),
  labels_per_roll       INTEGER NOT NULL CHECK (labels_per_roll > 0),
  is_active             BOOLEAN NOT NULL DEFAULT TRUE,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Stock (Internal only)
CREATE TABLE public.stock (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id      UUID NOT NULL UNIQUE REFERENCES public.products(id) ON DELETE CASCADE,
  roll_count      INTEGER NOT NULL DEFAULT 0 CHECK (roll_count >= 0),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by      UUID REFERENCES public.profiles(id)
);

-- Cart
CREATE TABLE public.cart_items (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id       UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  product_id        UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  boxes_required    INTEGER NOT NULL DEFAULT 1 CHECK (boxes_required > 0),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (customer_id, product_id)
);

-- Orders (Customer placement starts as 'draft')
CREATE TABLE public.orders (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id         UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  order_type          public.order_category NOT NULL,
  status              public.order_lifecycle_status NOT NULL DEFAULT 'draft',
  notes               TEXT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Order Items (nullable product_id for custom specs)
CREATE TABLE public.order_items (
  id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id                 UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id               UUID REFERENCES public.products(id) ON DELETE SET NULL,
  custom_paper_type        TEXT,
  custom_paper_color       TEXT,
  custom_label_size        TEXT,
  custom_ups               TEXT,
  custom_core_size         TEXT,
  custom_winding_type      TEXT,
  custom_labels_per_roll   INTEGER,
  custom_rolls_per_box     INTEGER,
  boxes_required           INTEGER NOT NULL CHECK (boxes_required > 0),
  created_at               TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Order Status History
CREATE TABLE public.order_status_history (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id      UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  status        public.order_lifecycle_status NOT NULL,
  changed_by    UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  changed_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  note          TEXT
);

-- Notifications
CREATE TABLE public.notifications (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID REFERENCES auth.users(id) ON DELETE CASCADE, -- NULL targets all internal users
  type          TEXT NOT NULL,
  title         TEXT NOT NULL,
  message       TEXT NOT NULL,
  reference_id  UUID,
  is_read       BOOLEAN NOT NULL DEFAULT FALSE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_products_active ON public.products(is_active);
CREATE INDEX idx_stock_product ON public.stock(product_id);
CREATE INDEX idx_cart_customer ON public.cart_items(customer_id);
CREATE INDEX idx_orders_customer_status ON public.orders(customer_id, status);
CREATE INDEX idx_order_items_order ON public.order_items(order_id);
CREATE INDEX idx_status_history_order ON public.order_status_history(order_id);
CREATE INDEX idx_notifications_user_unread ON public.notifications(user_id, is_read) WHERE is_read = FALSE;

-- Row-Level Security (RLS) policies

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.paper_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.paper_colors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.core_sizes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.label_sizes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ups_masters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stock ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- 1. public.profiles policies
CREATE POLICY "profiles_select" ON public.profiles
  FOR SELECT
  TO authenticated
  USING (
    public.get_user_status(auth.uid()) != 'disabled' AND (
      id = auth.uid() OR 
      public.get_user_role(auth.uid()) IN ('admin', 'salesperson')
    )
  );

-- 2. public.paper_types policies
CREATE POLICY "paper_types_select" ON public.paper_types
  FOR SELECT
  TO authenticated
  USING (
    public.get_user_status(auth.uid()) = 'approved' AND (
      is_active = true OR 
      public.get_user_role(auth.uid()) IN ('admin', 'salesperson')
    )
  );

CREATE POLICY "paper_types_write" ON public.paper_types
  FOR ALL
  TO authenticated
  USING (
    public.get_user_status(auth.uid()) = 'approved' AND
    public.get_user_role(auth.uid()) IN ('admin', 'salesperson')
  );

-- 3. public.paper_colors policies
CREATE POLICY "paper_colors_select" ON public.paper_colors
  FOR SELECT
  TO authenticated
  USING (
    public.get_user_status(auth.uid()) = 'approved' AND (
      is_active = true OR 
      public.get_user_role(auth.uid()) IN ('admin', 'salesperson')
    )
  );

CREATE POLICY "paper_colors_write" ON public.paper_colors
  FOR ALL
  TO authenticated
  USING (
    public.get_user_status(auth.uid()) = 'approved' AND
    public.get_user_role(auth.uid()) IN ('admin', 'salesperson')
  );

-- 4. public.core_sizes policies
CREATE POLICY "core_sizes_select" ON public.core_sizes
  FOR SELECT
  TO authenticated
  USING (
    public.get_user_status(auth.uid()) = 'approved' AND (
      is_active = true OR 
      public.get_user_role(auth.uid()) IN ('admin', 'salesperson')
    )
  );

CREATE POLICY "core_sizes_write" ON public.core_sizes
  FOR ALL
  TO authenticated
  USING (
    public.get_user_status(auth.uid()) = 'approved' AND
    public.get_user_role(auth.uid()) IN ('admin', 'salesperson')
  );

-- 5. public.label_sizes policies
CREATE POLICY "label_sizes_select" ON public.label_sizes
  FOR SELECT
  TO authenticated
  USING (
    public.get_user_status(auth.uid()) = 'approved' AND (
      is_active = true OR 
      public.get_user_role(auth.uid()) IN ('admin', 'salesperson')
    )
  );

CREATE POLICY "label_sizes_write" ON public.label_sizes
  FOR ALL
  TO authenticated
  USING (
    public.get_user_status(auth.uid()) = 'approved' AND
    public.get_user_role(auth.uid()) IN ('admin', 'salesperson')
  );

-- 6. public.ups_masters policies
CREATE POLICY "ups_masters_select" ON public.ups_masters
  FOR SELECT
  TO authenticated
  USING (
    public.get_user_status(auth.uid()) = 'approved' AND (
      is_active = true OR 
      public.get_user_role(auth.uid()) IN ('admin', 'salesperson')
    )
  );

CREATE POLICY "ups_masters_write" ON public.ups_masters
  FOR ALL
  TO authenticated
  USING (
    public.get_user_status(auth.uid()) = 'approved' AND
    public.get_user_role(auth.uid()) IN ('admin', 'salesperson')
  );

-- 7. public.products policies
CREATE POLICY "products_select" ON public.products
  FOR SELECT
  TO authenticated
  USING (
    public.get_user_status(auth.uid()) = 'approved' AND (
      is_active = true OR 
      public.get_user_role(auth.uid()) IN ('admin', 'salesperson')
    )
  );

CREATE POLICY "products_write" ON public.products
  FOR ALL
  TO authenticated
  USING (
    public.get_user_status(auth.uid()) = 'approved' AND
    public.get_user_role(auth.uid()) IN ('admin', 'salesperson')
  );

-- 8. public.stock policies
CREATE POLICY "stock_all_internal" ON public.stock
  FOR ALL
  TO authenticated
  USING (
    public.get_user_status(auth.uid()) = 'approved' AND
    public.get_user_role(auth.uid()) IN ('admin', 'salesperson')
  );

-- 9. public.cart_items policies
CREATE POLICY "cart_items_all_owner" ON public.cart_items
  FOR ALL
  TO authenticated
  USING (
    public.get_user_status(auth.uid()) = 'approved' AND
    customer_id = auth.uid() AND
    public.get_user_role(auth.uid()) = 'customer'
  );

-- 10. public.orders policies
CREATE POLICY "orders_select" ON public.orders
  FOR SELECT
  TO authenticated
  USING (
    public.get_user_status(auth.uid()) = 'approved' AND (
      customer_id = auth.uid() OR
      public.get_user_role(auth.uid()) IN ('admin', 'salesperson')
    )
  );

CREATE POLICY "orders_insert" ON public.orders
  FOR INSERT
  TO authenticated
  WITH CHECK (
    public.get_user_status(auth.uid()) = 'approved' AND (
      (customer_id = auth.uid() AND public.get_user_role(auth.uid()) = 'customer') OR
      public.get_user_role(auth.uid()) IN ('admin', 'salesperson')
    )
  );

CREATE POLICY "orders_update" ON public.orders
  FOR UPDATE
  TO authenticated
  USING (
    public.get_user_status(auth.uid()) = 'approved' AND
    public.get_user_role(auth.uid()) IN ('admin', 'salesperson')
  );

-- 11. public.order_items policies
CREATE POLICY "order_items_select" ON public.order_items
  FOR SELECT
  TO authenticated
  USING (
    public.get_user_status(auth.uid()) = 'approved' AND (
      EXISTS (
        SELECT 1 FROM public.orders 
        WHERE orders.id = order_items.order_id AND orders.customer_id = auth.uid()
      ) OR
      public.get_user_role(auth.uid()) IN ('admin', 'salesperson')
    )
  );

CREATE POLICY "order_items_insert" ON public.order_items
  FOR INSERT
  TO authenticated
  WITH CHECK (
    public.get_user_status(auth.uid()) = 'approved' AND (
      EXISTS (
        SELECT 1 FROM public.orders 
        WHERE orders.id = order_items.order_id AND orders.customer_id = auth.uid()
      ) OR
      public.get_user_role(auth.uid()) IN ('admin', 'salesperson')
    )
  );

CREATE POLICY "order_items_write" ON public.order_items
  FOR ALL
  TO authenticated
  USING (
    public.get_user_status(auth.uid()) = 'approved' AND
    public.get_user_role(auth.uid()) IN ('admin', 'salesperson')
  );

-- 12. public.order_status_history policies
CREATE POLICY "order_status_history_select" ON public.order_status_history
  FOR SELECT
  TO authenticated
  USING (
    public.get_user_status(auth.uid()) = 'approved' AND (
      EXISTS (
        SELECT 1 FROM public.orders 
        WHERE orders.id = order_status_history.order_id AND orders.customer_id = auth.uid()
      ) OR
      public.get_user_role(auth.uid()) IN ('admin', 'salesperson')
    )
  );

-- 13. public.notifications policies
CREATE POLICY "notifications_select" ON public.notifications
  FOR SELECT
  TO authenticated
  USING (
    public.get_user_status(auth.uid()) = 'approved' AND (
      user_id = auth.uid() OR
      (user_id IS NULL AND public.get_user_role(auth.uid()) IN ('admin', 'salesperson'))
    )
  );

CREATE POLICY "notifications_update" ON public.notifications
  FOR UPDATE
  TO authenticated
  USING (
    public.get_user_status(auth.uid()) = 'approved' AND (
      user_id = auth.uid() OR
      (user_id IS NULL AND public.get_user_role(auth.uid()) IN ('admin', 'salesperson'))
    )
  )
  WITH CHECK (
    public.get_user_status(auth.uid()) = 'approved' AND (
      user_id = auth.uid() OR
      (user_id IS NULL AND public.get_user_role(auth.uid()) IN ('admin', 'salesperson'))
    )
  );

-- Trigger for public.order_status_history auto-generation
CREATE OR REPLACE FUNCTION public.log_order_status_change()
RETURNS TRIGGER AS $$
BEGIN
  IF (TG_OP = 'INSERT') OR (TG_OP = 'UPDATE' AND OLD.status IS DISTINCT FROM NEW.status) THEN
    -- Check if a status history log was already created for this order and status in the last 2 seconds
    IF NOT EXISTS (
      SELECT 1 FROM public.order_status_history
      WHERE order_id = NEW.id AND status = NEW.status AND changed_at > NOW() - INTERVAL '2 seconds'
    ) THEN
      INSERT INTO public.order_status_history (order_id, status, changed_by, changed_at, note)
      VALUES (
        NEW.id,
        NEW.status,
        auth.uid(),
        NOW(),
        CASE 
          WHEN TG_OP = 'INSERT' THEN 'Order initialized'
          ELSE 'Status updated'
        END
      );
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER trigger_log_order_status_change
AFTER INSERT OR UPDATE ON public.orders
FOR EACH ROW
EXECUTE FUNCTION public.log_order_status_change();
