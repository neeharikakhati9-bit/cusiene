import { KitchenPage } from "@/components/kitchen/kitchen-page";

export const metadata = {
  title: "Kitchen",
  description: "Kitchen dashboard — incoming orders, cooking status, and preparation timers",
};

export default function Page() {
  return <KitchenPage />;
}
