import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

import { ArrowDown, ArrowUpRight } from "lucide-react";

import Brand from "@/components/common/brand";

import { IconGallery, MotionGallery, StudioArtist } from "./assets";
import { ButtonDemo, FeedbackDemo, FormDemo, ModalDemo, ShoppingDemo } from "./examples";
import { ColorGuide, LayoutGuide, TypeGuide } from "./foundations";
import { ExportTokens, GuideNav } from "./navigation";
import { SECTIONS, type SectionId } from "./sections";
import "./guide.css";

export const metadata: Metadata = {
  title: "방긋 디자인 시스템",
  description: "방긋 쇼핑몰과 관리자 화면에 쓰이는 디자인 토큰, 공용 컴포넌트와 3D 그래픽.",
  robots: { index: false, follow: false },
};

function Section({
  id,
  description,
  children,
}: {
  id: SectionId;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="guide-section" id={id} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>{SECTIONS[id].name}</h2>
      <p className="guide-description">{description}</p>
      {children}
    </section>
  );
}

export default function DesignSystemPage() {
  return (
    <div className="guide" id="start">
      <a className="guide-skip" href="#colors">
        본문으로 이동
      </a>
      <header className="guide-header">
        <div className="guide-wrap">
          <Brand />
          <span className="guide-label">Design System</span>
          <Link href="/" className="guide-shop">
            쇼핑몰 보기 <ArrowUpRight size={17} />
          </Link>
          <ExportTokens />
        </div>
      </header>
      <div className="guide-wrap guide-frame">
        <GuideNav />
        <main className="guide-main">
          <div className="guide-hero">
            <div>
              <h1>
                <em>방긋</em> 디자인 시스템
              </h1>
              <p>
                쇼핑몰과 관리자 화면이 함께 쓰는
                <br />
                색상과 글꼴, 컴포넌트를 모았어요.
              </p>
              <a href="#buttons">
                컴포넌트 둘러보기 <ArrowDown size={16} />
              </a>
            </div>
            <StudioArtist />
          </div>
          <Section id="colors" description="색상 카드를 누르면 선택한 형식으로 복사돼요.">
            <ColorGuide />
          </Section>
          <Section
            id="typography"
            description="배너는 주아체, 정보와 숫자는 프리텐다드를 사용해요."
          >
            <TypeGuide />
          </Section>
          <Section
            id="layout"
            description="간격은 4px 단위로 맞추고, 큰 요소일수록 모서리를 더 둥글게 만들어요."
          >
            <LayoutGuide />
          </Section>
          <Section
            id="buttons"
            description="한 영역에서 가장 중요한 행동에만 주황색 버튼을 사용해요."
          >
            <ButtonDemo />
          </Section>
          <Section
            id="inputs"
            description="입력 예시는 칸 안에, 오류를 고치는 방법은 입력칸 아래에 표시해요."
          >
            <FormDemo />
          </Section>
          <Section
            id="feedback"
            description="색상과 글자, 아이콘을 함께 써서 상태를 구분해요."
          >
            <FeedbackDemo />
          </Section>
          <Section
            id="modal"
            description="선택과 확인을 한 화면에서 처리해요. 아래 예시는 실제 주문을 변경하지 않아요."
          >
            <ModalDemo />
          </Section>
          <Section
            id="shopping"
            description="수량을 조절해 예산의 남은 금액과 초과 표시를 확인해 보세요."
          >
            <ShoppingDemo />
          </Section>
          <Section
            id="icons"
            description="투명 배경의 WebP 파일이에요. 원하는 아이콘을 눌러 내려받으세요."
          >
            <IconGallery />
          </Section>
          <Section
            id="motion"
            description="손을 흔드는 인사부터 주문 완료까지, 방긋이의 세 가지 동작을 재생해 보세요."
          >
            <MotionGallery />
          </Section>
        </main>
      </div>
    </div>
  );
}
