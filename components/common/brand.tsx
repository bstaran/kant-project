import Image from "next/image";
import Link from "next/link";

import mark from "@/app/icon.svg";

export default function Brand() {
  return (
    <Link className="brand" href="/" aria-label="방긋 홈">
      <Image src={mark} alt="" width={41} height={41} unoptimized />
      방긋
    </Link>
  );
}
