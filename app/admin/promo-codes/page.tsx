import { listPromoCodes } from "@/lib/data/admin";
import { PromoCodesTable } from "@/components/admin/promo-codes-table";

export default async function AdminPromoCodesPage() {
  const promoCodes = await listPromoCodes();
  const active = promoCodes.filter((p) => p.active && new Date(p.expiry_date) >= new Date()).length;

  return (
    <div className="flex flex-col gap-6 pb-8">
      <div>
        <h1 className="text-2xl font-black">Promo Codes</h1>
        <p className="mt-1 text-sm text-muted">
          {promoCodes.length} total · {active} active
        </p>
      </div>
      <PromoCodesTable promoCodes={promoCodes} />
    </div>
  );
}
