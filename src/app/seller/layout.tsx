import { SellerNav } from "@/components/seller/SellerNav";

export default function SellerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#f5f3ff] to-[#fbfbfd] pb-24 md:pb-8">
      {children}
      <SellerNav />
    </div>
  );
}
