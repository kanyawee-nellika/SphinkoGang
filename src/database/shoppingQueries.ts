import { supabase } from "@/utils/supabase";

export type ShoppingTemplate = {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  is_active: boolean;
  product_url: string | null;
};

export type ShoppingItem = {
  id: string;
  month: string;
  template_id: string | null;
  name: string;
  quantity: number;
  unit: string;
  is_purchased: boolean;
  note: string | null;
  product_url: string | null;
};

export type ShoppingPurchaseCheck = {
  item_key: string;
  is_purchased: boolean;
};

function getMonthStart(date: string): string {
  return `${date.slice(0, 7)}-01`;
}

// สร้างรายการประจำของเดือนนั้น เฉพาะรายการที่ยังไม่มี
export async function ensureMonthlyShoppingItems(month: string) {
  const monthStart = getMonthStart(month);

  const [{ data: templates, error: templateError }, { data: existingItems, error: itemError }] = await Promise.all([
    supabase.from("shopping_templates").select("*").eq("is_active", true),
    supabase.from("shopping_items").select("template_id").eq("month", monthStart),
  ]);

  if (templateError) throw templateError;
  if (itemError) throw itemError;

  const existingTemplateIds = new Set((existingItems ?? []).map((item) => item.template_id).filter((id): id is string => id !== null));

  const newItems = (templates ?? [])
    .filter((template) => !existingTemplateIds.has(template.id))
    .map((template) => ({
      id: `shopping-${monthStart}-${template.id}`,
      month: monthStart,
      template_id: template.id,
      name: template.name,
      quantity: template.quantity,
      unit: template.unit,
      is_purchased: false,
      note: null,
      product_url: template.product_url ?? null,
    }));

  if (newItems.length > 0) {
    const { error } = await supabase.from("shopping_items").upsert(newItems, { onConflict: "id" });

    if (error) throw error;
  }
}

// โหลดรายการซื้อประจำของเดือน
export async function getMonthlyShoppingItems(month: string): Promise<ShoppingItem[]> {
  const monthStart = getMonthStart(month);

  await ensureMonthlyShoppingItems(monthStart);

  const { data, error } = await supabase.from("shopping_items").select("*").eq("month", monthStart).order("created_at", { ascending: true });

  if (error) throw error;

  return (data ?? []) as ShoppingItem[];
}

// เพิ่มรายการซื้อประจำ และเพิ่มลงรายการของเดือนปัจจุบันทันที
export async function addShoppingTemplate(input: { name: string; quantity: number; unit: string; product_url?: string }) {
  const id = `template-${Date.now()}`;
  const productUrl = input.product_url?.trim() || null;

  const { error } = await supabase.from("shopping_templates").insert({
    id,
    name: input.name.trim(),
    quantity: input.quantity,
    unit: input.unit.trim() || "ชิ้น",
    product_url: productUrl,
    is_active: true,
  });

  if (error) throw error;

  const monthStart = getMonthStart(new Date().toLocaleDateString("en-CA"));

  const { error: itemError } = await supabase.from("shopping_items").insert({
    id: `shopping-${monthStart}-${id}`,
    month: monthStart,
    template_id: id,
    name: input.name.trim(),
    quantity: input.quantity,
    unit: input.unit.trim() || "ชิ้น",
    is_purchased: false,
    note: null,
    product_url: productUrl,
  });

  if (itemError) throw itemError;
}

// เปลี่ยนสถานะซื้อแล้วของรายการประจำ
export async function updateShoppingItemPurchased(id: string, isPurchased: boolean) {
  const { error } = await supabase.from("shopping_items").update({ is_purchased: isPurchased }).eq("id", id);

  if (error) throw error;
}

// โหลดสถานะซื้อแล้วของรายการอาหารเปียก
export async function getShoppingPurchaseChecks(month: string) {
  const monthStart = getMonthStart(month);

  const { data, error } = await supabase.from("shopping_purchase_checks").select("item_key, is_purchased").eq("month", monthStart);

  if (error) throw error;

  return Object.fromEntries((data ?? []).map((item) => [item.item_key, item.is_purchased])) as Record<string, boolean>;
}

// บันทึกสถานะซื้อแล้วของรายการอาหารเปียก
export async function updateShoppingPurchaseCheck(month: string, itemKey: string, isPurchased: boolean) {
  const monthStart = getMonthStart(month);

  const { error } = await supabase.from("shopping_purchase_checks").upsert(
    {
      id: `check-${monthStart}-${itemKey}`,
      month: monthStart,
      item_key: itemKey,
      is_purchased: isPurchased,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "month,item_key" },
  );

  if (error) throw error;
}
