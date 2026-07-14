-- Users
CREATE TABLE users (
    id                    BIGSERIAL PRIMARY KEY,
    name                  VARCHAR(120) NOT NULL,
    username              VARCHAR(60)  NOT NULL UNIQUE,
    password_hash         VARCHAR(200) NOT NULL,
    role                  VARCHAR(20)  NOT NULL,
    active                BOOLEAN      NOT NULL DEFAULT TRUE,
    must_change_password  BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at            TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at            TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Garlic Varieties
CREATE TABLE varieties (
    id                BIGSERIAL PRIMARY KEY,
    name              VARCHAR(120)  NOT NULL UNIQUE,
    default_gst_rate  NUMERIC(5,2)  NOT NULL DEFAULT 0.00,
    active            BOOLEAN       NOT NULL DEFAULT TRUE
);

-- Suppliers
CREATE TABLE suppliers (
    id       BIGSERIAL PRIMARY KEY,
    name     VARCHAR(160) NOT NULL,
    phone    VARCHAR(20),
    address  VARCHAR(500),
    gstin    VARCHAR(20)
);

-- Customers
CREATE TABLE customers (
    id              BIGSERIAL PRIMARY KEY,
    name            VARCHAR(160)  NOT NULL,
    phone           VARCHAR(20),
    gstin           VARCHAR(20),
    address         VARCHAR(500),
    credit_balance  NUMERIC(14,2) NOT NULL DEFAULT 0.00
);
CREATE INDEX idx_customers_name  ON customers (LOWER(name));
CREATE INDEX idx_customers_phone ON customers (phone);

-- Stock Entries (incoming garlic)
CREATE TABLE stock_entries (
    id             BIGSERIAL PRIMARY KEY,
    entry_date     DATE          NOT NULL,
    variety_id     BIGINT        NOT NULL REFERENCES varieties(id),
    supplier_id    BIGINT        REFERENCES suppliers(id),
    quantity_kg    NUMERIC(12,3) NOT NULL CHECK (quantity_kg > 0),
    price_per_kg   NUMERIC(12,2) NOT NULL CHECK (price_per_kg >= 0),
    notes          VARCHAR(500),
    created_by     BIGINT        REFERENCES users(id),
    created_at     TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_stock_entries_date    ON stock_entries (entry_date);
CREATE INDEX idx_stock_entries_variety ON stock_entries (variety_id);

-- Bills
CREATE TABLE bills (
    id             BIGSERIAL PRIMARY KEY,
    bill_number    VARCHAR(40)   NOT NULL UNIQUE,
    bill_date      DATE          NOT NULL,
    customer_id    BIGINT        REFERENCES customers(id),
    subtotal       NUMERIC(14,2) NOT NULL,
    gst_amount     NUMERIC(14,2) NOT NULL,
    total          NUMERIC(14,2) NOT NULL,
    paid_amount    NUMERIC(14,2) NOT NULL DEFAULT 0.00,
    payment_mode   VARCHAR(20)   NOT NULL,
    status         VARCHAR(20)   NOT NULL DEFAULT 'ACTIVE',
    void_reason    VARCHAR(500),
    created_by     BIGINT        REFERENCES users(id),
    created_at     TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_bills_date     ON bills (bill_date);
CREATE INDEX idx_bills_customer ON bills (customer_id);
CREATE INDEX idx_bills_status   ON bills (status);

-- Bill Items
CREATE TABLE bill_items (
    id             BIGSERIAL PRIMARY KEY,
    bill_id        BIGINT        NOT NULL REFERENCES bills(id) ON DELETE CASCADE,
    variety_id     BIGINT        NOT NULL REFERENCES varieties(id),
    quantity_kg    NUMERIC(12,3) NOT NULL CHECK (quantity_kg > 0),
    price_per_kg   NUMERIC(12,2) NOT NULL CHECK (price_per_kg >= 0),
    gst_rate       NUMERIC(5,2)  NOT NULL DEFAULT 0.00,
    line_subtotal  NUMERIC(14,2) NOT NULL,
    line_gst       NUMERIC(14,2) NOT NULL,
    line_total     NUMERIC(14,2) NOT NULL
);
CREATE INDEX idx_bill_items_bill    ON bill_items (bill_id);
CREATE INDEX idx_bill_items_variety ON bill_items (variety_id);

-- Payments
CREATE TABLE payments (
    id             BIGSERIAL PRIMARY KEY,
    bill_id        BIGINT        REFERENCES bills(id),
    customer_id    BIGINT        NOT NULL REFERENCES customers(id),
    amount         NUMERIC(14,2) NOT NULL CHECK (amount > 0),
    mode           VARCHAR(20)   NOT NULL,
    reference_no   VARCHAR(100),
    payment_date   DATE          NOT NULL,
    created_by     BIGINT        REFERENCES users(id),
    created_at     TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_payments_customer ON payments (customer_id);
CREATE INDEX idx_payments_bill     ON payments (bill_id);
CREATE INDEX idx_payments_date     ON payments (payment_date);

-- Settings (single-row)
CREATE TABLE settings (
    id                  BIGINT PRIMARY KEY,
    shop_name           VARCHAR(200) NOT NULL,
    address             VARCHAR(500),
    gstin               VARCHAR(20),
    phone               VARCHAR(20),
    logo_path           VARCHAR(400),
    default_gst_rate    NUMERIC(5,2) NOT NULL DEFAULT 0.00,
    bill_number_prefix  VARCHAR(10),
    state_code          VARCHAR(5)
);
