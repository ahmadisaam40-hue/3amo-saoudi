import { isSupabaseConfigured, supabase } from "@/lib/supabase";

export interface CustomerProfile {
  name: string;
  phone: string;
  province: string;
}

export interface CartItem {
  id: string;
  productId: string;
  productName: string;
  productImage: string;
  price: number;
  source: "direct" | "auction";
  purchasedAt: string;
}

export interface CustomerOrder extends CartItem {
  customer: CustomerProfile;
  status: "new";
}

export const CART_DELETE_WINDOW_MS = 5 * 60 * 60 * 1000;

const normalizePhone = (phone: string) => phone.replace(/\D/g, "");

const assertSupabase = () => {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error("Supabase is not configured");
  }
  return supabase;
};

const generateId = () => `O-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

export const addPurchaseToCart = async (
  customer: CustomerProfile,
  item: Omit<CartItem, "id" | "purchasedAt">
): Promise<void> => {
  const client = assertSupabase();
  const purchasedAt = new Date().toISOString();
  const base: CartItem = {
    id: generateId(),
    purchasedAt,
    ...item,
  };

  const phoneKey = normalizePhone(customer.phone);
  const { data: existingCart, error: fetchCartError } = await client
    .from("carts")
    .select("items")
    .eq("phone", phoneKey)
    .maybeSingle();

  if (fetchCartError) {
    throw fetchCartError;
  }

  const existingItems = (existingCart?.items as CartItem[] | undefined) || [];

  const { error: upsertCartError } = await client.from("carts").upsert({
    phone: phoneKey,
    customer: {
      name: customer.name,
      phone: phoneKey,
      province: customer.province,
    },
    items: [base, ...existingItems],
    updated_at: new Date().toISOString(),
  });

  if (upsertCartError) {
    throw upsertCartError;
  }

  const nextOrder: CustomerOrder = {
    ...base,
    customer: {
      name: customer.name,
      phone: phoneKey,
      province: customer.province,
    },
    status: "new",
  };

  const { error: insertOrderError } = await client.from("orders").insert({
    id: nextOrder.id,
    product_id: nextOrder.productId,
    product_name: nextOrder.productName,
    product_image: nextOrder.productImage,
    price: nextOrder.price,
    source: nextOrder.source,
    purchased_at: nextOrder.purchasedAt,
    customer: nextOrder.customer,
    status: nextOrder.status,
  });

  if (insertOrderError) {
    throw insertOrderError;
  }
};

export const getCustomerCart = async (phone: string): Promise<CartItem[]> => {
  const client = assertSupabase();
  const phoneKey = normalizePhone(phone);

  const { data, error } = await client.from("carts").select("items").eq("phone", phoneKey).maybeSingle();
  if (error) {
    throw error;
  }

  if (!data) {
    return [];
  }

  return (data.items as CartItem[]) || [];
};

export const canDeleteCartItem = (item: CartItem, now = Date.now()) =>
  now - new Date(item.purchasedAt).getTime() <= CART_DELETE_WINDOW_MS;

export const removeCustomerCartItem = async (phone: string, itemId: string): Promise<void> => {
  const client = assertSupabase();
  const phoneKey = normalizePhone(phone);

  const { data: cartData, error: fetchCartError } = await client
    .from("carts")
    .select("customer, items")
    .eq("phone", phoneKey)
    .maybeSingle();

  if (fetchCartError) {
    throw fetchCartError;
  }

  if (cartData) {
    const currentItems = ((cartData.items as CartItem[]) || []).filter((item) => item.id !== itemId);
    if (currentItems.length === 0) {
      const { error: deleteCartError } = await client.from("carts").delete().eq("phone", phoneKey);
      if (deleteCartError) {
        throw deleteCartError;
      }
    } else {
      const { error: updateCartError } = await client
        .from("carts")
        .update({
          customer: cartData.customer,
          items: currentItems,
          updated_at: new Date().toISOString(),
        })
        .eq("phone", phoneKey);

      if (updateCartError) {
        throw updateCartError;
      }
    }
  }

  const { error: deleteOrderError } = await client.from("orders").delete().eq("id", itemId);
  if (deleteOrderError) {
    throw deleteOrderError;
  }
};

export const clearCustomerCart = async (phone: string): Promise<void> => {
  const client = assertSupabase();
  const phoneKey = normalizePhone(phone);

  const { data: cartData, error: fetchCartError } = await client.from("carts").select("items").eq("phone", phoneKey).maybeSingle();
  if (fetchCartError) {
    throw fetchCartError;
  }

  const removedIds = cartData ? (((cartData.items as CartItem[]) || []).map((item) => item.id)) : [];

  if (cartData) {
    const { error: deleteCartError } = await client.from("carts").delete().eq("phone", phoneKey);
    if (deleteCartError) {
      throw deleteCartError;
    }
  }

  if (removedIds.length > 0) {
    const { error: deleteOrdersError } = await client.from("orders").delete().in("id", removedIds);
    if (deleteOrdersError) {
      throw deleteOrdersError;
    }
  }
};

export const getAllOrders = async (): Promise<CustomerOrder[]> => {
  const client = assertSupabase();
  const { data, error } = await client.from("orders").select("*").order("purchased_at", { ascending: false });

  if (error) {
    throw error;
  }

  return (data || []).map((row) => ({
    id: row.id,
    productId: row.product_id,
    productName: row.product_name,
    productImage: row.product_image,
    price: row.price,
    source: row.source,
    purchasedAt: row.purchased_at,
    customer: row.customer,
    status: row.status,
  })) as CustomerOrder[];
};
