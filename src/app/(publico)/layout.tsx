import { MolduraPublica } from "@/components/publico/moldura";

export default function LayoutPublico({ children }: LayoutProps<"/">) {
  return <MolduraPublica>{children}</MolduraPublica>;
}
