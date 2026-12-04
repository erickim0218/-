import React from 'react';
import {
  HeroSection,
  FeaturedCoursesSection,
  CaseStudiesSection,
  PlannerJProfileSection,
  ReviewsSection,
  FinalConversionSection
} from '../HomeSections';
import { PublishedResultEvidenceGallery } from '../PublishedResultEvidenceGallery';
import { BootcampReview } from '../../data/bootcampReviews';

interface HomeViewProps {
  onTabChange: (tab: string, subTab?: 'resources' | 'persuasion' | 'interview') => void;
  onSelectCourse: (courseId: string) => void;
  reviews?: BootcampReview[];
  onAddReview?: (review: BootcampReview) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  onTabChange,
  onSelectCourse,
  reviews,
  onAddReview
}) => {
  return (
    <div className="space-y-0 animate-fade-in bg-[#09090B]">
      {/* 1. 첫 화면: 메시지 + 부트캠프 / 무료 자료 + 숫자 */}
      <HeroSection
        onTabChange={onTabChange}
        onSelectCourse={onSelectCourse}
      />
      {/* 2. 실제 합격 소식 원본 (가장 강한 증거를 위로) */}
      <PublishedResultEvidenceGallery />
      {/* 3. 지금 상황에 맞는 프로그램 고르기 */}
      <FeaturedCoursesSection
        onTabChange={onTabChange}
      />
      {/* 4. 같은 경험, 다른 결과 */}
      <CaseStudiesSection />
      {/* 5. 수강생 후기 */}
      <ReviewsSection />
      {/* 6. 기획자J */}
      <PlannerJProfileSection />
      {/* 7. 마지막 버튼 */}
      <FinalConversionSection onTabChange={onTabChange} />
    </div>
  );
};
