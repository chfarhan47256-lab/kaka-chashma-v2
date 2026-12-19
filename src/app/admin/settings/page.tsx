import { createClient } from "@/lib/supabase/server";
import { SettingsForm } from "@/components/admin/SettingsForm";

export default async function AdminSettingsPage() {
  const supabase = await createClient();
  const [{ data: settings }, { data: shipping }] = await Promise.all([
    supabase.from("store_settings").select("*"),
    supabase.from("shipping_settings").select("*").limit(1).single(),
  ]);

  const settingsMap: Record<string, unknown> = {};
  (settings || []).forEach((s) => {
    settingsMap[s.key] = s.value;
  });

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif text-2xl font-medium text-brand-black">Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">Store configuration</p>
      </div>
      <SettingsForm
        initialSettings={settingsMap}
        shipping={shipping || { base_charge: 250, free_shipping_threshold: 5000, name: "Standard Delivery" }}
      />
    </div>
  );
}
