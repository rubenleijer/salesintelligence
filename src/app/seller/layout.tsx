import { SellerNav } from "@/components/seller/SellerNav";

export default function SellerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#f8f7f5] pb-20 md:pb-0">
      <SellerNav />
      {children}
    </div>
  );
}
