import { ChevronRight, MoveHorizontal } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { cup } from "./dimensions";

import { formatPrice } from "@/lib/format";
import type { ComparisonProduct } from "@/lib/products/product-service";
import type { ProductCategory } from "@/types/product";

function Silhouette({ category, name }: { category?: ProductCategory; name: string }) {
  if (!category)
    return (
      <>
        <path fill="#fff9ec" stroke="#b97d52" strokeWidth="3" d="M3 3H97L85 100H15Z" />
        <path fill="#fe7045" d="M5 24H95L89 76H11Z" />
        <rect width="100" height="8" fill="#903f26" rx="4" />
        <path
          stroke="#fff"
          strokeWidth="5"
          strokeLinecap="round"
          fill="none"
          d="M33 50Q50 73 67 50M34 40v2m32-2v2"
        />
      </>
    );
  if (category === "조명" && name.includes("촛불")) {
    return (
      <>
        <path fill="#ffb929" d="M49 0Q82 32 50 49Q22 38 49 0Z" />
        <rect y="43" width="100" height="57" rx="10" />
        <rect x="7" y="48" width="86" height="5" rx="2" fill="#fff" opacity=".6" />
      </>
    );
  }
  if (category === "조명" && /수면등|야간 램프/.test(name)) {
    return (
      <>
        <rect width="100" height="100" rx="33" />
        <rect x="8" y="7" width="84" height="79" rx="27" fill="#fff6cb" />
        <circle cx="50" cy="93" r="3" fill="currentColor" />
      </>
    );
  }
  if (category === "조명")
    return (
      <>
        <rect x="45" y="45" width="10" height="52" fill="currentColor" />
        <rect x="19" y="91" width="62" height="9" rx="4" />
        <path d="M0 54C0 -18 100 -18 100 54Q100 59 95 59H5Q0 59 0 54" />
        <path
          d="M15 37Q20 18 39 15"
          stroke="white"
          opacity=".55"
          strokeLinecap="round"
          strokeWidth="6"
          fill="none"
        />
      </>
    );
  if (category === "주방 정리용품" && /선반|정리대|받침대|걸이|꽂이/.test(name))
    return (
      <>
        {[3, 89].map((x) => (
          <rect key={x} x={x} width="8" height="100" rx="3" fill="currentColor" />
        ))}
        <rect width="100" height="17" rx="4" />
        <rect x="4" y="3" width="92" height="3" rx="1.5" fill="white" opacity=".6" />
        {name.includes("2단") && <rect y="61" width="100" height="15" rx="3" />}
      </>
    );
  const lid = name.includes("뚜껑");
  return (
    <>
      <rect x={lid ? 3 : 0} width={lid ? 94 : 100} height="100" rx="6" />
      {lid && <rect width="100" height="15" rx="4" fill="currentColor" />}
      <rect
        x="7"
        y={lid ? 17 : 4}
        width="86"
        height="3"
        rx="1.5"
        fill="white"
        opacity=".45"
      />
      <rect x="35" y="24" width="30" height="9" rx="4.5" fill="currentColor" />
    </>
  );
}

export default function SizeChart({
  items,
  category,
}: {
  items: ComparisonProduct[];
  category: ProductCategory;
}) {
  const entries: (ComparisonProduct | null)[] = [null, ...items];
  // 모든 열의 뷰박스와 표시 너비를 동일하게 유지해 1cm가 항상 같은 길이로 보입니다.
  const span = Math.max(
    ...entries.map((entry) => {
      const size = entry ?? cup;
      return Math.max(size.width, size.height * 1.4);
    }),
  );
  const count = entries.length;
  return (
    <section className="size-chart" aria-labelledby="compare-title">
      <div className="compare-heading">
        <h2 id="compare-title">
          <Image
            src="/banggut/icons/measure.webp"
            width={40}
            height={40}
            unoptimized
            alt=""
          />
          크기 비교
        </h2>
      </div>
      <p>
        {items.length > 1 ? "같은 카테고리 상품의" : "상품과 컵라면의"} 가로와 높이를 같은
        축척으로 비교해요.
      </p>
      <div className="compare-board">
        <div
          className="compare-scroll"
          key={items[0].id}
          role="region"
          aria-label="상품 크기 비교표"
          tabIndex={0}
        >
          <div
            className="compare-row"
            style={{
              gridTemplateColumns: `repeat(${count},minmax(0,1fr))`,
              minWidth: `calc(${count} * min(150px, 50cqw))`,
              maxWidth: count * 225,
            }}
          >
            {entries.map((item, index) => {
              const size = item ?? cup;
              const current = index === 1;
              const name = item?.name ?? "컵라면";
              const color = current ? "#ff793f" : "#65bba9";
              return (
                <div
                  key={item ? "product-" + item.id : "reference"}
                  className="compare-cell"
                  data-current={current}
                >
                  <div className="compare-visual">
                    <span>
                      {current ? "보고 있는 상품" : item ? item.brand : "크기 기준"}
                    </span>
                    <svg aria-hidden="true" viewBox={`0 0 ${span} ${span / 1.4}`}>
                      <defs>
                        <linearGradient id={`compare-fill-${index}`} x2="0" y2="1">
                          <stop stopColor={current ? "#ffbd79" : "#afe5d8"} />
                          <stop offset="1" stopColor={color} />
                        </linearGradient>
                      </defs>
                      <svg
                        x={(span - size.width) / 2}
                        y={span / 1.4 - size.height}
                        width={size.width}
                        height={size.height}
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                        fill={`url(#compare-fill-${index})`}
                        color={current ? "#cb501a" : "#398978"}
                      >
                        <Silhouette category={item ? category : undefined} name={name} />
                      </svg>
                    </svg>
                  </div>
                  <div className="compare-caption">
                    {item && !current ? (
                      <Link
                        prefetch={false}
                        href={`/products/${encodeURIComponent(item.id)}`}
                      >
                        {name}
                        <ChevronRight size={14} aria-hidden="true" />
                      </Link>
                    ) : (
                      <strong>{name}</strong>
                    )}
                    <span>
                      {item
                        ? `${item.width} × ${item.depth} × ${item.height}`
                        : `약 ${cup.width} × ${cup.depth} × ${cup.height}`}{" "}
                      cm
                    </span>
                    {item && <b>{formatPrice(item.price)}</b>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="compare-note">
          <span>가로 × 깊이 × 높이 (cm)</span>
          {count > 2 && (
            <span>
              <MoveHorizontal size={15} />
              옆으로 보기
            </span>
          )}
        </div>
      </div>
      <p>
        컵라면은 높이 약 11cm 기준이며, 그림은 치수 비교용으로 실제 모양과 다를 수 있어요.
      </p>
    </section>
  );
}
