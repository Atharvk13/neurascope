import { iconImage } from "@/lib/icon-image";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => [{ size: "192" }, { size: "512" }];

export async function GET(_req: Request, { params }: { params: Promise<{ size: string }> }) {
  return iconImage(Number((await params).size));
}
