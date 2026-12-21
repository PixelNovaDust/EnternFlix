import Image from "next/image";
import Link from "next/link";
import { DynamicIcon as Icon } from "@/utils/dynamicImports";

export default function FooterBrand() {
  return (
    <div className="flex flex-col items-center space-y-6">
      <Image
        src="/logo.png"
        height={90}
        width={150}
        alt="EnternFlix Logo"
        className="h-12 w-auto object-contain"
        loading="lazy"
      />
      <div className="flex items-center space-x-4">
        <Link
          href="https://x.com/externflix"
          className="hover:text-white transition"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="X (EnternFlix)"
        >
          <span
            className="block h-5 w-5 bg-current [mask:url('/x.svg')_center/contain_no-repeat] [-webkit-mask:url('/x.svg')_center/contain_no-repeat]"
            aria-hidden="true"
          />
        </Link>
        <Link
          href="https://instagram.com/externflix"
          className="hover:text-white transition"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Instagram (EnternFlix)"
        >
          <Icon name="instagram" size={20} />
        </Link>
      </div>
    </div>
  );
}
