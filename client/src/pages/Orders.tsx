import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { useState } from "react";
import { Download, ShoppingBag, ArrowLeft, ExternalLink, Loader2, FileText, CreditCard, Calendar, Package } from "lucide-react";
import { toast } from "sonner";
import { getLoginUrl } from "@/const";

function formatCurrency(amountInCents: number, currency: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(amountInCents / 100);
}

function formatDate(dateValue: Date | string | number) {
  return new Date(dateValue).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function StatusBadge({ status }: { status: string }) {
  const isPaid = status === "paid";
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wide ${
        isPaid
          ? "bg-emerald-900/50 text-emerald-300 border border-emerald-700/50"
          : "bg-yellow-900/50 text-yellow-300 border border-yellow-700/50"
      }`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${isPaid ? "bg-emerald-400" : "bg-yellow-400"}`} />
      {isPaid ? "Paid" : status}
    </span>
  );
}

function DownloadButton({ sessionId, productName }: { sessionId: string; productName: string }) {
  const [loading, setLoading] = useState(false);

  const handleDownload = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/receipt/${sessionId}`);
      if (!response.ok) throw new Error("Failed to generate receipt");
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `receipt-${sessionId.slice(-8)}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success("Receipt downloaded successfully");
    } catch {
      toast.error("Failed to download receipt. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleDownload}
      disabled={loading}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#c9a84c]/40 text-[#c9a84c] hover:bg-[#c9a84c]/10 hover:border-[#c9a84c]/70 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
      title={`Download receipt for ${productName}`}
    >
      {loading ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
      ) : (
        <Download className="w-3.5 h-3.5" />
      )}
      {loading ? "Generating..." : "Receipt PDF"}
    </button>
  );
}

interface Order {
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
  createdAt: Date | string;
}

function OrderCard({ order }: { order: Order }) {
  return (
    <div className="bg-[#1a1610] border border-[#3a3020] rounded-xl p-5 hover:border-[#c9a84c]/30 transition-all duration-200">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        {/* Left: product info */}
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-[#c9a84c]/10 border border-[#c9a84c]/20 flex items-center justify-center flex-shrink-0">
            <Package className="w-5 h-5 text-[#c9a84c]" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-white text-sm leading-tight truncate">
              {order.productName}
            </h3>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1">
              <span className="text-xs text-gray-400 flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {formatDate(order.createdAt)}
              </span>
              {order.cardBrand && order.cardLast4 && (
                <span className="text-xs text-gray-400 flex items-center gap-1">
                  <CreditCard className="w-3 h-3" />
                  {order.cardBrand.charAt(0).toUpperCase() + order.cardBrand.slice(1)} ···· {order.cardLast4}
                </span>
              )}
              {order.quantity > 1 && (
                <span className="text-xs text-gray-400">Qty: {order.quantity}</span>
              )}
            </div>
          </div>
        </div>

        {/* Right: amount + status + actions */}
        <div className="flex sm:flex-col items-center sm:items-end gap-3 flex-shrink-0">
          <div className="text-right">
            <p className="text-lg font-bold text-[#c9a84c]">
              {formatCurrency(order.amountTotal, order.currency)}
            </p>
            <StatusBadge status={order.paymentStatus} />
          </div>
          <DownloadButton sessionId={order.stripeSessionId} productName={order.productName} />
        </div>
      </div>

      {/* Order reference */}
      <div className="mt-3 pt-3 border-t border-[#3a3020] flex items-center justify-between">
        <span className="text-xs text-gray-500 font-mono">
          Order #{order.stripeSessionId.slice(-12).toUpperCase()}
        </span>
        <Link
          href={`/order-success?session_id=${order.stripeSessionId}`}
          className="text-xs text-[#c9a84c]/60 hover:text-[#c9a84c] flex items-center gap-1 transition-colors"
        >
          <FileText className="w-3 h-3" />
          View details
        </Link>
      </div>
    </div>
  );
}

export default function Orders() {
  const { user, loading: authLoading } = useAuth();
  const { data: orders, isLoading } = trpc.shop.listMyOrders.useQuery(undefined, {
    enabled: !!user,
  });

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#0d0b08] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#c9a84c] animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#0d0b08] flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <ShoppingBag className="w-16 h-16 text-[#c9a84c]/40 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-white mb-2">Sign In to View Orders</h1>
          <p className="text-gray-400 mb-6">
            Please sign in to view your order history and download receipts.
          </p>
          <a
            href={getLoginUrl()}
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#c9a84c] text-black font-semibold rounded-lg hover:bg-[#e0be6a] transition-colors"
          >
            Sign In
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0d0b08]">
      {/* Header */}
      <div className="border-b border-[#2a2010] bg-[#0f0d09]">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-[#c9a84c] transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#c9a84c]/10 border border-[#c9a84c]/20 flex items-center justify-center">
              <ShoppingBag className="w-5 h-5 text-[#c9a84c]" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Order History</h1>
              <p className="text-sm text-gray-400">
                {user.name ? `${user.name}'s purchases` : "Your purchases"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="text-center">
              <Loader2 className="w-8 h-8 text-[#c9a84c] animate-spin mx-auto mb-3" />
              <p className="text-gray-400 text-sm">Loading your orders...</p>
            </div>
          </div>
        ) : !orders || orders.length === 0 ? (
          <div className="text-center py-16">
            <ShoppingBag className="w-16 h-16 text-gray-700 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-white mb-2">No orders yet</h2>
            <p className="text-gray-400 mb-6 max-w-sm mx-auto">
              You haven't made any purchases yet. Explore Les's books, music, and more.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                href="/books"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#c9a84c] text-black font-semibold rounded-lg hover:bg-[#e0be6a] transition-colors text-sm"
              >
                <ExternalLink className="w-4 h-4" />
                Explore Books
              </Link>
              <Link
                href="/music-store"
                className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#c9a84c]/40 text-[#c9a84c] font-semibold rounded-lg hover:bg-[#c9a84c]/10 transition-colors text-sm"
              >
                <ExternalLink className="w-4 h-4" />
                Music Store
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Summary bar */}
            <div className="flex items-center justify-between mb-6">
              <p className="text-sm text-gray-400">
                <span className="text-white font-semibold">{orders.length}</span>{" "}
                {orders.length === 1 ? "order" : "orders"} found
              </p>
              <p className="text-sm text-gray-400">
                Total spent:{" "}
                <span className="text-[#c9a84c] font-semibold">
                  {formatCurrency(
                    orders.reduce((sum, o) => sum + o.amountTotal, 0),
                    orders[0]?.currency ?? "usd"
                  )}
                </span>
              </p>
            </div>

            {/* Order list */}
            <div className="space-y-4">
              {orders.map((order) => (
                <OrderCard key={order.id} order={order as Order} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
