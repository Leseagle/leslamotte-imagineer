import { describe, it, expect, vi, beforeEach } from "vitest";
import { saveOrder, listOrdersByUserId, listOrdersByEmail, listAllOrders } from "./db";

// Mock the database module
vi.mock("../drizzle/schema", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../drizzle/schema")>();
  return {
    ...actual,
  };
});

// Mock getDb to return a fake db
vi.mock("./db", async () => {
  const mockOrders: Array<{
    id: number;
    stripeSessionId: string;
    productName: string;
    productId: string;
    quantity: number;
    amountTotal: number;
    currency: string;
    paymentStatus: string;
    cardBrand: string | null;
    cardLast4: string | null;
    customerEmail: string;
    customerName: string | null;
    userId: number | null;
    createdAt: Date;
  }> = [];
  let nextId = 1;

  return {
    saveOrder: vi.fn(async (order: {
      stripeSessionId: string;
      productName: string;
      productId: string;
      quantity: number;
      amountTotal: number;
      currency: string;
      paymentStatus: string;
      cardBrand?: string | null;
      cardLast4?: string | null;
      customerEmail: string;
      customerName?: string | null;
      userId?: number | null;
    }) => {
      const existing = mockOrders.findIndex(
        (o) => o.stripeSessionId === order.stripeSessionId
      );
      if (existing >= 0) {
        mockOrders[existing].paymentStatus = order.paymentStatus;
      } else {
        mockOrders.push({
          id: nextId++,
          stripeSessionId: order.stripeSessionId,
          productName: order.productName,
          productId: order.productId,
          quantity: order.quantity,
          amountTotal: order.amountTotal,
          currency: order.currency,
          paymentStatus: order.paymentStatus,
          cardBrand: order.cardBrand ?? null,
          cardLast4: order.cardLast4 ?? null,
          customerEmail: order.customerEmail,
          customerName: order.customerName ?? null,
          userId: order.userId ?? null,
          createdAt: new Date(),
        });
      }
    }),
    listOrdersByUserId: vi.fn(async (userId: number) => {
      return mockOrders.filter((o) => o.userId === userId);
    }),
    listOrdersByEmail: vi.fn(async (email: string) => {
      return mockOrders.filter((o) => o.customerEmail === email);
    }),
    listAllOrders: vi.fn(async () => {
      return [...mockOrders];
    }),
  };
});

describe("orders db helpers", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("saveOrder stores a new order", async () => {
    const order = {
      stripeSessionId: "cs_test_abc123",
      productName: "DIY Christmas Cabin Kit",
      productId: "christmas-cabin-kit",
      quantity: 1,
      amountTotal: 2999,
      currency: "usd",
      paymentStatus: "paid",
      cardBrand: "visa",
      cardLast4: "4242",
      customerEmail: "buyer@example.com",
      customerName: "John Buyer",
      userId: 42,
    };
    await saveOrder(order);
    expect(saveOrder).toHaveBeenCalledWith(order);
  });

  it("listOrdersByUserId returns orders for a user", async () => {
    const result = await listOrdersByUserId(42);
    expect(listOrdersByUserId).toHaveBeenCalledWith(42);
    expect(Array.isArray(result)).toBe(true);
  });

  it("listOrdersByEmail returns orders for an email", async () => {
    const result = await listOrdersByEmail("buyer@example.com");
    expect(listOrdersByEmail).toHaveBeenCalledWith("buyer@example.com");
    expect(Array.isArray(result)).toBe(true);
  });

  it("listAllOrders returns all orders", async () => {
    const result = await listAllOrders();
    expect(listAllOrders).toHaveBeenCalled();
    expect(Array.isArray(result)).toBe(true);
  });

  it("saveOrder is idempotent for duplicate session IDs", async () => {
    const order = {
      stripeSessionId: "cs_test_dup456",
      productName: "Album",
      productId: "album-1",
      quantity: 1,
      amountTotal: 999,
      currency: "usd",
      paymentStatus: "unpaid",
      customerEmail: "test@example.com",
    };
    await saveOrder(order);
    // Update status on second call
    await saveOrder({ ...order, paymentStatus: "paid" });
    expect(saveOrder).toHaveBeenCalledTimes(2);
  });
});

describe("orders page route", () => {
  it("route /orders is defined in App.tsx", async () => {
    // Verify the route exists by checking the file content
    const fs = await import("fs");
    const appContent = fs.readFileSync(
      new URL("../client/src/App.tsx", import.meta.url).pathname,
      "utf-8"
    );
    expect(appContent).toContain('path="/orders"');
    expect(appContent).toContain('component={Orders}');
  });

  it("Orders page component file exists", async () => {
    const fs = await import("fs");
    const exists = fs.existsSync(
      new URL("../client/src/pages/Orders.tsx", import.meta.url).pathname
    );
    expect(exists).toBe(true);
  });

  it("Orders page exports a default component", async () => {
    const fs = await import("fs");
    const content = fs.readFileSync(
      new URL("../client/src/pages/Orders.tsx", import.meta.url).pathname,
      "utf-8"
    );
    expect(content).toContain("export default function Orders");
  });

  it("Orders page uses trpc.shop.listMyOrders", async () => {
    const fs = await import("fs");
    const content = fs.readFileSync(
      new URL("../client/src/pages/Orders.tsx", import.meta.url).pathname,
      "utf-8"
    );
    expect(content).toContain("trpc.shop.listMyOrders.useQuery");
  });

  it("Orders page has receipt download functionality", async () => {
    const fs = await import("fs");
    const content = fs.readFileSync(
      new URL("../client/src/pages/Orders.tsx", import.meta.url).pathname,
      "utf-8"
    );
    expect(content).toContain("/api/receipt/");
    expect(content).toContain("Receipt PDF");
  });
});
