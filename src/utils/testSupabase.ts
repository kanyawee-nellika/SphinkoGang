import { supabase } from "./supabase";

export async function testSupabaseConnection() {
  const { data, error } = await supabase.from("cats").select("*");

  if (error) {
    console.error("Supabase Error:", error.message);
    return;
  }

  console.log("Cats from Supabase:", data);
}
